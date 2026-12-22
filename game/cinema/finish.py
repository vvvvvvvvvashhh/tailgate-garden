"""Deliver local film, chapter cue sheet, and standalone soundtrack from the same cut.
Run from the directory of this file. Each movie is encoded directly from its 4:4:4 plates.
"""
from pathlib import Path
import json,subprocess,sys,os,time,math
from fractions import Fraction
os.chdir(Path(__file__).resolve().parent)
from audit import sheet,playlist
HERE=Path.cwd()
OUT=HERE.parent.parent/'trailer'
PLATES=Path('build/hd')
Path('build').mkdir(exist_ok=True)
Path('temp').mkdir(exist_ok=True)
def source(k):
 return (Path('build/buddy') if k in ('home','title') else PLATES)/(k+'.mp4')
MOVIES={'master':'Tailgate_Garden_The_Last_Drop_1080p60.mp4','lite':'Tailgate_Garden_Lite_1080p30.mp4','music':'The_Last_Drop_OST.m4a'}
TITLE='Tailgate Garden • The Last Drop'
CUES=[
 ('dew','One Drop'),('swarm','Hot on Her Heels'),('bristles','Street Sweeper'),('kettle','Sticky Business'),
 ('boost','Express Checkout'),('swell','High Tide'),('fiesta','The Parade'),('brake','Eye of the Storm'),
 ('flood','Breakwater'),('charge','The Last Drop'),('wish','After the Rain'),('title','Tailgate Garden')]
def run(*args):
 subprocess.run([str(a) for a in args],check=True)
def probe(p):
 return json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_streams','-show_format','-show_chapters',str(p)],encoding='utf-8'))
def typed(info,k):
 return [s for s in info['streams'] if s['codec_type']==k]
def metadata(shots,fn):
 cut={s['id']:s['start'] for s in shots}
 cues=[(cut[k],v) for k,v in CUES if k in cut]
 text=[';FFMETADATA1','title='+TITLE,'album=Tailgate Garden','genre=Game Trailer']
 for i,(f,name) in enumerate(cues):
  end=cues[i+1][0] if i+1<len(cues) else shots[-1]['end']
  text+=['[CHAPTER]','TIMEBASE=1/30',f'START={f}',f'END={end}','title='+name]
 Path(fn).write_text('\n'.join(text)+'\n',encoding='utf8')
 return cues
def verify(path,kind,length=2500,cues=None,decode=False):
 data=probe(path);sec=length/30
 a,=typed(data,'audio')
 assert a['codec_name']=='aac' and a['channels']==2 and int(a['sample_rate'])==48000,a
 assert abs(float(a['duration'])-sec)<.0011,(a['duration'],sec)
 if kind!='music':
  v,=typed(data,'video');hz=60 if kind=='master' else 30
  assert (v['width'],v['height'],v['pix_fmt'],v['codec_name'])==(1920,1080,'yuv420p','h264'),v
  assert v['sample_aspect_ratio']=='1:1' and v['display_aspect_ratio']=='16:9',v
  assert v['color_space']==v['color_primaries']==v['color_transfer']=='bt709',v
  assert int(v['nb_frames'])==length*(hz//30) and Fraction(v['avg_frame_rate'])==hz and Fraction(v['r_frame_rate'])==hz,v
  assert abs(float(v['duration'])-sec)<.00001,(v['duration'],sec)
  if cues is not None:
   assert len(data['chapters'])==len(cues),data['chapters']
   for c,(f,name) in zip(data['chapters'],cues):
    assert abs(float(c['start_time'])-f/30)<.0011 and c['tags']['title']==name,c
  print(hz,'fps •',v['nb_frames'],'frames •',len(data['chapters']),'chapters')
 if decode:run('ffmpeg','-hide_banner','-nostdin','-v','error','-xerror','-i',path,*(['-map','0:v'] if kind!='music' else []),'-map','0:a','-f','null','-')
 print(path.name,'%.3fs'%float(data['format']['duration']),'%.2f MB'%(int(data['format']['size'])/1e6),flush=True)
 return data
def soundtrack():
 OUT.mkdir(exist_ok=True)
 path=OUT/MOVIES['music'];tmp=Path('build/record.m4a')
 run('ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y','-i','audio/music.wav','-c:a','aac','-b:a','256k','-ar','48000',
  '-metadata','title=The Last Drop','-metadata','album=Tailgate Garden • Original Score','-metadata','genre=Soundtrack','-movflags','+faststart','-movie_timescale','48000',tmp)
 verify(tmp,'music',decode=True);tmp.replace(path)
def write_list(paths,dest):
 for p in paths:assert p.is_file(),p
 Path(dest).write_text('ffconcat version 1.0\n'+''.join("file '"+p.resolve().as_posix()+"'\n" for p in paths),encoding='utf8')
def prepare(shots,label):
 assert shots and shots[0]['start']==0
 for i,s in enumerate(shots):
  assert not i or shots[i-1]['end']==s['start']
  p=source(s['id']);v,=typed(probe(p),'video')
  assert (v['width'],v['height'],v['pix_fmt'])==(1920,1080,'yuv444p'),s['id']
  assert int(v['nb_frames'])==s['length']*2 and Fraction(v['avg_frame_rate'])==60,s['id']
 listing='build/'+label+'.ffconcat'
 info='build/'+label+'.ffmeta'
 write_list([source(s['id']) for s in shots],listing)
 cues=metadata(shots,info)
 return listing,info,cues
def make(kind,short=False,spot=False):
 start=time.time()
 shots=sheet()
 if short:shots=shots[:6]
 else:assert len(shots)==40 and shots[-1]['end']==2500
 length=shots[-1]['end'];hz=60 if kind=='master' else 30
 out=Path('temp/tryout') if short else OUT
 out.mkdir(parents=True,exist_ok=True)
 label=('trial_' if short else '')+kind
 if spot:
  from spot import short_film
  listing,info,cues,mix,dest=short_film()
  length=900;label='storm';shots=shots[24:37]+shots[-1:]
 else:
  listing,info,cues=prepare(shots,label)
  mix='audio/master.wav';dest=out/MOVIES[kind]
 tmp=Path('build')/(label+'.assembling.mp4')
 print('Encoding',kind,'to',dest.name,len(shots),'cuts',round(length/30,5),'s',flush=True)
 # Reset each frame to the exact 60 Hz grid after concatenation. End audio at the last sample.
 # In the smaller copy retain frames 0,2,4,... including every hard cut.
 frames=(r'select=not(between(n\,1580\,1625)),fade=t=in:s=0:n=7,' if spot else '')+'settb=1/60000,setpts=N*1000,'
 if hz==30:frames+=r'select=not(mod(n\,2)),'
 frames+='scale=iw:ih:out_color_matrix=bt709:in_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd,format=yuv420p,setsar=1,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709'
 settings=['-preset','medium','-crf','16','-maxrate','42M','-bufsize','72M','-b:a','320k','-level:v','4.2'] if hz==60 else ['-preset','fast','-crf','20','-maxrate','4500k','-bufsize','7000k','-b:a','192k','-level:v','4.1']
 if spot:settings=['-preset','medium','-crf','17.5','-maxrate','18M','-bufsize','26M','-b:a','256k','-level:v','4.2']
 run('ffmpeg','-hide_banner','-nostdin','-xerror','-v','warning','-y','-filter_threads','4','-safe','0','-f','concat','-i',listing,'-i',mix,'-f','ffmetadata','-i',info,
  '-map','0:v:0','-map','1:a:0','-map_metadata','2','-map_chapters','2','-vf',frames,'-af',f'atrim=end_sample={length*1600},asetpts=N/SR/TB',
  '-r',hz,'-fps_mode','cfr','-c:v','libx264','-threads:v','10','-profile:v','high','-x264-params','colorprim=bt709:transfer=bt709:colormatrix=bt709','-g',hz*2,'-keyint_min',hz//3,'-color_range','tv',
  '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:a','aac','-ar','48000','-ac','2',*settings,'-video_track_timescale','60000','-movie_timescale','48000',
  '-movflags','+faststart',tmp)
 result=verify(tmp,kind,length,cues)
 tmp.replace(dest)
 Path('build/'+label+'.probe.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),encoding='utf8')
 print('Delivered',kind,'in',round(time.time()-start,1),'s',flush=True)
if __name__=='__main__':
 if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(errors='replace')
 for arg in sys.argv[1:] or ['master','lite','music']:
  if arg=='music':soundtrack()
  elif arg=='trial':make('master',True);make('lite',True)
  elif arg=='storm':make('master',spot=True)
  elif arg=='check':
   points=metadata(sheet(),'build/check.ffmeta')
   for k,name in MOVIES.items():verify(OUT/name,k,cues=points,decode=True)
  else:make(arg)
