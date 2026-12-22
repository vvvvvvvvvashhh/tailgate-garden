"""Build compact triangle ranges for the shooting rigs. Input is the normalized, unindexed coordinate frame used in flat().
The solids made by Tripo sometimes fuse fenders, tires, jets and the chassis. Minimize the length of the cut on the welded surface.
"""
import sys, json, numpy as np, collections
from pathlib import Path
from parts import read
# wheel center xyz, radius, half width
configs={
 'teal':[[-.387,.203,-.744,.202,.074],[.394,.203,-.742,.202,.074],[-.387,.203,.59,.202,.074],[.394,.203,.59,.202,.074]],
 'monsoon':[[-.294,.13,-.305,.149,.084],[.225,.132,-.305,.149,.084],[-.278,.132,.382,.145,.089],[.223,.132,.383,.146,.086]],
 'solstice':[[-.277,.111,-.294,.115,.081],[.229,.111,-.294,.115,.078],[-.28,.111,.277,.115,.071],[.238,.111,.278,.115,.073]],
 'bossdeluxe':[[-.314,.215,-.32,.214,.105],[-.355,.214,.309,.222,.101],[.349,.213,.326,.222,.102]],
 'checkout':[[-.422,.219,-.445,.218,.119],[.421,.219,-.445,.218,.119],[-.451,.201,.373,.2,.112],[.446,.201,.373,.2,.112]],
 'breaker':[[-.363,.198,-.384,.217,.131],[.258,.199,-.391,.216,.123],[-.367,.198,.224,.212,.119],[.375,.198,.22,.212,.12]],
 'marzipan':[[-.255,.158,-.225,.142,.078],[.228,.158,-.225,.142,.077],[-.302,.162,.146,.142,.089],[.272,.144,.164,.145,.073]]
}
class Cutter:
 def __init__(self,name):
  self.a,self.i=read(name)
  self.tri=tri=self.a[self.i]
  self.pts=np.mean(tri,axis=1)
  self.selected=np.zeros(len(self.pts),bool)
  self.out={}
  _,u=np.unique(np.round(self.a,5),axis=0,return_inverse=True)
  self.index=u.ravel()[self.i]
  self.areas=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)*.5
 def cut(self,tag,dist,band=.018):
  d=dist
  outside=self.selected|(d>=band)
  inside=(d<=-band)&~self.selected
  fringe=~(outside|inside)
  edges=collections.defaultdict(list)
  # Add all neighbours of the narrow band. Graph vertices are triangles.
  ids=np.flatnonzero(fringe);n=len(ids)
  graph=[[] for _ in range(n+2)]
  src=n;dst=n+1
  def edge(a,b,c,rev=0):
   graph[a].append([b,c,len(graph[b])]);graph[b].append([a,rev,len(graph[a])-1])
  labels=np.where(inside,src,dst);labels[ids]=np.arange(n)
  ctx=np.zeros(self.index.max()+1,bool);ctx[self.index[ids]]=True
  for i in np.flatnonzero(np.any(ctx[self.index],axis=1)):
   for j in range(3):
    v=int(self.index[i,j]);w=int(self.index[i,j-1])
    if not(ctx[v] and ctx[w]) or v==w:continue
    key=(v,w) if v<w else (w,v)
    a=labels[i]
    for b in edges[key]:
     if a==b or min(a,b)>=n:continue
     length=np.linalg.norm(self.tri[i,j]-self.tri[i,j-1])
     edge(a,b,length,length)
    edges[key].append(a)
  for a,i in enumerate(ids):
   sink=src if d[i]<=0 else dst
   k=(.38+4.2*(d[i]/band)**2)*self.areas[i]/band
   if sink==src:edge(src,a,k)
   else:edge(a,dst,k)
  def bfs():
   layers=[-1]*(n+2);layers[src]=0;queue=[src]
   for f in queue:
    for to,cap,_ in graph[f]:
     if cap>1.e-9 and layers[to]<0:queue.append(to);layers[to]=layers[f]+1
   return layers
  def dfs(x,flow):
   if x==dst:return flow
   while done[x]<len(graph[x]):
    e=graph[x][done[x]]
    y,cap,rev=e
    if cap>1.e-9 and depth[y]==depth[x]+1:
     p=dfs(y,min(cap,flow))
     if p>1.e-9:e[1]-=p;graph[y][rev][1]+=p;return p
    done[x]+=1
   return 0.
  while True:
   depth=bfs()
   if depth[dst]<0:break
   done=[0]*(n+2)
   while dfs(src,100)>1.e-9:pass
  inside[ids]=np.array(depth[:n])>=0
  self.selected|=inside
  ranges=np.flatnonzero(np.diff(np.r_[False,inside,False])).tolist()
  print(tag,inside.sum(),len(ranges)//2,end='  ')
  self.out[tag]=ranges
  return inside
def generate(name):
 print('\n',name,end=' ');m=Cutter(name);x,y,z=m.pts.T
 for j,(a,b,c,r,w) in enumerate(configs[name]):
  d=np.maximum(np.hypot(y-b,z-c)-r-.004,np.abs(x-a)-w-.003)
  if name=='bossdeluxe':
   sx=[.482,.534,.609][j];sz=np.sqrt(1-sx*sx)
   d=np.maximum(np.hypot(y-b,(x-a)*sz-(z-c)*sx)-r-.018,np.abs((x-a)*sx+(z-c)*sz)-w-.004)
   d=np.maximum(d,y-.432)
  m.cut('axle'+str(j),d,band=.019 if name=='teal' else .032)
 if name=='monsoon':
  for k,(tip,direction) in enumerate([([-.364,.708,.515],[-.321,.278,.935]),([.369,.687,.492],[.319,.267,.935])]):
   axis=np.array(direction);axis/=np.linalg.norm(axis)
   rel=m.pts-np.array(tip);s=rel@axis
   radius=np.linalg.norm(rel-s[:,None]*axis,axis=1)
   d=np.maximum(radius-(.083+.022*np.clip(-s*3,0,1)),-s-.5)
   d=np.maximum.reduce([d,.527-y,.154-abs(x),y-.692+np.clip(.22-z,0,.25)*.29-.242*np.maximum(z-.19,0)])
   m.cut('jet'+str(k),d,.019)
  m.cut('bloom',np.maximum.reduce([.663-y, z-.243, np.abs(x+.032)-.205, -.165-z]),.026)
 if name=='solstice':
  from pigment import colors
  red,gr,blue=colors(name)[m.i].mean(1).T
  # Exclude the violet body and the passenger seat below the wheel of petals.
  paint=(red>blue*1.32)&(gr>blue*.849)
  d=np.maximum.reduce([.191-y,z-.059,np.minimum(z+.043,.353-y)-np.where(paint,.036,-.038)])
  m.cut('flower',d,.018)
 if name=='breaker':
  parts=np.fromfile('temp/breaker-parts.bin',dtype=np.uint16)
  m.cut('port',np.where(parts==2,-1,1));m.cut('star',np.where(parts==1,-1,1))
  m.cut('prop',np.maximum.reduce([.602-z,y-.218,np.hypot(x,y-.19)-.157]),.011)
 if name=='checkout':
  for k,s in enumerate([-1,1]):
   m.cut('rocket'+str(k),np.maximum.reduce([z+.203,.445-y,-s*x+.066, np.hypot(x-s*.251,z+.438)-.228]),.024)
 return {'axles':configs[name],'mask':m.out,'count':len(m.pts)}
def main():
 file=Path('rigs.json')
 values=json.loads(file.read_text()) if file.exists() else {}
 for name in sys.argv[1:] or configs:
  values[name]=generate(name)
 print()
 file.write_text(json.dumps(values,separators=(',',':')))
if __name__=='__main__':main()
