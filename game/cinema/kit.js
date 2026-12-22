import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {copy,models} from '../assets.js';
export {T,copy,models};
export const PI=Math.PI,TAU=PI*2,radians=PI/180,rad=a=>a*radians,sin=Math.sin,cos=Math.cos,abs=Math.abs,exp=Math.exp;
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),V=p=>p?.isVector3?p.clone():v(...p),c=(hex,l=1)=>new T.Color(hex).multiplyScalar(l);
export const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),mix=(a,b,t)=>a+(b-a)*t,fract=x=>x-Math.floor(x);
export function lin(a,b,t){return clamp((t-a)/(b-a))}
export function smooth(a,b,t){const x=lin(a,b,t);return x*x*(3-2*x)}
export function smooth5(a,b,t){const x=lin(a,b,t);return x*x*x*(10+x*(6*x-15))}
export function bell(x,s){return Math.exp(-x*x/(s*s))}
export function pulse(t,at,length=.3){const d=(t-at)/length;return d<0?0:Math.exp(-d*4.35)*(1-Math.exp(-d*66))}
export function rand(seed=13){let i=seed;return ()=>{i=(Math.imul(i,1664525)+1013904223)>>>0;return i/4294967296}}
export function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296}
export function parent(to,obj,x=0,y=0,z=0){obj.position.set(x,y,z);to?.add(obj);return obj}
export function group(to,...p){return parent(to,new T.Group(),...p)}
export function mat(color,roughness=.53,metalness=.08,opt={}){return new T.MeshStandardMaterial({color,roughness,metalness,...opt})}
export function hot(color,gain=1,opt={}){return new T.MeshBasicMaterial({color:c(color,gain),fog:true,...opt})}
export function mesh(to,g,m,x=0,y=0,z=0,shadow=true){const obj=new T.Mesh(g,m);obj.castShadow=obj.receiveShadow=shadow;return parent(to,obj,x,y,z)}
export function orb(to,m,r,x=0,y=0,z=0,seg=24){return mesh(to,new T.SphereGeometry(r,seg,Math.max(8,seg/2|0)),m,x,y,z)}
export function block(to,m,size,at,r=.025){return mesh(to,r?new RoundedBoxGeometry(...size,2,r):new T.BoxGeometry(...size),m,...at)}
export function cylinder(to,m,a,b,r,top=r,n=18){
 const d=V(b).sub(V(a)),l=d.length(),center=V(a).lerp(V(b),.5);
 const part=mesh(to,new T.CylinderGeometry(top,r,l,n),m,center.x,center.y,center.z);
 part.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return part
}
export function wire(to,m,ps,r,segments=30,n=7){return mesh(to,new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(V)),segments,r,n,false),m)}
export function ring(to,m,r,tube,at=[0,0,0],normal=[0,0,1],seg=64){
 const q=mesh(to,new T.TorusGeometry(r,tube,8,seg),m,...at);q.quaternion.setFromUnitVectors(v(0,0,1),V(normal).normalize());return q
}
export function bucket(to,geom,material,n,shadows=true){
 const b=new T.InstancedMesh(geom,material,n);b.castShadow=b.receiveShadow=shadows;b.frustumCulled=false;b.count=0;to.add(b);
 const dummy=new T.Object3D(),tint=c(0xffffff);
 function push(at,sz,rot=null,col=null){
  if(b.count>=n)throw Error('Instance budget '+b.count);
  if(at?.isVector3)dummy.position.copy(at);else dummy.position.set(...at);
  if(typeof sz==='number')dummy.scale.setScalar(sz);else if(sz.isVector3)dummy.scale.copy(sz);else dummy.scale.set(...sz);
  if(rot?.isQuaternion)dummy.quaternion.copy(rot);else if(rot?.isEuler)dummy.rotation.copy(rot);else if(rot)dummy.rotation.set(...rot);else dummy.rotation.set(0,0,0);
  dummy.updateMatrix();b.setMatrixAt(b.count,dummy.matrix);
  if(col!==null)b.setColorAt(b.count,col.isColor?col:tint.set(col));
  b.count++;
 }
 function finish(){b.visible=!!b.count;if(b.count){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}}
 return {object:b,push,finish,reset(){b.count=0}}
}
export function bake(root,cast=true){
 const table=new Map();root.updateWorldMatrix(true,true);
 const inverse=root.matrixWorld.clone().invert();
 root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));
  if(!table.has(o.material))table.set(o.material,[]);table.get(o.material).push(g)
 }});
 root.clear();
 for(const [m,gs] of table){const x=mergeGeometries(gs);mesh(root,x,m,0,0,0,cast);for(const g of gs)g.dispose()}
 return root
}
const flatCache=new Map();
// Tripo exports use meshopt and quantized streams. Promote these before separation and deformation.
export function flat(id,angle=-Math.PI*.5){
 const key=id+':'+angle;if(flatCache.has(key))return flatCache.get(key);
 const obj=copy(id,1,angle);if(!obj)throw Error('no actor '+id);
 obj.updateMatrixWorld(true);let m;obj.traverse(o=>{if(o.isMesh)m=o});
 const orig=m.geometry,g=new T.BufferGeometry();const F=T.Float32BufferAttribute;
 for(const k of ['position','normal','uv']){
  const a=orig.attributes[k];if(!a)continue;
  const b=new F(new Float32Array(a.count*a.itemSize),a.itemSize);
  for(let i=0;i<a.count;i++)if(k==='uv')b.setXY(i,a.getX(i),a.getY(i));else b.setXYZ(i,a.getX(i),a.getY(i),a.getZ(i));
  g.setAttribute(k,b)
 }
 if(orig.index)g.setIndex(orig.index.clone());
 g.applyMatrix4(m.matrixWorld);g.computeBoundingBox();g.computeBoundingSphere();
 const out={g,material:m.material,size:g.boundingBox.getSize(v()),box:g.boundingBox};flatCache.set(key,out);return out
}
export function peel(g,fn){
 const a=g.getAttribute('position'),idx=g.index?.array||Array.from({length:a.count},(_,i)=>i);
 const sets={};for(let i=0;i<idx.length;i+=3){
  const j=idx[i],k=idx[i+1],l=idx[i+2],x=(a.getX(j)+a.getX(k)+a.getX(l))/3,y=(a.getY(j)+a.getY(k)+a.getY(l))/3,z=(a.getZ(j)+a.getZ(k)+a.getZ(l))/3;
  const n=fn(x,y,z,i/3,j,k,l)||'body';(sets[n]??=[]).push(j,k,l)
 }
 const grouped={};
 for(const [k,idx] of Object.entries(sets)){
  const mapping=new Map();const indices=[];
  for(const i of idx){if(!mapping.has(i))mapping.set(i,mapping.size);indices.push(mapping.get(i))}
  const b=new T.BufferGeometry();b.setIndex(indices);
  for(const [name,at] of Object.entries(g.attributes)){
   const s=at.itemSize,buf=new Float32Array(mapping.size*s);
   for(const [src,dst] of mapping.entries())for(let p=0;p<s;p++)buf[dst*s+p]=at.array[src*s+p];
   b.setAttribute(name,new T.BufferAttribute(buf,s))
  }
  b.computeBoundingBox();b.computeBoundingSphere();grouped[k]=b
 }return grouped
}
export function projectXY(world,cam){const p=V(world).project(cam);return [(p.x+1)*.5,(1-p.y)*.5,p.z]}
