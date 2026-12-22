"""Orthographic diagnostic plate for face controls, coordinates in thousandths of cast height."""
import numpy as np,cv2
from pigment import colors
from parts import read
masks=[
 ('coachrig',0,.68,.384,.075),('collectorrig',-.065,.691,.35,.051),('journalrig',.03,.744,.338,.051),('courierrig',-.048,.713,.356,.043),
 ('bossdeluxe',0,.684,.333,.165),('marzipan',.013,.512,.245,.275),
 ('breaker',-.025,.612,.223,-.016),('solstice',-.02,.381,.178,.16),('checkout',0,.71,.38,.066),('monsoon',-.076,.487,.149,.41)]
def diagnostic(which):
 name,cx,cy,size,near=which
 p,ids=read(name);c=colors(name);u,v,w=p[ids].mean(axis=1).T
 scale=420/size
 mask=(abs(u-cx)<size*.55)&(abs(v-cy)<size*.55)&(w>near);i=ids[mask];i=i[np.argsort(w[mask])]
 xy=np.round((p[:,:2]-[cx,cy])*[scale,-scale]+210).astype('int32');rgb=c[i].mean(1).astype(int)[:,::-1]
 dst=np.zeros((420,420,3),dtype='uint8')
 for xy0,color in zip(xy[i],rgb):cv2.fillConvexPoly(dst,xy0,color.tolist())
 for n in range(-550,1121,10 if size<.19 else 25):
  x=round((n/1000-cx)*scale+210);y=round((-n/1000+cy)*scale+210)
  if 0<=x<420:
   dst[35:,x]=dst[35:,x]*.74+np.array([28,26,3])
   cv2.putText(dst,str(n),(x-10,31),0,.302,(100,240,235),1,cv2.LINE_AA)
  if 0<=y<420:
   dst[y,30:]=dst[y,30:]*.74+np.array([28,26,3])
   cv2.putText(dst,str(n),(3,y+3),0,.303,(100,240,235),1,cv2.LINE_AA)
 cv2.putText(dst,name,(13,13),0,.41,(220,220,240),1)
 return dst
dst=[diagnostic(item) for item in masks]
cv2.imwrite('review/controls.jpg',np.vstack([np.hstack(dst[:5]),np.hstack(dst[5:])]),[1,96])
