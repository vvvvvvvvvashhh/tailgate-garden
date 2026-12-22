"""Archive the delivery inventory with packet timing, codec and decode checks."""
import hashlib,sys,subprocess,json
from pathlib import Path
from fractions import Fraction
from finish import probe,typed,OUT,run,MOVIES
def timed(path):
 info=probe(path)
 movie=path.suffix=='.mp4'
 v=typed(info,'video')
 a,=typed(info,'audio')
 result={'seconds':float(info['format']['duration']),'channels':int(a['channels']),'rate':int(a['sample_rate']),'audio_samples':int(a['duration_ts']),'chapters':len(info.get('chapters',[]))}
 short=path.name.endswith('_30s.mp4')
 assert int(a['duration_ts'])==(1440000 if short else 4000000)
 if movie:
  v,=v
  hz=int(Fraction(v['avg_frame_rate']))
  tb=Fraction(v['time_base'])
  step=1/(hz*tb)
  assert step.denominator==1
  pkt=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','packet=pts,dts,duration,flags','-select_streams','v:0','-of','json',str(path)]))['packets']
  pts=sorted(int(p['pts']) for p in pkt)
  dts=[int(p['dts']) for p in pkt]
  assert pts==list(range(0,len(pkt)*int(step),int(step)))
  assert all(int(p['duration'])==step and 'C' not in p['flags'] for p in pkt)
  assert all(b-a==step for a,b in zip(dts,dts[1:]))
  assert len(pkt)==int(v['nb_frames'])
  assert Fraction(len(pkt),hz)==Fraction(int(a['duration_ts']),int(a['sample_rate']))
  result.update(width=v['width'],height=v['height'],aspect=v['display_aspect_ratio'],frames=len(pkt),fps=hz,pts_step=str(step*tb))
 run('ffmpeg','-nostdin','-hide_banner','-xerror','-v','error','-threads','4','-i',path,*(['-map','0:v:0'] if movie else []),'-map','0:a:0','-f','null','-')
 print(path.name,result,flush=True)
 return result
def archive():
 output={}
 for p in sorted(OUT.rglob('*')):
  if not p.is_file():continue
  name=p.relative_to(OUT).as_posix()
  result={'bytes':p.stat().st_size}
  with p.open('rb') as f:
   result['sha256']=hashlib.file_digest(f,'sha256').hexdigest()
  if p.suffix in ('.m4a','.mp4'):result.update(timed(p))
  elif p.suffix=='.jpg':
   v,=typed(probe(p),'video');assert (v['width'],v['height'])==(1920,1080)
  output[name]=result
 assert len([p for p in output if p.endswith('.jpg')])==13
 assert all(n in output for n in [*MOVIES.values(),'Tailgate_Garden_Poster.jpg','Tailgate_Garden_Storm_30s.mp4','放映厅.html'])
 Path('build/delivery.json').write_text(json.dumps(output,ensure_ascii=False,indent=1),encoding='utf8')
 print('All',len(output),'files verified',sum(s['bytes'] for s in output.values()),'bytes')
if __name__=='__main__':archive()
