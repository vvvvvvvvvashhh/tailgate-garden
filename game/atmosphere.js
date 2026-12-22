import * as T from 'three';
import {halo,clamp,PI,rng} from './world.js';
const vec=new T.Vector3(),towards=new T.Vector3(),up=new T.Vector3(0,1,0);
const mat=new T.Matrix4();
function sprite(s,c,w,h,alpha){
 const m=new T.Sprite(new T.SpriteMaterial({map:halo,color:c,opacity:alpha,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 m.scale.set(w,h,1);s.add(m);return m
}
function line(s,c){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(3*33),3));
 const m=new T.Line(g,new T.LineBasicMaterial({color:c,fog:true}));m.frustumCulled=false;s.add(m);return m
}
export function atmosphere(scene,lane,slope){
 const pool=[],front=new T.PointLight(0xffdfad,0,18,1.45),rim=new T.PointLight(0xff9264,0,18,1.5);
 scene.add(front,rim);
 for(let i=0;i<14;i++){
  const flare=sprite(scene,0xff9645,3.4,3.4,.49),point=sprite(scene,0xffce64,.95,.97,2.2);
  const disc=new T.Mesh(new T.PlaneGeometry(9,11),new T.MeshBasicMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xff9842,opacity:.3}));
  disc.rotation.x=-PI/2;scene.add(disc);pool.push({flare,point,disc})
 }
 const garlands=Array.from({length:6},()=>line(scene,0x492f22));
 const orbs=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:new T.Color(3,2.6,1.78)}),210);orbs.frustumCulled=false;scene.add(orbs);
 const flags=new T.InstancedMesh(new T.ConeGeometry(.205,.47,4,1,false),new T.MeshLambertMaterial(),200);
 flags.frustumCulled=false;scene.add(flags);
 const pollen=new T.BufferGeometry(),N=630,data=new Float32Array(N*3),seeds=new Float32Array(N*3);
 const rand=rng(1931);for(let i=0;i<N*3;i++)seeds[i]=rand();
 pollen.setAttribute('position',new T.BufferAttribute(data,3));const motes=new T.Points(pollen,new T.PointsMaterial({color:0xffda8f,size:.069,map:halo,transparent:true,opacity:.73,blending:T.AdditiveBlending,depthWrite:false}));motes.frustumCulled=false;scene.add(motes);
 const drops=new T.BufferGeometry(),count=1048,streak=new Float32Array(count*6);
 const rain=new T.LineSegments(drops,new T.LineBasicMaterial({color:0xf6ecff,transparent:true,depthWrite:false,opacity:.22,blending:T.AdditiveBlending}));
 drops.setAttribute('position',new T.BufferAttribute(streak,3));rain.frustumCulled=false;scene.add(rain);
 const ripples=new T.InstancedMesh(new T.RingGeometry(.82,1,21).rotateX(-PI*.5),new T.MeshBasicMaterial({transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending}),92);ripples.frustumCulled=false;scene.add(ripples);
 const rainTable=Array.from({length:count},()=>[rand(),rand(),rand(),rand(),rand()]);
 function sprinkle(s,t,wet){
   rain.visible=ripples.visible=wet>.015;if(!rain.visible)return;
   rain.material.opacity=.22*wet;ripples.material.opacity=.23*wet;
   for(let i=0;i<count;i++){
    const [tx,ty,tz,tt,p]=rainTable[i],j=i*6;
    const z=s-1.2-(tz*30+s)%30,x=lane(z)+(tx-.5)*18,y=6-((ty*6+t*(7+3*tt))%6);
    streak[j]=x;streak[j+1]=y;streak[j+2]=z;
    streak[j+3]=x+.016;streak[j+4]=y-.084-.138*p;streak[j+5]=z-.062;
    if(i<92){
     const k=(ty+t*(1+tt))%1,r=k*.15+.019;
     const rz=s-3.-((tz*14.+s)%14.);
     dummy.position.set(lane(rz)+(tx-.5)*9.64,.022,rz);dummy.rotation.set(0,0,0);dummy.scale.setScalar(r);
     dummy.updateMatrix();ripples.setMatrixAt(i,dummy.matrix);
     ripples.setColorAt(i,new T.Color(.72,.89,1.).multiplyScalar(1.-k))
    }
   }
   drops.attributes.position.needsUpdate=true;ripples.instanceColor.needsUpdate=true;ripples.instanceMatrix.needsUpdate=true
 }
 let pass=-1,zz=-1,key=-1;
 const dummy=new T.Object3D();
 function regen(section,zone){
  const night=zone===5,festive=zone>=4;
  let count=0,idx=0;
  for(let i=0;i<7;i++)for(let side of [-1,1]){
   const a=section-i+1,z=a*14+side*2-4.8,x=lane(z)+side*6.53;
   const lamp=pool[idx++],position=lamp.point.position;
   position.set(x-side*.34,1.65,z+.34*side*slope(z)+.37);lamp.flare.position.copy(position);lamp.disc.position.set(x-side*1.56,.025,z);
   lamp.disc.visible=lamp.point.visible=lamp.flare.visible=night;
  }
  let points=0,tri=0;
  for(let i=0;i<garlands.length;i++){
   const a=section-i,z=a*14-4.8;
   const rope=garlands[i];rope.visible=festive||zone===2&&a%2===0||zone===1&&a%4===0;
   if(!rope.visible)continue;
   let attr=rope.geometry.attributes.position;
   for(let j=0;j<=32;j++){
    const t=j/32,y=5.4-1.32*Math.sin(PI*t),zp=z+4*t-2;
    let x=lane(zp)+(t-.5)*16.1;
    attr.setXYZ(j,x,y,zp);
    if(zone===5||zone===4){
     dummy.position.set(x,y-.054,zp);dummy.scale.setScalar(.064+(j%4===0?.032:0));dummy.updateMatrix();orbs.setMatrixAt(points,dummy.matrix);
     orbs.setColorAt(points++,new T.Color([0xffe683,0xff6042,0xffd89f,0xf9f7a3,0x4de7e6][j%5]))
    }
    if(zone!==5&&j%2===0){
     dummy.position.set(x,y-.235,zp);dummy.rotation.set(.06,.26,3.12);dummy.scale.set(1,1,.33);dummy.updateMatrix();
     flags.setMatrixAt(tri,dummy.matrix);flags.setColorAt(tri++,new T.Color([0xff6926,0xffcc21,0x17b9b6,0xe23735,0xfbeaca][Math.abs(j+2*a)%5]))
    }
   }
   attr.needsUpdate=true;
  }
  flags.count=tri;orbs.count=points;
  for(const inst of [flags,orbs]){inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true}
 }
 return (s,t,chapter,variant)=>{
  const night=chapter===5;
  let wet=chapter===3&&variant===1?.51+.45*Math.cos(t*.21):night&&variant>0?.68+.32*Math.cos(t*.135):0;
  sprinkle(s,t,wet);
  if(pass!==Math.floor(s/14)||zz!==chapter||key!==variant){
   pass=Math.floor(s/14);zz=chapter;key=variant;regen(pass,chapter)
  }
  front.position.set(lane(s)-1,2.64,s+.3);
  front.intensity=night?58:chapter===4?9:3.7;front.color.setHex(night?0xffd599:0xffecd4);
  rim.position.set(lane(s-10)+4.65,4.35,s-11);
  rim.intensity=night?26:chapter===4?8:1.25;
  motes.material.color.setHex(night?0xffd981:chapter===3?0x86ddff:0xffde91);
  motes.material.size=night?.101:chapter===3?.119:.083;motes.material.opacity=night?.98:.58;
  for(let i=0;i<N;i++){
   const j=i*3,d=1+(seeds[j]*46+s*.8)%46,z=s-d;
   let x=seeds[j+1],y=seeds[j+2];
   if(chapter===3||chapter===0&&i<175){
    const side=x>.5?1:-1,angle=(t*1.12+y)%1;
    data[j]=lane(z)+side*(7.05-3.35*angle);
    data[j+1]=.19+(chapter===3?3.1:1.05)*4*angle*(1-angle)*(.7+x*.42);
   }else{
    data[j]=lane(z)+(x-.5)*19+.43*Math.cos(t*.73+j);
    data[j+1]=y*6+.18*Math.sin(t*1.31+j);
   }
   data[j+2]=z
  }
  pollen.attributes.position.needsUpdate=true
 }
}
