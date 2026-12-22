import * as T from 'three';
import {clone as cloneSkeleton} from 'three/examples/jsm/utils/SkeletonUtils.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const files=GLB_CONTENT;
export const better={skater:'coach',shield:'collector',mower:'gardener',paper:'journal',cart:'courier',boss1:'bossdeluxe',bow:'sunbow',bell:'dewbell',ice:'frost',pomegranate:'fruithd',lotus:'lotushd'};
for(const id of 'citrus iris trap lily cane whip maple bulb vine saw pumpkin dandelion capsule vane sticky mine'.split(' '))better[id]=id+'pro';
export const names=Object.keys(files), models={}, issues=[];
export async function loadAsset(name){
 if(!files[name])return;
 try{
  const b=Uint8Array.fromBase64?Uint8Array.fromBase64(files[name]):Uint8Array.from(atob(files[name]),x=>x.charCodeAt(0));
  const gl=await loader.parseAsync(b.buffer,'');
  const m=gl.scene;
  m.traverse(o=>{
   if(o.isMesh){
    o.castShadow=o.receiveShadow=true;
    o.material.side=T.FrontSide;
    if(o.material.map){o.material.map.colorSpace=T.SRGBColorSpace;o.material.map.anisotropy=4}
    o.material.roughness=o.material.roughnessMap?.96:.56;o.material.metalness=o.material.metalnessMap?.65:.015;
    if(o.material.normalMap)o.material.normalScale.set(.72,.72);
   }
  });
  const outer=new T.Group();outer.add(m);
  const bnd=new T.Box3().setFromObject(m,true),c=bnd.getCenter(new T.Vector3()), s=bnd.getSize(new T.Vector3());
  m.position.sub(new T.Vector3(c.x,bnd.min.y,c.z));
  const tall=Math.max(s.y,.001);
  outer.scale.setScalar(1/tall);
  models[name]={outer,s:s.divideScalar(tall),clips:gl.animations};
 }catch(e){issues.push(name);console.warn(name,e.message)}
}
export async function preload(progress=()=>{}){
 let n=0;const list=names.slice();
 await Promise.all(Array.from({length:4},async()=>{while(list.length){
  await loadAsset(list.shift());progress(++n,names.length)
 }}));
 for(const id of names)if(id.endsWith('rig')&&models[id])models[id.slice(0,-3)]??=models[id];
 for(const [a,b] of Object.entries(better))if(models[b])models[a]=models[b];
}
export function copy(name,h=1,angle=0,maxW=100){
 const a=models[name];if(!a)return null;
 const g=new T.Group(),m=a.clips.length?cloneSkeleton(a.outer):a.outer.clone();
 m.scale.multiplyScalar(Math.min(h,maxW/a.s.x));m.rotation.y=angle;
 g.add(m);return g
}
