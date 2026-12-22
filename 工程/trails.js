import * as T from 'three';
import {halo,clamp,rng} from './world.js';
import {copy} from './assets.js';
const rnd=rng(5273);
const obj=new T.Object3D(),col=new T.Color(),pos=new T.Vector3(),back=new T.Vector3();
function batch(root,shape,mat,n){
 const mesh=new T.InstancedMesh(shape,mat,n);mesh.frustumCulled=false;mesh.count=0;root.add(mesh);
 return {mesh,stamp(rgb){
   if(mesh.count>=n)return;obj.updateMatrix();mesh.setMatrixAt(mesh.count,obj.matrix);mesh.setColorAt(mesh.count++,col.set(rgb))
  },flush(){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}}
}
const sparkMaterial=new T.MeshBasicMaterial({color:new T.Color(2.2,2.2,2.2),transparent:true,opacity:.81,blending:T.AdditiveBlending,depthWrite:false});
export function trailSystem(scene){
 const root=new T.Group();scene.add(root);
 const cloud=batch(root,new T.PlaneGeometry(),new T.MeshBasicMaterial({color:0xffffff,transparent:true,map:halo,opacity:.38,depthWrite:false}),150);
 const petal=batch(root,new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.58}),360);
 const spark=batch(root,new T.OctahedronGeometry(1),sparkMaterial,200);
 const seed=batch(root,new T.SphereGeometry(1,15,10),new T.MeshStandardMaterial({roughness:.23,metalness:.14,emissive:0x392108}),48);
 const gleam=batch(root,new T.PlaneGeometry(),new T.MeshBasicMaterial({color:new T.Color(2.1,2.1,2.1),map:halo,transparent:true,opacity:.72,depthWrite:false,blending:T.AdditiveBlending}),72);
 const lashes=[],berry=copy('berry',1,-Math.PI*.5);root.add(berry);berry.visible=false;
 const order=[cloud,petal,spark,seed,gleam];let clock=0;
 function bits(e,hit,force,winter){
  const n=hit?force?26:7:3;
  const p=e.m.position;
  for(let i=0;i<n;i++){
   const size=hit?.03+.063*rnd():.48+.39*rnd();
   const y=hit?p.y+e.h*(.38+.42*rnd()):.08;
   let angle=6.28*rnd(),v=hit?2.5+rnd()*4.7:1.4*rnd();
   const particle={x:p.x+(rnd()-.5)*(hit?.32:e.w*.56),y,z:p.z+(hit?.3:.02),angle,age:0,hit,
     vx:Math.cos(angle)*v,vy:hit?2+3.5*rnd():.38+.64*rnd(),vz:v*Math.sin(angle),size,life:hit?.7+rnd()*.27:.36+.16*rnd(),
     glow:hit&&i%3===0,color:hit?(winter?0x93eeff:[0xff7c17,0xffec91,0xffba22,0x93de3c,0xf67246][i%5]):winter?0x9cdcfa:0xe5ca9f};
   if(lashes.length<355)lashes.push(particle)
  }
 }
 function render(a){
  const camera=a.world.camera,dt=clamp(a.t-clock,0,.095);clock=a.t;
  for(let b of order)b.mesh.count=0;
  const wet=a.zone===3||a.zone===5;
  for(let e of a.enemies){
   if(e.dead||e.d>16||e.m.position.y>.25||e.stun>0)continue;
   const t=Math.floor(e.step*(e.boss?12:4.9));if(e.dust===t)continue;e.dust=t;bits(e,false,false,wet)
  }
  for(let j=lashes.length-1;j>=0;j--){
   let p=lashes[j];p.age+=dt;const t=p.age/p.life;
   if(t>=1){lashes.splice(j,1);continue}
   p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;
   if(p.hit){
    p.vy-=dt*17;
    if(p.y<.02){p.y=.02;p.vy=Math.abs(p.vy)*.44}
   }
   obj.position.set(p.x,p.y,p.z);
   if(!p.hit){obj.quaternion.copy(camera.quaternion);obj.scale.setScalar(p.size*(.55+t));cloud.stamp(col.set(p.color).multiplyScalar((1-t)*.53))}
   else{
    obj.rotation.set(8*t+p.angle,12*t+p.angle,3*t+p.angle);
    const s=p.size*(1-t*t);
    if(p.glow){obj.scale.set(.3*s,2.3*s,.37*s);spark.stamp(p.color)}
    else{obj.scale.set(1.2*s,.39*s,.82*s);petal.stamp(p.color)}
   }
  }
  function unproject(x,y,d){
   pos.set(x/800-1,1-y/450,.5).unproject(camera).sub(camera.position);
   back.copy(camera.position).addScaledVector(pos,d/Math.max(.01,-pos.z));
   return back
  }
  for(let line of a.fx.lines){
   const t=clamp(line.age/.102),r=line.id==='pumpkin'?.056:.025;
   if(t>.995)continue;
   const d=1.2+t*t*6.8;
   const x=line.x+(line.u-line.x)*t+Math.sin(Math.PI*t)*(line.id==='maple'?145:0);
   const y=line.y+(line.v-line.y)*t-Math.sin(Math.PI*t)*(line.id==='pumpkin'?188:26);
   obj.position.copy(unproject(x,y,d));obj.rotation.set(t*11,t*8,t*6);
   let s=d*r*(1.2-.59*t);obj.scale.set(s*.61,s*.98,s*.61);seed.stamp(line.c);
   obj.scale.setScalar(5.4*s);obj.quaternion.copy(camera.quaternion);gleam.stamp(line.c)
  }
  for(let b of a.projectiles){
   if(b.gone||b.age<0)continue;
   const d=7.3-b.progress*5;
   obj.position.copy(unproject(b.x,b.y,d));obj.rotation.set(1,b.age*6,b.age*4);const r=b.r*d/965;obj.scale.setScalar(r);
   seed.stamp(b.color);obj.scale.setScalar(3.1*r);obj.quaternion.copy(camera.quaternion);gleam.stamp(col.set(b.color).multiplyScalar(.35))
  }
  const fruit=a.fruit;berry.visible=!!fruit;
  if(fruit){
    const d=4.5;
    berry.position.copy(unproject(fruit.x,fruit.y,d));berry.position.y-=.21;
    berry.rotation.y=.44*Math.cos(a.t*4);berry.rotation.z=.12*Math.sin(a.t*3.6);berry.scale.setScalar(.41);
    obj.position.copy(berry.position);obj.position.y+=.21;obj.scale.setScalar(.91);obj.quaternion.copy(camera.quaternion);gleam.stamp(col.setHex(0xffae1c).multiplyScalar(.31))
  }
  for(let b of order)b.flush()
 }
 return {render,bits,clear(){lashes.length=0;clock=0;berry.visible=false;for(let b of order)b.mesh.count=0}}
}
