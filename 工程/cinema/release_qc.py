"""Quality pass on the actual delivery. Decode every frame, compare the ordered plates, check all four edges & measure the final audio."""
import cv2, numpy as np, subprocess, json,sys,math,re,itertools
from pathlib import Path
from finish import OUT,MOVIES,sheet,source,verify,metadata
cv2.setNumThreads(2)
def open_movie(path):
 v=cv2.VideoCapture(str(path),cv2.CAP_FFMPEG,[cv2.CAP_PROP_N_THREADS,3])
 assert v.isOpened(),path
 return v
def small(a):
 return cv2.resize(a,(192,108),interpolation=cv2.INTER_AREA)
def stats(path):
 p=subprocess.run(['ffmpeg','-nostdin','-xerror','-nostats','-hide_banner','-i',str(path),'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,encoding='utf8',errors='replace',check=True)
 log=p.stderr.split('Summary:')[-1]
 def value(pat):return float(re.search(pat,log)[1])
 return {'LUFS':value(r'\bI:\s*(-?[\d.]+) LUFS'),'TP':value(r'Peak:\s*(-?[\d.]+) dBFS'),'LRA':value(r'LRA:\s*(-?[\d.]+) LU')}
def inspect(kind):
 s=sheet();spot=kind=='storm';stride=2 if kind=='lite' else 1
 if spot:
  s=s[24:37]+s[-1:];path=OUT/'Tailgate_Garden_Storm_30s.mp4'
  cues=[(0,'The Waterworks'),(200,'Breakwater'),(437,'The Last Drop'),(725,'After the Rain'),(790,'Tailgate Garden')]
 else:
  path=OUT/MOVIES[kind];cues=metadata(s,'build/'+kind+'.qc.ffmeta')
 info=verify(path,'master' if spot else kind,900 if spot else 2500,cues)
 pcm=stats(path)
 print(kind,'Audio',pcm,flush=True)
 assert pcm['TP']<-.2
 movie=open_movie(path)
 count=0;per=[];bad=[];blank=[];border=[];dups=[];diffs=[];worst=(0,0);holds=[]
 for shot in s:
  clip=source(shot['id']);neg=open_movie(clip)
  n=130 if spot and shot['id']=='wish' else shot['length']*2
  prev=None;errors=[];u=[];bars=[]
  for j in range(n):
   if j%stride:assert neg.grab();continue
   ok,ref=neg.read();assert ok,(clip,j)
   ok,frame=movie.read();assert ok,(path,count)
   assert frame.shape==ref.shape==(1080,1920,3)
   a=small(frame);b=small(ref)
   # The short has a deliberate seven-frame fade over its opening valve close-up.
   if spot and count<7:b=cv2.convertScaleAbs(b,alpha=count/7)
   d=float(cv2.absdiff(a,b).mean());errors.append(d);diffs.append(d)
   if d>worst[0]:worst=(d,count)
   if d>4:bad.append((count,shot['id'],j,round(d,2)))
   if prev is not None:
    hold=float(cv2.absdiff(prev,a).mean())
    if hold<.001:dups.append((count,shot['id'],j,hold))
   prev=a
   y=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY)
   if y.mean()<6:blank.append(count)
   else:
    edges=[frame[:6],frame[-6:],frame[:,:6],frame[:,-6:]]
    isbar=[e.mean()<2.8 and e.std()<2.4 for e in edges]
    if (isbar[0] and isbar[1]) or (isbar[2] and isbar[3]):border.append(count);bars.append(count)
   u.append([round(float(y.mean()),2),round(float(y.std()),2)])
   count+=1
  if not (spot and shot['id']=='wish'):assert not neg.grab(),clip
  neg.release()
  per.append({'id':shot['id'],'n':len(errors),'maxrgb':round(max(errors),3),'meanrgb':round(float(np.mean(errors)),4),'luma':[min(z[0] for z in u),max(z[0] for z in u)],'bar':bars})
  print(kind,shot['id'],count,'frames • mean/max RGB %.3f %.3f'%(np.mean(errors),max(errors)),flush=True)
 assert not movie.grab();movie.release()
 result={'file':path.name,'bytes':path.stat().st_size,'frames':count,'shots':len(per),'audio':pcm,'mean_rgb':round(float(np.mean(diffs)),4),
  'max_rgb':round(worst[0],4),'worst_frame':worst[1],'potential_mismatches':bad,'dark_fades':blank,'paired_dark_edges':border,'duplicates':dups}
 print(json.dumps(result,ensure_ascii=True)[:1300],flush=True)
 Path('build/'+kind+'.qc.json').write_text(json.dumps({**result,'byShot':per},indent=1),encoding='utf8')
 assert count==(1800 if spot else 5000//stride)
 assert not bad and not dups and not border,(len(bad),len(dups),len(border))
if __name__=='__main__':
 if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(errors='replace')
 for kind in sys.argv[1:] or ['master','lite','storm']:inspect(kind)
