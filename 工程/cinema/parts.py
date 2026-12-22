"""Find physically disjoint surfaces twice across UV seams and estimate wheel anchors in Tripo units."""
import numpy as np,sys,os,json
from pathlib import Path
def read(n):
 return np.fromfile('temp/'+n+'.bin',dtype='<f4').reshape(-1,3),np.fromfile('temp/'+n+'-idx.bin',dtype='<u4').reshape(-1,3)
def connected(n):
 a,i=read(n)
 parents=list(range(len(a)))
 def rep(t):
  while parents[t]!=t:
   parents[t]=parents[parents[t]]
   t=parents[t]
  return t
 def join(j,k):
  l,r=rep(j),rep(k)
  if l!=r:parents[max(l,r)]=min(l,r)
 look={}
 for k,p in enumerate(np.round(a,5)):
  key=tuple(p)
  if key in look:join(k,look[key])
  else:look[key]=k
 for j,k,l in i.tolist():join(j,k);join(k,l)
 parent=np.array([rep(k) for k in range(len(a))])
 s,c=np.unique(parent,return_counts=True);order=c.argsort()[::-1]
 ls=s[order];items=[]
 r=np.zeros(len(a),dtype=np.uint16)
 for idx,k in enumerate(ls):
  b=parent==k;x=a[b];r[b]=idx
  if len(x)<21:continue
  items.append([idx,len(x),*[np.round(p,3).tolist() for p in ((x.min(axis=0)+x.max(axis=0))/2,np.ptp(x,axis=0))]])
 print(n,len(items),'of',len(ls))
 for j in items[:13]:print(j[0],j[1],*[np.round(r,3) for r in j[2:]])
 r[i[:,0]].tofile('temp/'+n+'-parts.bin')
 Path('temp/'+n+'-parts.json').write_text(json.dumps(items))
if __name__=='__main__':
 for n in sys.argv[1:]:connected(n)
