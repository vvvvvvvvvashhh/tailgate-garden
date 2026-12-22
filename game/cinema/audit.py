"""Count the editorial frames and find anomalous changes *within* shots in the current cut."""
import json,sys,subprocess,os,math
from pathlib import Path
import numpy as np,cv2
cv2.setNumThreads(2)
def sheet():
 return json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {cuts} from './timeline.js';console.log(JSON.stringify(cuts))"],encoding='utf8'))
def audit(src,shots):
 data=[];base=Path(src);single=base.is_file()
 reader=None;frame=0
 for shot in shots:
  path=base if single else base/(shot['id']+'.mp4')
  if not path.exists():continue
  if reader is None or not single:
   reader=cv2.VideoCapture(str(path))
   assert reader.isOpened(),path
   fps=reader.get(cv2.CAP_PROP_FPS)
   w=int(reader.get(cv2.CAP_PROP_FRAME_WIDTH));h=int(reader.get(cv2.CAP_PROP_FRAME_HEIGHT))
   assert fps in (60,30,24),fps
   assert w*5==h*12 or w*9==h*16,(w,h)
   if not single:frame=0
  count=int(shot['length']*fps/30)
  arr=[];prev=None;local=0
  while local<count:
   ok,full=reader.read()
   if not ok:break
   sample=cv2.resize(full,(240,100 if w*5==h*12 else 135),interpolation=cv2.INTER_AREA)
   luma=cv2.cvtColor(sample,cv2.COLOR_BGR2GRAY)
   mad=cv2.absdiff(sample,prev).mean() if prev is not None else 0
   arr.append([int(local),round(float(luma.mean()),3),round(float(luma.std()),3),round(float(mad),4),round(float((luma>=242).mean()),5)])
   prev=sample;frame+=1;local+=1
  assert count==local,(shot['id'],count,local)
  a=np.asarray(arr);top=np.argsort(-a[:,3])[:3]
  duplicates=int(np.count_nonzero(a[1:,3]<.001))
  peak=int(a[:,4].argmax())
  info=dict(id=shot['id'],fps=fps,w=w,h=h,count=local,maxDrift=round(float(a[:,3].max()),2),largest=top.tolist(),meanDrift=round(float(a[:,3].mean()),2),duplicates=duplicates,minY=round(float(a[:,1].min()),1),maxY=round(float(a[:,1].max()),1),whiteArea=round(float(a[peak,4])*100,2),peak=peak,minContrast=round(float(a[:,2].min()),1),stats=arr)
  print(info['id'],count,'mean/max',info['meanDrift'],info['maxDrift'],'at',*info['largest'],'Y',info['minY'],info['maxY'],'white',info['whiteArea'],'at',peak,'hold',duplicates,flush=True)
  data.append(info)
  if not single:
   assert not reader.read()[0],('extra frame',shot['id']);reader.release()
 if single:
  assert not reader.read()[0],('extra frame',frame);reader.release()
 return data
def playlist(shots,src,dest):
 files=[Path(src)/(s['id']+'.mp4') for s in shots]
 for p in files:assert p.exists(),p
 Path(dest).write_text('ffconcat version 1.0\n'+''.join("file '"+p.resolve().as_posix()+"'\n" for p in files),encoding='utf8')
if __name__=='__main__':
 src=sys.argv[1] if len(sys.argv)>1 else 'build/animatic'
 label=Path(src).stem;shots=sheet()
 if len(sys.argv)>2:
  ids=sys.argv[2:];shots=[s for s in shots if s['id'] in ids]
 if all((Path(src)/(s['id']+'.mp4')).exists() for s in shots):playlist(shots,src,'build/'+label+'.ffconcat')
 data=audit(src,shots)
 Path('build/'+label+'.stats.json').write_text(json.dumps(data,ensure_ascii=False))
 print(len(data),'shots',sum(d['count'] for d in data),'frames',sum(d['duplicates'] for d in data),'duplicates')
