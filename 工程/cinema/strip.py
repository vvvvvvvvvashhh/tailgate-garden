"""Visual inspection grids and single-frame puller for camera review."""
from pathlib import Path
import sys
import numpy as np,cv2
cv2.setNumThreads(2)
def images(path,n,start,stop,frames):
 cap=cv2.VideoCapture(str(path));assert cap.isOpened(),path
 count=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
 if len(frames)==0: frames=np.linspace(start*count,min(count-1,stop*count),n).round().astype(int)
 if frames[0]>30:cap.set(cv2.CAP_PROP_POS_FRAMES,float(frames[0]))
 at=int(cap.get(cv2.CAP_PROP_POS_FRAMES))
 for i in frames:
  if at>i:
   cap.set(cv2.CAP_PROP_POS_FRAMES,float(i));at=i
  while at<i:cap.grab();at+=1
  ok,full=cap.read();at+=1
  assert ok,(path,i)
  yield int(i),full
 cap.release()
def grid(paths,w=360,n=6,cols=3,name='check',start=0,stop=1,frames=None,labels=True):
 items=[]
 for p in paths:
  for i,full in images(p,n,start,stop,frames or []):
   if w: full=cv2.resize(full,(w,round(w*full.shape[0]/full.shape[1])),interpolation=cv2.INTER_AREA)
   if labels:
    label=f'{p.stem} / {i}'
    for r,color in ((3,(0,0,0)),(1,(251,251,251))):cv2.putText(full,label,(5,full.shape[0]-6),cv2.FONT_HERSHEY_SIMPLEX,.37,color,r,cv2.LINE_AA)
   items.append(full)
 while len(items)%cols!=0:items.append(np.zeros_like(items[-1]))
 out=np.vstack([np.hstack(items[i:i+cols])for i in range(0,len(items),cols)])
 cv2.imwrite('review/'+name+'.jpg',out,[int(cv2.IMWRITE_JPEG_QUALITY),94])
if __name__=='__main__':
 params=sys.argv[1:];path=Path(params.pop(0))
 opts={};clips=[]
 for arg in params:
  if '=' not in arg:clips.append(path/(arg+'.mp4'));continue
  key,val=arg.split('=')
  opts[key]=val if key=='name' else list(map(int,val.split(','))) if key=='frames' else float(val) if key in ('start','stop') else int(val)
 grid(clips or [path],**opts)
