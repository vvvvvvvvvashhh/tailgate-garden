import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {copy,models} from './assets.js';
import {surfaces} from './lighting.js';
import {rng,halo,PI} from './world.js';

export const sockets=[[-.737,-1.55],[0,-1.409],[.737,-1.55]];
export function fitBed(scene){
 const random=rng(17369),buckets=new Map(),mats={};
 const mat=(id,color,roughness,metalness=0,options={})=>mats[id]=new T.MeshStandardMaterial({color,roughness,metalness,...options});
 const grain=surfaces.wood_Diffuse,n=surfaces.wood_nor_gl;
 const wood=mat('wood',0xe0ac77,.72,0,{map:grain,normalMap:n,normalScale:new T.Vector2(.8,.8)});
 const patina={normalMap:n,normalScale:new T.Vector2(.091,.091)};
 const teal=mat('teal',0x0c8784,.385,.33,patina), deep=mat('deep',0x035659,.51,.28,patina),tin=mat('tin',0xcbd2ca,.27,.77,patina);
 const brass=mat('gold',0xfdb044,.32,.77,patina),dark=mat('black',0x2f2826,.67,.09),tan=mat('tan',0x94431e,.67,.03,{map:grain});
 const dirt=mat('dirt',0x673526,.93),rim=mat('rim',0xffedd5,.46,.14),red=mat('red',0xe44120,.33,.15);
 const add=(g,m,x,y,z,rx=0,ry=0,rz=0)=>{
  if(g.index)g=g.toNonIndexed();
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz))).translate(x,y,z);
  if(!buckets.has(m))buckets.set(m,[]);buckets.get(m).push(g);return g
 };
 const block=(m,w,h,d,x,y,z,r=.003,rx=0,ry=0,rz=0)=>add(new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z,rx,ry,rz);
 const cap=(m,x,y,z,r=.01,rx=0,rz=0)=>add(new T.CylinderGeometry(r*.93,r,.006,6),m,x,y,z,rx,0,rz);
 const ring=(m,x,y,z,r,t,rot=PI/2)=>add(new T.TorusGeometry(r,t,7,44),m,x,y,z,rot);
 const occlusion=new T.MeshBasicMaterial({color:0x180a02,transparent:true,opacity:.97,depthWrite:false,map:halo});
 function contact(x,z,w,d,y=.004){
  add(new T.PlaneGeometry(w,d),occlusion,x,y,z,-PI/2)
 }
 // Oak floor and stainless skid strips. UVs continue across boards.
 block(dark,2.36,.032,2.46,0,-.061,-1.206);
 for(let i=-5;i<=5;i++){
  let x=i*.201;
  let g=block(wood,.198,.05,2.42,x,-.025,-1.21,.003);
  const uv=g.attributes.uv,p=g.attributes.position;
  for(let j=0;j<p.count;j++)uv.setXY(j,p.getZ(j)*.71+i*.46,p.getX(j)*.81+randomSeed(i));
  if(i%2===0){
   block(tin,.022,.0038,2.38,x+.099,.001,-1.21,.001);
   for(let j=0;j<5;j++)cap(dark,x+.099,.004,-2.32+j*.411,.0054)
  }
 }
 function randomSeed(n){return Math.sin(8.4*n)*.45}
 // Tailgate, wide rolled rim, latch, stamped channels and reflector plates.
 block(deep,2.35,.257,.08,0,.105,-2.336,.018);
 block(teal,2.29,.219,.026,0,.104,-2.287,.014);
 block(teal,2.35,.056,.125,0,.238,-2.33,.018);
 block(tin,2.29,.012,.022,0,.214,-2.266,.004);
 block(rim,2.29,.012,.005,0,.186,-2.269,.002);
 for(let side of [-1,1]){
  for(let j=0;j<3;j++){
   block(deep,.203,.104,.022,side*(.30+.272*j),.1,-2.27,.019);
   block(teal,.177,.081,.024,side*(.30+.272*j),.099,-2.261,.013);
  }
  block(tin,.067,.213,.029,side*.987,.113,-2.253,.01);
  block(red,.041,.109,.03,side*.987,.132,-2.241,.008);
  for(let h of [.054,.205])cap(dark,side*.987,h,-2.236,.012,PI/2);
  block(teal,.162,.353,2.45,side*1.064,.138,-1.202,.025);
  block(deep,.04,.26,2.3,side*.994,.137,-1.134,.018);
  block(teal,.19,.088,2.49,side*1.058,.319,-1.2,.022);
  block(tin,.023,.023,2.418,side*.971,.277,-1.2,.006);
  block(rim,.012,.009,2.32,side*.976,.249,-1.178,.003);
  block(tin,.032,.013,2.34,side*1.086,.362,-1.204,.005);
  for(let j=0;j<4;j++){
   const z=-2.182+j*.531;
   block(teal,.097,.32,.092,side*.985,.126,z,.012);
   cap(tin,side*.933,.215,z,.014,0,PI/2);
   cap(tin,side*1.025,.364,z,.015);
   if(j===0||j===2){ring(brass,side*1.032,.371,z,.048,.011,0);block(tin,.084,.021,.145,side*1.032,.365,z,.005)}
  }
  block(teal,.254,.196,.68,side*.962,.036,-1.073,.092);
  for(let k=0;k<2;k++)block(deep,.05,.01,.436,side*(.91+.073*k),.136,-1.073,.005);
  contact(side*.958,-1.43,.34,2.15);
  // Broken specks of oxide sit on the exposed edge, never on the lens.
  for(let i=0;i<87;i++){
   const length=.003+.039*random()**3;
   add(new T.BoxGeometry(.001+random()*.006,.00045,length),i%3?tin:dirt,side*(.982+.124*random()),.36338,-2.348+random()*2.2,0,(random()-.5)*.65)
  }
 }
 block(dark,.28,.109,.033,0,.116,-2.244,.013);block(tin,.238,.041,.043,0,.137,-2.222,.01);
 for(let x of [-.103,.103])cap(brass,x,.134,-2.198,.009,PI/2);
 // Each pot is bolted into a separate circular rubber-lined holder.
 for(let i=0;i<3;i++){
  const [x,z]=sockets[i],r=i===1?.167:.163;
  contact(x,z,.924,.862);
  add(new T.CylinderGeometry(r+.031,r+.048,.036,44),deep,x,.021,z);
  add(new T.CylinderGeometry(r+.025,r+.029,.029,44),dark,x,.048,z);
  ring(tin,x,.046,z,r+.029,.006);
  ring(brass,x,.073,z,r+.006,.012);
  contact(x,z,r*2.1,r*2.1,.064);
  for(let j=0;j<6;j++){
   const a=PI/3*j+.41,dx=Math.sin(a),dz=Math.cos(a);
   block(deep,.052,.088,.03,x+(r+.019)*dx,.056,z+(r+.019)*dz,.009,0,a);
   cap(brass,x+dx*(r+.019),.101,z+dz*(r+.019),.011)
  }
  for(let j=0;j<58;j++){
   const a=random()*6.28,l=r+.041+.215*random()**2;
   add(new T.DodecahedronGeometry(.002+random()**2*.011,0),j%2?dirt:dark,x+Math.sin(a)*l,.005,z+Math.cos(a)*l,0,a,a)
  }
 }
 for(let i=0;i<34;i++){
  let x=(random()-.5)*1.78,z=-.98-random()*1.29;
  const l=.015+random()*.024;
  add(new T.OctahedronGeometry(1).scale(l*.51,.004,l),[brass,deep,tan][i%3],x,.008,z,0,random()*6,.074)
 }
 for(const [m,l] of buckets){
  const g=mergeGeometries(l);const mesh=new T.Mesh(g,m);
  mesh.castShadow=mesh.receiveShadow=m!==occlusion;scene.add(mesh);for(const t of l)t.dispose()
 }
 const props=[];
 const prop=(id,h,x,z,angle,y=.009)=>{
   if(!models[id])return;
   const g=copy(id,h,angle);g.position.set(x,y,z);scene.add(g);props.push({g,x,z});
   const w=h*Math.max(models[id].s.x,models[id].s.z);
   const s=new T.Mesh(new T.PlaneGeometry(w*1.6,w*1.3),occlusion);s.position.set(x,.007,z);s.rotation.x=-PI/2;scene.add(s)
 };
 prop('fieldbox',.251,-.436,-2.044,-1.33);
 prop('canteen',.28,.446,-2.043,-1.52);
 prop('twine',.093,-.395,-1.341,-.134);
 prop('mitten',.086,.405,-1.391,.47);
 // A real Tripo vehicle extends beyond the raised bed.
 const shell=copy('pickup',1,Math.PI/2);
 const b=new T.Box3().setFromObject(shell,true),size=b.getSize(new T.Vector3());
 shell.scale.set(2.22/size.x,1.245,4.57/size.z);shell.position.set(0,-.88,-.068);scene.add(shell);
 return {props,shell}
}
