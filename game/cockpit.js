import * as T from 'three';
import {fitBed,sockets} from './bed.js';
import {copy,models} from './assets.js';
import {surfaces} from './lighting.js';
import {halo,clamp,PI,rng} from './world.js';
import {character} from './finish.js';
const tau=PI*2,random=rng(44561),gold=new T.Color(0xffaf15);
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const colors={bow:0xffcf31,cane:0x64ff9b,pomegranate:0xff7b3a,lotus:0x7ff76d,iris:0x5dafff,capsule:0xffb333,maple:0xff8222,pumpkin:0xfb8b21,lily:0xfff1ac,saw:0xff6090};
const spherical=new T.SphereGeometry(1,15,9);
function lightDot(root,clr,size){
 const material=new T.SpriteMaterial({map:halo,color:clr,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
 const glow=new T.Sprite(material);glow.scale.set(size,size,1);root.add(glow);return glow
}
function plant(id,slot){
 const group=new T.Group(),h=[.601,.621,.598][slot];
 const base=copy(id,1,-PI/2);
 base.updateMatrixWorld(true);
 let mesh;base.traverse(o=>{if(o.isMesh)mesh=o});
 const g=mesh.geometry.clone();g.applyMatrix4(mesh.matrixWorld);
 g.computeBoundingBox();const size=g.boundingBox.getSize(new T.Vector3());
 const w=Math.min(h,(slot===1?.783:.637)/size.x);
 g.scale(w,h,Math.min(h,.63/size.z));
 const mat=mesh.material.clone();mat.roughness=mat.roughnessMap?.83:.39;
 character(mat,true);
 const model=new T.Mesh(g,mat);model.castShadow=model.receiveShadow=true;model.frustumCulled=false;
 group.add(model);
 const flick=['trap','whip','dandelion','sticky','vine'].includes(id),spinning=['saw','iris','vane','maple'].includes(id);
 const liftHead=id==='pumpkin'||id==='pomegranate'||id==='capsule';
 const p=g.attributes.position;p.setUsage(T.DynamicDrawUsage);
 const src=new Float32Array(p.array),bend=new Float32Array(p.count),tip=new Float32Array(p.count),leaf=new Float32Array(p.count),arc=new Float32Array(p.count),phase=new Float32Array(p.count),mag=new Float32Array(p.count);
 let nodes=[],ripe=id==='bell',fork=id==='bow',sharp=id==='ice';
 for(let i=0;i<p.count;i++){
  const j=i*3,x=src[j],v=src[j+1]/h,z=src[j+2],r=Math.hypot(x,z);
  // The pot and soil below the crown are the rigid area. Longer stems flex more.
  bend[i]=ease((v-.345)/.57);tip[i]=ease((v-.66)/.32);
  leaf[i]=ease((v-.31)/.15)*ease((r-.07)/.16);
  arc[i]=fork?ease((v-.518)/.22)*(1-ease(Math.abs(x)/.205)):0;
  phase[i]=Math.sin(Math.atan2(x,z)*2.5+v*1.45);mag[i]=Math.cos(Math.atan2(x,z)*2.5+v*1.45);
  if(v>.54&&r>.093&&random()<.024)nodes.push(i)
 }
 const dew=new T.MeshStandardMaterial({color:ripe?0xffbe1f:sharp?0x9effff:0xedffc2,metalness:.23,roughness:.075,emissive:ripe?0xfb7217:0x71beff,emissiveIntensity:ripe?.34:.06});
 const wet=new T.InstancedMesh(spherical,dew,Math.min(28,nodes.length));wet.frustumCulled=false;group.add(wet);const dummy=new T.Object3D();
 let glow=lightDot(group,slot===1?colors[id]:sharp?0x65ebff:0xffbd29,.305);
 let bud=new T.Mesh(spherical,new T.MeshStandardMaterial({color:slot===1?colors[id]:0xffc923,metalness:.26,roughness:.13,emissive:slot===1?0xff7509:0xffb442,emissiveIntensity:.51}));
 bud.visible=fork||ripe;group.add(bud);
 function deform(t,s,aim,pitch,kick,roll,lift,charge,hand){
   const sw=Math.sin(t*2.48+slot*1.59),wind=Math.sin(t*3.47+slot*2.32),flutter=Math.cos(t*3.47+slot*2.32);
   const a=slot===1?aim:slot===2?hand*.76:sw*.36;
   let turn=-a*(slot===1?.56:.53),sin=Math.sin(turn),cos=Math.cos(turn);
   const dx=.015*sw-roll*.75+.005*Math.sin(s*.89+slot);
   const dz=.029*Math.sin(t*2.28+slot)-pitch*(slot===1?.061:0)+kick*(slot===1?.142:-.084);
   const fy=-lift*.78+.008*Math.sin(t*3.7+slot)-kick*.041;
   const radial=spinning?kick*1.08:0,spinCos=Math.cos(radial),spinSin=Math.sin(radial);
   const pulse=1+(sharp?kick*.23:fork?-.17*kick:slot===1?kick*.09:0);
   let pull=fork?(.093*charge-.071*kick):0;
   for(let i=0;i<p.count;i++){
    let b=bend[i],l=leaf[i];if(!l&&!b)continue;
    let j=i*3,x=src[j],y=src[j+1],z=src[j+2],f=tip[i];
    let twist=b*.89+l*.08,tx=x*cos+z*sin,tz=z*cos-x*sin;
    if(spinning&&kick>.004){
     const ky=y-h*.69;
     if(id==='iris'||id==='maple'){
       const rot=tx*spinCos+tz*spinSin;
       tz=tz*spinCos-tx*spinSin;tx=rot
     }else{
       const rot=tx*spinCos-ky*spinSin;
       y+=(tx*spinSin+ky*spinCos-ky)*b;tx=rot
     }
    }
    if(liftHead)y+=b*kick*.092;
    if(flick)tx*=1-kick*(id==='trap'?.74:.26);
    if(id==='cane')y+=.046*kick*Math.sin(x*33+kick*13)*b;
    if(id==='lotus')tz+=.045*kick*Math.cos(30*x+kick*8.1)*b;
    let flutterY=(phase[i]*wind+mag[i]*flutter)*(.016*l+f*(ripe?.023:.009));
    p.array[j]=x+(tx*pulse-x)*twist+b*dx-l*roll*.21;
    p.array[j+1]=y+b*fy+flutterY+lift*l*.24-arc[i]*charge*.015;
    p.array[j+2]=z+(tz*pulse-z)*twist+b*dz+pull*arc[i]
   }
   p.needsUpdate=true;
   for(let i=0;i<wet.count;i++){
     let k=nodes[i],r=(.0022+.0024*(i%5)/4)*(ripe?1.45:1);
     dummy.position.fromBufferAttribute(p,k);dummy.scale.set(r,r*1.3,r);dummy.updateMatrix();wet.setMatrixAt(i,dummy.matrix)
   }wet.instanceMatrix.needsUpdate=true;
   const val=.5+.5*Math.cos(t*3+slot);
   glow.position.set(dx,h*(fork?.784:ripe?.711:.845)+fy,dz+pull+.061);
   glow.material.opacity=ripe?.16+.29*charge:sharp?.23+kick*.74:slot===1?.085+kick*.93:.085;
   if(ripe||fork){
    const r=ripe?.012+charge*.014:.012+charge*.012;
    bud.position.set(dx,h*(fork?.76:ripe?.683:.83)+fy-.015*charge-(ripe?.152*ease((charge-.842)/.158):0),dz+pull+.046);
    bud.scale.set(r,r*(ripe?1.22:.98),r);bud.material.emissiveIntensity=.11+.24*charge+val*.071
   }
 }
 return {group,deform,id}
}
export function cockpit(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,16/9,.08,260);
 const key=new T.DirectionalLight(0xffefd9,3.22),edge=new T.DirectionalLight(0xffd38e,2.06),amb=new T.HemisphereLight(0xfff3d9,0xe9ab84,.63);
 key.position.set(2,3.6,-3.47);key.target.position.set(0,0,-1.52);edge.position.set(-2.1,2.7,2.63);
 key.castShadow=true;key.shadow.mapSize.set(1536,1536);
 Object.assign(key.shadow.camera,{left:-1.67,right:1.67,top:1.7,bottom:-1.7,near:.13,far:9.8});key.shadow.camera.updateProjectionMatrix();
 key.shadow.normalBias=.002;key.shadow.bias=-.00021;key.shadow.radius=2.25;
 const muzzle=new T.PointLight(0xffac33,0,1.24,1.77),side=new T.PointLight(0x80eeff,0,1.03,1.7);
 scene.add(key,key.target,edge,amb,muzzle,side);scene.environment=surfaces.day_hdri.env;
 const {props,shell}=fitBed(scene);
 // Out-of-view leaf clusters throw moving flecks of light across the whole bed.
 const canopy=new T.InstancedMesh(new T.CircleGeometry(1,9),new T.MeshBasicMaterial({depthWrite:false,colorWrite:false,side:T.DoubleSide}),162);
 canopy.castShadow=true;canopy.frustumCulled=false;scene.add(canopy);
 const leaf=new T.Object3D();
 for(let j=0;j<canopy.count;j++){
  const a=random()*tau,r=random()**.52*1.64;
  leaf.position.set(.96+Math.sin(a)*r,1.75+random()*.35,Math.cos(a)*r*.68);
  leaf.rotation.set(-PI*.5+random()*.52,random()*.44,random()*6);
  leaf.scale.set(.075+.16*random(),.036+.062*random(),1);leaf.updateMatrix();canopy.setMatrixAt(j,leaf.matrix)
 }
 const cache=new Map(),plants=[];
 function equip(ids){
  for(const a of plants)scene.remove(a.group);plants.length=0;
  ids.forEach((id,i)=>{
   if(!cache.has(id))cache.set(id,plant(id,i));
   const a=cache.get(id);const [x,z]=sockets[i];a.group.position.set(x,.057,z);
   scene.add(a.group);plants.push(a)
  });
  muzzle.color.setHex(colors[ids[1]]);muzzle.position.set(0,.55,-1.19);side.position.set(.67,.55,-1.35)
 }
 const mounts=[{x:445,y:663},{x:800,y:670},{x:1155,y:663}];
 let aim=0,pitch=0,hand=0,last=0;
 const input={curve:0,charge:0,hand:0,dew:0,hurt:0};
 function draw(renderer,t,ax,ay,kick,fire,bob,zone,s){
  const dt=clamp(t-last,0,.087);last=t;
  aim+=(ax-aim)*(1-Math.exp(-dt*11));pitch+=(ay-pitch)*(1-Math.exp(-dt*12));hand+=(input.hand-hand)*(1-Math.exp(-dt*(fire>0?18:6)));
  const night=zone===5,eve=zone===4,pass=.5+.5*Math.sin(s*.51+Math.sin(s*.27)),shade=pass**4;
  let sky=eve?surfaces.eve_hdri:surfaces.day_hdri;
  scene.environment=sky.env;scene.environmentIntensity=(night?.139:.347)/sky.avg;
  canopy.visible=!night;canopy.position.set(eve?-1.7:0,0,2.83-((s+6.58)%13.48));
  key.position.x=eve?-2.2:2.1;
  key.color.setHex(night?0x9fcfff:eve?0xffb266:0xffefce);key.intensity=night?2.42:4.37-shade*1.8;
  edge.color.setHex(night?0xffa451:eve?0xffd7ae:0xfff3e3);edge.intensity=night?1.4+shade*2.16:1.52-shade*.4;
  amb.intensity=night?.28:.53;
  muzzle.intensity=kick*.38;side.intensity=fire*.24;
  // Two wheels travel over different patches. A bump is followed by a damped
  // return. Head/camera inertia is slower than the high-frequency bed motion.
  const r=(s+17)%42.7;
  const thud=Math.sin(r*2.45)*Math.exp(-r*.984);
  const damping=input.calm?.24:1;
  const suspension=.016*Math.sin(s*.96)+.008*Math.sin(s*2.07+.25)+.0045*Math.sin(s*3.22)+.073*thud;
  const roll=(input.curve*.039+.007*Math.sin(s*.73)+.0052*Math.sin(s*1.53)+.021*thud)*damping;
  const lag=.017*Math.sin(s*.96-.86)+.009*Math.sin(s*2.07-1.03)+.058*Math.sin(r*2.45-1.13)*Math.exp(-r*.98);
  cam.position.set(roll*1.08+aim*.057,1.086+suspension*damping+.01*Math.cos(t*2.66)+input.hurt*.058,.181-.021*Math.cos(s*.45)+kick*.022);
  cam.rotation.order='YXZ';cam.rotation.set(-.132-.0075*Math.sin(s*.695)-.012*thud*damping+kick*.006,-aim*.041-roll*.59,roll);
  for(let i=0;i<3;i++){
   const part=plants[i],force=i===1?kick:i===2?fire:0;
   part.deform(t,s,aim,pitch,force,roll,lag,i===1?input.charge:input.dew,hand);
  }
  props.forEach(({g,x,z},i)=>{g.rotation.z=Math.sin(t*6+i)*.008+roll*.39;g.position.y=.01+Math.max(0,-lag)*.36;g.position.x=x-.105*roll});
  renderer.render(scene,cam);
  for(const [i,a] of plants.entries()){
   const proj=a.group.localToWorld(new T.Vector3(0,.48+.018*Math.sin(3*t+i),.06)).project(cam);
   mounts[i].x=(proj.x+1)*800;mounts[i].y=(1-proj.y)*450
  }
 }
 return {draw,equip,plants,mounts,scene,cam,truckScene:scene,plantScene:scene,input,shell}
}
