import {T,copy,models,PI,TAU,rad,sin,cos,abs,exp,v,V,c,clamp,mix,smooth,lin,rand,hash,fract,bell,group,mat,hot,mesh,orb,ring,wire,cylinder,block,bucket,flat,peel,bake} from './kit.js';
import {halo} from '../world.js';
import {better} from '../assets.js';
import {character} from '../finish.js';
import {enemyStats} from '../plan.js';
import {perform} from './expression.js';
import {glint} from './weather.js';
export const order='skater paper shield cart arrows basket drum flag float fridge horn hose lantern magic ski tape wrench bale pots mower spring stilts kite parasol'.split(' ');
const stunts=['skater','shield','paper','cart'];
const tint=[0xfffef9,0xffecd7,0xf3f0ff,0xdaedff,0xffd6cf,0xf2ffdb,0xdefbf9];
const pulseColor=c(0xffd590);
const rotation=(id)=>id==='mower'?.34:id==='cart'?2.995:-PI*.5;
function lookFor(id){
 const alias=(better[id]||id)+'rig';
 if(models[alias])return alias;
 if(models[id+'rig'])return id+'rig';
 return id
}
const feetCache=new Map();
function soleIndices(o){
 if(feetCache.has(o.geometry))return feetCache.get(o.geometry);
 const pos=o.geometry.attributes.position;
 o.updateWorldMatrix(true,false);o.updateMatrixWorld(true);
 const inv=o.matrixWorld,arr=[];let vec=v(),high=-Infinity,low=Infinity;
 for(let i=0;i<pos.count;i++){
  o.getVertexPosition(i,vec);vec.applyMatrix4(inv);arr.push([vec.y,vec.x,vec.z,i]);high=Math.max(high,vec.y);low=Math.min(low,vec.y)
 }
 const ids=new Map();
 for(const [y,x,z,i] of arr){
  if(y>low+(high-low)*.27)continue;
  const k=Math.floor(11*x/(high-low))+100*Math.floor(13*z/(high-low));
  if(!ids.has(k)||ids.get(k)[0]>y)ids.set(k,[y,i])
 }
 const out=Array.from(ids.values()).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
 feetCache.set(o.geometry,out);return out
}
const mats=new Map();
function outfit(original,id,index){
 const k=id+'@'+index;
 if(mats.has(k))return mats.get(k);
 const m=original.clone();m.color.multiply(c(tint[index]));m.roughness=m.roughnessMap?.833:.51;
 character(m);mats.set(k,m);return m
}
function actor(id,to,seed,h,hero=false){
 const ref=lookFor(id),a=models[ref];if(!a)throw Error('Missing crowd model '+id);
 const model=copy(ref,h,rotation(id));
 const root=group(to),center=group(root,0,h*.477,0);center.add(model);model.position.y=-.477*h;
 const random=rand(seed),variation=Math.floor(random()*tint.length);
 root.name=id;let skin,body;const bones={};
 model.traverse(o=>{if(o.isMesh){o.material=outfit(o.material,ref,variation);body=o}
 if(o.isSkinnedMesh)skin=o;
 if(o.isBone)bones[o.name.slice(9)]=o});
 root.updateMatrixWorld(true);
 const rolling=['mower','bale','cart'].includes(id),air=id==='kite'||id==='parasol';
 const loops=[],motions=[],positions=[],feet=skin?soleIndices(skin):[];
 let theatre=null;
 if(hero&&['coachrig','journalrig','collectorrig'].includes(ref)){
  const m=body.material.clone();character(m);body.material=m;
  theatre=perform(ref,body,true,h);
 }
 const stride=1.02+.386*random(),phase=random()*TAU;
 function motion(name,a,b,c,w=1,offset=0){
  const bone=bones[name];
  if(!bone)return;
  motions.push({bone,a,b,c,w,offset,bind:bone.quaternion.clone()})
 }
 const full=id==='skater';
 if(a.clips.length){
  const clip=a.clips[0];
  for(const track of clip.tracks){
   const [n,type]=track.name.split('.');const bone=bones[n.slice(9)];
   if(!bone||type!=='quaternion'||(!full&&!/Leg|Foot|Toe/.test(n)))continue;
   const weight=id==='cart'?.37:full?.86:['shield','paper','pots'].includes(id)?.87:.718;
   const q=track.createInterpolant();
   loops.push({bone,q,bind:bone.quaternion.clone(),period:clip.duration,weight})
  }
 }
 motion('Head',.101,.245,.085,.49,1.1);motion('Neck',.053,.087,.057,.531,.72);
 motion('Spine1',.027,.056,.048,.91);motion('Spine2',.047,.104,.039,.935);
 if(!full){
  const swing=id==='cart'?.043:id==='shield'?.211:id==='paper'?.11:.163;
  motion('LeftArm',swing,.086,.101,1);motion('RightArm',-swing,-.131,-.058,1);
  motion('RightForeArm',.081,.067,.043);motion('LeftForeArm',-.074,.051,.068)
 }
 let trim=0;
 const measured=v(),q=new T.Quaternion(),e=new T.Euler(),hand=group(root,0,h*.776,0);
 const tip=(z=0,y=.7,x=0)=>center.localToWorld(v(h*x,(y-.477)*h,z*h));
 function pose(t,p,off=0,speed=1,roll=0,yaw=0,turn=0,jump=0,toss=0,acting=null){
  if(theatre)theatre(t,phase,clamp(toss*5+Math.max(0,jump)),acting);
  const locomotion=t*stride*speed+phase/TAU,beat=locomotion*4.962;
  const a=sin(beat),b=cos(beat),r=sin(phase+t*2.36),wave=sin(t*4.13+phase);
  const run=air?.013:rolling?.032:.047;
  const tilt=.041+run*abs(a)+.057*turn;
  const lean=(id==='skater'?.156:id==='ski'?.222:.048)*a+roll+.036*wave;
  root.position.copy(p);root.rotation.y=yaw+run*2.34*b+.065*r;
  center.rotation.set(tilt+.033*wave,toss*1.81,lean,'YXZ');
  if(id==='spring')center.scale.y=.955+.084*wave;
  for(const o of motions)o.bone.quaternion.copy(o.bind);
  for(const {q:q0,bone,period,bind,weight} of loops){
   const t0=fract(locomotion/period)*period;
   q.fromArray(q0.evaluate(t0));bone.quaternion.copy(bind).slerp(q,weight)
  }
  for(const o of motions){
   const u=beat*o.w+o.offset;
   const head=o.bone===bones.Head;
   e.set(o.a*sin(u)+(head?jump*.087+(acting?.pitch||0):0),o.b*cos(u-.07)+(head?turn:0),o.c*sin(u+.98));
   o.bone.quaternion.multiply(q.setFromEuler(e))
  }
  if(!air&&!toss){
   if(skin&&feet.length){
    root.updateMatrixWorld(true);let low=Infinity;
    for(const i of feet){
     skin.getVertexPosition(i,measured);measured.applyMatrix4(skin.matrixWorld);low=Math.min(low,measured.y)
    }
    const offset=clamp(p.y-low,-.325*h,.31*h);
    root.position.y+=offset+.003+(rolling?0:.016*abs(a))
   }else root.position.y+=.016*(.5+.5*wave)
  }
  root.position.y+=off;
  if(toss){
   center.rotation.x-=toss*5.31;center.rotation.z+=toss*(phase>PI?3.1:-3.4);
   root.position.y+=.164*h
  }
  root.updateMatrixWorld(true)
 }
 return {id,root,model,h,pose,phase,skin,air,rolling,center,body,tip,bones,feet}
}
function lane(n,s,random){
 const x=(s-(n-1)*.5)*(n===6?1.967:n===5?2.314:2.758);
 return x+(random()-.5)*.477
}
const decks={
 lawn:'skater shield paper cart pots mower basket wrench arrows stilts flag drum paper horn fridge skater tape bale hose',
 jam:'bale basket wrench flag skater mower hose pots tape shield fridge drum skater paper stilts',
 shop:'cart paper tape fridge wrench pots horn shield cart basket skater flag arrows drum mower',
 coast:'float ski hose pots skater spring wrench horn cart shield float arrows tape flag',
 dusk:'drum lantern magic flag horn arrows stilts spring shield cart paper skater magic pots',
 storm:'shield lantern skater horn paper fridge drum cart tape hose pots magic wrench arrows flag stilts',
 dawn:'skater paper shield cart pots'
};
// Actor placement uses meters in a lane that follows the street spline. Absolute times are intentional: the shutter can sample out of order.
export function ensemble(set,kind='sea',seed=47,options={}){
 const {scene,at,angle,area}=set;
 const root=group(scene),artists=[],anchors=[];
 root.name='Crowd '+kind;
 const random=rand(seed),deck=decks[area].split(' ');
 const ao=bucket(root,new T.PlaneGeometry(1,1).rotateX(-PI*.5),new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,color:0x160d18,opacity:.84,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}),450,false);
 const secondary=bucket(root,new T.PlaneGeometry(1,1).rotateX(-PI*.5),new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,color:0x170c1c,opacity:.42}),165,false);
 function add(id,x,z,h=0,alt=0,motion={}){
  const height=h||(enemyStats[id]?.[0]||2.14)*(.892+.172*random());
  const a=actor(id,root,Math.floor(random()*1478365),height,artists.length<12);
  Object.assign(a,{x,z,alt,motion,drift:random()*.73+.217,rate:.934+random()*.147,seed:random(),idx:artists.length});
  artists.push(a);anchors.push({x,z,y:alt,at:v()});return a
 }
 if(kind==='sea'){
  add('skater',-.56,.033,2.37);add('shield',-3.07,-.777,2.54);add('paper',1.325,-1.25,2.18);
  add('cart',3.739,-.009,2.2);add('mower',-5.27,-1.35,2.223);
  add('wrench',2.453,-3.33,2.603);add('flag',-1.57,-3.961,3.286);
  add('pots',.522,-4.33,2.24);add('horn',4.933,-3.95,2.41);add('fridge',-4.29,-4.96,2.8);
 }
 if(kind==='flank'||kind==='storm'){
  const dist=kind==='storm'?4.79:4.52;
  for(let row=0;row<(options.wings||6);row++){
   add(row===0?'skater':row===1?'shield':deck[(5*row+2)%deck.length],-dist-.451*random(),7-row*2.94,0,0,{side:-1});
   add(row===0?'paper':row===1?'lantern':deck[(row*7+8)%deck.length],dist+.48*random(),6.33-row*2.94,0,0,{side:1})
  }
 }
 if(kind==='friend')add('skater',-.037,0,2.37);
 if(kind==='platoon'){
  add('shield',-.23,.25,2.76);add('skater',-2.876,1.26,2.51);add('cart',2.538,-.713,2.263);
  add('paper',-4.98,-1.406,2.151);add('horn',4.9,-1.91,2.633);
 }
 if(kind==='row')for(let j=0;j<5;j++)add(options.ids[j],(j-2)*2.39,0,2.264);
 if(kind==='gallery')for(let j=0;j<order.length;j++)add(order[j],(j%6-2.5)*2.08,-Math.floor(j/6)*10,2.308);
 if(!['blank','gallery','row','friend'].includes(kind)){
  const rear=options.start??(kind==='sea'?-7.77:kind==='platoon'?-4.892:kind==='tail'?0:-10.47);
  const rows=options.rows??(kind==='sea'||kind==='storm'?13:9);
  for(let j=0;j<rows;j++){
   const n=j%4===1?6:5;
   let prev='';
   for(let q=0;q<n;q++){
    const a=(Math.floor(random()*deck.length)+q+j)%deck.length;
    const id=prev===deck[a]?deck[(a+1)%deck.length]:deck[a];prev=id;
    const x=lane(n,q,random),dz=rear-j*2.867+(random()-.5)*1.623;
    add(id,x,dz,(enemyStats[id][0]||2.2)*(.788+.293*random()))
   }
  }
  const count=options.sky??(kind==='storm'?6:9);
  for(let i=0;i<count;i++){
   const side=i%2?1:-1,z=-(2.7+i*3.48)+random()*2.32;
   const id=i%4===3?'spring':i%2===1?'kite':'parasol';
   const alt=id==='spring'?1.97:2.7+random()*2.145;
   add(id,side*(1.83+random()*3.43),z,2.246+random()*.83,alt,{fly:1})
  }
 }
 function pose(t,oz,params={}){
  ao.reset();secondary.reset();root.visible=true;
  const {sway=1,x=0,wake=0,rush=0,scatter=0,scale=1,art=()=>{},phase=0}=params;
  let count=0;
  for(const a of artists){
   const {id,h,seed,idx}=a,an=anchors[idx],s=t+phase;
   const q=sin(s*a.drift+a.phase),rw=cos(s*2.72+seed*27);
   const skid=id==='skater',m=a.motion;
   an.x=x+a.x*scale+(skid?.684:.325)*sway*q+(m.fly?.57*rw:0);
   an.z=oz+a.z+(.514+.62*seed)*sin(.844*s+a.phase*2.19)*sway+(.5-seed)*rush;
   an.y=0;an.toss=0;an.acting=null;an.turn=0;an.spin=0;an.roll=m.fly?.231*q:0;an.visible=true;an.jump=0;an.speed=1;
   if(a.air)an.y=a.alt+.661*sin(s*2.118+a.phase)+.163*rw;
   if(id==='spring')an.y=(.72+a.alt)*Math.max(0,sin(s*3.83+a.phase));
   if(wake&&a.z<7){
    const bump=bell((s+seed*3)*2+a.z,.8);an.y+=bump*h*wake
   }
   if(scatter)an.x+=scatter*Math.sign(a.x)*(.57+.56*seed);
   art(a,an,idx);
   if(!an.visible){a.root.visible=false;continue}a.root.visible=true;count++;
   an.at.copy(at(an.x,an.x<-6.42||an.x>6.42?.207:0,an.z));
   const yaw=angle(an.z)+an.spin-clamp(an.x*.032,-.24,.24)+sway*(skid?.189:.064)*cos(s*a.drift+a.phase);
   a.pose(s,an.at,an.y,a.rate*an.speed,an.roll,yaw,an.turn,an.jump,an.toss,an.acting);
   const floorY=an.at.y+.013,where=an.at.clone();where.y=floorY;
   const width=h*(.93+clamp(an.y,0,5)*.131);
   secondary.push(where,[width*1.42,1,width],null);
   if(an.y<1.4){
    const energy=1-.61*clamp(an.y/1.4);
    ao.push(where,[h*.97*energy,1,h*.84*energy],[0,yaw,0]);
    if(a.bones.LeftFoot&&an.y<.44){
     for(const bone of [a.bones.LeftFoot,a.bones.RightFoot]){
      const q=bone.getWorldPosition(v());q.y=floorY+.004;ao.push(q,[h*.41,1,h*.5],[0,yaw,0])
     }
    }
   }
  }
  ao.finish();secondary.finish();return count
 }
 return {root,artists,anchors,pose,add,get:i=>artists[i],point:(i=0,...args)=>artists[i].tip(...args)}
}
