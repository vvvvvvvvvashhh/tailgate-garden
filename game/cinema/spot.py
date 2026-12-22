"""30-second trailer for the finale. Retain the watering-can gag and the three-dimensional title."""
from finish import OUT,sheet,source,write_list,run,probe,typed
from pathlib import Path
import numpy as np,subprocess
def mixdown():
 # Punch out exactly three 144-bpm bars across the cut to the arch. A short J-cut brings the sign's wind in a few frames early.
 b=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i','audio/master.wav','-f','f32le','-'])
 x=np.frombuffer(b,dtype='<f4').reshape(-1,2)
 assert len(x)==4000000
 n=1600
 intro=x[1450*n:2240*n];outro=x[2390*n:2500*n]
 y=np.concatenate([intro,outro])
 pos=len(intro);a,b=pos-4736,pos+1184
 t=np.linspace(0,1,b-a)[:,None]
 f=.5-.5*np.cos(np.pi*t)
 y[a:b]=x[1450*n+a:1450*n+b]*(1-f)+x[1600*n+a:1600*n+b]*f
 y[:2496]*=np.sin(np.linspace(0,np.pi*.5,2496))[:,None]**2
 assert len(y)==1440000 and np.isfinite(y).all() and np.abs(y).max()<.997
 output='build/storm-spot.wav'
 subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','pipe:0','-c:a','pcm_s24le',output],input=y.astype('<f4').tobytes(),check=True)
 return output
def short_film():
 listing='build/storm.ffconcat';info='build/storm.ffmeta'
 s=sheet();sel=s[24:37]+s[-1:]
 assert sel[0]['start']==1450 and sel[-2]['end']==2263 and sel[-1]['start']==2390
 paths=[source(t['id']) for t in sel]
 for shot,p in zip(sel,paths):
  v,=typed(probe(p),'video')
  assert int(v['nb_frames'])==2*shot['length']
 write_list(paths,listing)
 names=[(0,'The Waterworks'),(200,'Breakwater'),(437,'The Last Drop'),(725,'After the Rain'),(790,'Tailgate Garden')]
 meta=[';FFMETADATA1','title=Tailgate Garden • Eye of the Storm','album=Tailgate Garden','genre=Game Trailer']
 for (f,n),(end,_) in zip(names,names[1:]+[(900,'')]):
  meta+=['[CHAPTER]','TIMEBASE=1/30',f'START={f}',f'END={end}','title='+n]
 Path(info).write_text('\n'.join(meta)+'\n',encoding='utf8')
 return listing,info,names,mixdown(),OUT/'Tailgate_Garden_Storm_30s.mp4'
if __name__=='__main__':print(mixdown())
