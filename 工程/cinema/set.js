import {T,v,V,c,rand,PI,TAU,rad,sin,cos,abs,exp,clamp,mix,smooth,parent,mesh,orb,group,block,ring,mat,hot,bucket,wire,flat} from './kit.js';
import {halo} from '../world.js';
import {climate,glint,skies} from './weather.js';
import {avenue} from './pavement.js';
const homes=['cedarhouse','maplehouse','boardwalk','cedarhouse','boardwalk','maplehouse','maplehouse'];
const streets={
 lawn:homes,dawn:homes,storm:['boardwalk','cedarhouse','redtower','maplehouse','boardwalk','cedarhouse'],
 jam:['redbarn','orchard','maplehouse','mill','orchard','redbarn'],shop:['market','store','shop','billboard','cartstand','store'],
 coast:['pool','boardwalk','palmtree','waterslide','parasolstand','boardwalk','palmtree'],dusk:['tentreal','stall','tent','funwheel','tentreal','stall','tentreal']
};
const heights={tentreal:10.89,funwheel:22.4,tent:8.7,market:9,shop:8.4,pool:7,store:10,parasolstand:4.7,billboard:8,palmtree:12,waterslide:14,stall:5.1,cartstand:5,redtower:19,redbarn:9,mill:14.2,orchard:5.3};
const springTint=[0xffefd7,0xfffced,0xe1f1ff,0xfce6ef,0xffffff];
const profiles={lawn:.28,jam:1.9,shop:4,coast:3.65,dusk:5.54,storm:4.85,dawn:2.38};
export function roadShape(name){
 const off=profiles[name];
 const lane=z=>3.6*sin(.041*z+off)+1.14*sin(.068*z+3.8*off)+2.21*cos(.025*z-off);
 const angle=z=>Math.atan((lane(z+.35)-lane(z-.35))/.7);
 const at=(x,y,z)=>v(lane(z)+x,y,z);
 return {at,lane,angle}
}
export function street(area,cfg){
 const scene=new T.Scene(),root=group(scene),cam=new T.PerspectiveCamera(39,cfg.w/cfg.h,.047,350);
 const {at,lane,angle}=roadShape(area);
 const lighting=climate(scene,area,cfg);
 const {p}=lighting,night=!!p.night,eve=!!p.eve,festival=area==='dusk',beach=area==='coast',suburb=['lawn','dawn','storm'].includes(area);
 const range=cfg.range||[-152,196];
 const {floor,reflection,ref}=avenue(scene,lane,p,cfg,range);
 const [start,end]=range;
 const map=new Map(),treeRing=[],boxLights=[],arches=[];
 const position=(s,e)=>v(lane(e)+s*(e>0?23:26),0,e);
 const tint=new T.Color();
 function batch(id,geo,material,z,shadow=true){
  const sector=Math.floor(z/29),index=id+'-'+sector;
  if(!map.has(index)){map.set(index,bucket(root,geo,material,170,shadow))}
  return map.get(index)
 }
 const shadowMat=new T.MeshBasicMaterial({color:0x150d1c,map:halo,transparent:true,opacity:.73,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3});
 const plan=new T.PlaneGeometry(1,1).rotateX(-PI*.5);
 function ground(x,z,w,d,rotation=0,height=.211){
  batch('shadow',plan,shadowMat,z,false).push([lane(z)+x,height,z],[w,1,d],[0,rotation,0])
 }
 function place(id,x,z,h,rot=0,y=.186,tint=0xffffff,extra=[1,1,1],ao=true,shadows=true){
  const {g,material,size}=flat(id);const a=angle(z)+rot;
  const q=[h*extra[0],h*extra[1],h*extra[2]];
  batch(id,g,material,z,shadows).push([lane(z)+x,y,z],q,[0,a,0],tint);
  if(ao)ground(x,z,q[0]*size.x*1.47,q[2]*size.z*1.39,a);
  return [lane(z)+x,y,z]
 }
 const stem=mat(0x35312a,.48,.48),bulbs=bucket(root,new T.SphereGeometry(1,10,7),hot(0xffffff,night?5.5:2.25),1800,false);
 const stringMat=mat(0x2c2118,.72),cableMat=mat(0x232127,.74);
 const bannerMat=mat(0xffffff,.72,.03,{side:T.DoubleSide});
 const flagG=new T.BufferGeometry();
 flagG.setAttribute('position',new T.Float32BufferAttribute([-.174,0,0,.174,0,0,.032,-.431,.055,-.04,-.197,-.041],3));
 flagG.setIndex([0,1,3,3,1,2,3,2,0]);flagG.computeVertexNormals();
 const flags=bucket(root,flagG,bannerMat,1600);
 const palette=[0xff8f43,0xffd582,0x1fc4b1,0xff5b48,0xffed9c,0xff9840,0x87ddb9,0xffde5b];
 const litPalette=[0xffb959,0xffd183,0xff6940,0xffd166,0x63fffd,0xfcb191,0xffcc67,0xff994b];
 const glowMat=new T.MeshBasicMaterial({map:halo,color:0xffb34e,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.47});
 const wavemark=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 function lamp(x,z,side){
  if(cfg.takes?.includes('cover')&&side<0&&z>1&&z<19)return;
  const h=5.67;
  place('pipe',x,z,h,side<0?PI:0,.192,0xffffff,[.51,1,.55],false);
  ground(x,z,.97,1.84);
  if(!night&&!festival)return;
  const pt=at(x-side*.367,2.236,z+side*.367*sin(angle(z)));
  bulbs.push(pt,.092,null,c(0xffb349,1));
  const lantern=flat('pipe').material;
  lantern.emissive?.set(0xffbb54);lantern.emissiveMap=lantern.map;lantern.emissiveIntensity=2.82;
  glint(root,pt,0xff9734,4.3,.36);glint(root,pt,0xffd572,1.56,.82);
  batch('pool',wavemark,glowMat,z,false).push(at(x-side*.26,.213,z),[5.2,1.,8.83]);
  boxLights.push(pt)
 }
 function garland(z,i,y=9){
  const pts=[],len=24,phase=(i*2777)%9;
  for(let j=0;j<=len;j++){
   const a=j/len;
   const zz=z+3.3*(a-.5);
   const pos=at((a-.5)*22,y-1.52*sin(a*PI),zz);pts.push(pos);
   if(night||festival){
    bulbs.push(pos.clone().add(v(0,-.097,0)),.067+(j%4===0?.046:0),null,c(litPalette[j%8],1.27));
    if(j%3===1)glint(root,pos.clone().add(v(0,-.126,0)),litPalette[j%8],.654,.56);
   }
   if(!night)flags.push(pos,[1.42,1.26,1],[-.35-.66*sin(j+phase),sin(j*4.31)*.39,-.19*cos(a*PI)],palette[(j+abs(i))%8])
  }
  wire(root,stringMat,pts,.0135,32,5).castShadow=false
 }
 const farTowns=['cedarhouse','maplehouse','redbarn','boardwalk','store'];
 const random=rand(7316+area.length*91+Math.floor(profiles[area]*123));
 const lateral=streets[area],roadCount=Math.ceil(end/15.9);
 for(let i=Math.floor(start/15.9);i<=roadCount;i++){
  const n=abs(1000+i),a=i*15.9;
  for(const s of [-1,1]){
   const j=n+(s===-1?0:3),d=a+s*2.65,rot=-s*PI/2;
   let id=lateral[j%lateral.length];
   if(j%2===0&&['redtower','funwheel','waterslide','mill'].includes(id)&&(i%3===1||s===-1&&night))id=night?'boardwalk':beach?'parasolstand':festival?'tentreal':'redbarn';
   const ht=heights[id]||8.32+random()*2.28;
   const large=ht>12.5,rt=rot+(large?.43*s:0)+(random()-.5)*.225;
   const {size}=flat(id);
   const xpos=Math.max(15.4,11.03+ht*size.z*.51)+(large?2.5:0);
   place(id,s*xpos,d,ht,rt,.16,springTint[j%5]);
   if(large||j%4===2)place(farTowns[(j+2)%5],s*(29+random()*4),d+5,9.3+random()*5.2,rot+random(),.048,0xb9c7d2,[1.16,1,1],false,false);
   const tz=d+5.25;
   if(!large||j%3===1){
    const type=beach?'palmtree':area==='jam'?'orchard':['mapletree','birch','sycamore','mapletree','pine'][j%5];
    const ht=beach?8+random()*3:4.7+random()*2.71;
    place(type,s*(10.36+random()),tz,ht,random()*TAU,.15,[0xecf175,0xc9f9b0,0xe9f7b1,0xf9e490][j%4]);
    treeRing.push([type,s,tz,ht]);
   }
   const tree=(beach&&i%3?'palmtree':j%2?'pine':'mapletree');
   place(tree,s*(23.1+random()*5),d-5.81,8+random()*7.9,random()*6,.12,0xbde192,[1.35,1,1.27],false,false);
   if(j%3!==0)place('pine',s*(34+random()*7),d+random()*12,9.2+random()*6.1,random()*6,.08,0x80aa78,[2.36,1,2.14],false,false);
   if(suburb||area==='jam'){
    const type=j%4===1?'gardenwall':'picket';const span=flat(type).size;
    const yaw=span.x>span.z?rot:rot+PI*.5;
    const scale=3.23/Math.max(span.x,span.z),h=type==='gardenwall'?1.1:1.17;
    const st=span.x>span.z?[scale/h,1,1]:[1,1,scale/h];
    for(let k=0;k<4;k++)place(type,s*10.42,d-6.3+k*3.14,h,yaw,.14,0xf3eee5,st,false);
   }
   for(let k=-2;k<=1;k++){
    place((j+k)%3===0?'roses':'leafhedge',s*(9.72+random()*.34),d+k*3.42,1.07+random()*.49,rot+(random()-.5)*.43,.12,k===0?0xffe0ad:0xf8f5cd,[1.17,.9,1.08],false,false);
   }
   if(j%6===1||area==='shop'&&j%3!==0){
    place('beetle',s*8.62,d-3.3,1.91,(s<0?PI:0)+.03,.2,[0xfbeaca,0xffb404,0xfe896d,0x9ee9cf][j%4])
   }
   if(!(j%2)||night||festival)lamp(s*7.81,d-5.23,s);
   if(j%2)place('hydrant',s*7.14,d-3.77,.87,rot+.46,.208);
   if(j%3===1)place('bluebox',s*8.11,d+2.93,1.23,rot,.202);
   if((j+1)%4===3)place('pump',s*8.09,d-.72,.92,rot-.47,.19);
   if(beach||festival)place(beach?'parasolstand':'stall',s*11.04,d-4.2,beach?3.43:3.24,rot+.117,.215);
   if(area==='jam')place('cartstand',s*10.58,d-1.6,3.51,rot-.1,.17)
  }
  if(night||festival||area==='shop'&&n%2===1||area==='jam'&&n%3===0||beach&&n%2===0)garland(a-3.9,i,night?12.83:festival?12.2:10.92)
 }
 // A distant second line of silhouettes across the two ends of the set.
 for(const z of [start+4,end-4])for(let i=-6;i<=6;i++){
  const type=beach?'palmtree':i%2?'pine':'mapletree';
  place(type,i*10,z-random()*7,10+13*random(),random()*6,.08,0x81a884,[2.37,1,1.9],false,false)
 }
 // A little structure above the horizon in crane shots.
 for(const s of [-1,1])for(let i=0;i<7;i++){
  const h=12+28*random(),z=mix(start,end,i/7);
  const g=new T.IcosahedronGeometry(1,2);const hill=mesh(root,g,mat(s>0?0x42673d:0x355956,.94),s*(58+random()*37),-h*.48,z,false);hill.scale.set(46,h,39)
 }
 const lampSet=highwayObjects(root,area,at,angle,range,random,stem,cableMat);
 for(const b of map.values()){
  b.finish();const obj=b.object;obj.computeBoundingSphere();obj.frustumCulled=true;
 }
 bulbs.finish();flags.finish();
 const addArch=(z,height=11.5)=>{
  const o=flat('arch'),m=mesh(root,o.g,o.material,...at(0,0,z).toArray());m.scale.set(16.6/o.size.x,height,height*.63);m.rotation.y=angle(z);arches.push(m);return m
 };
 const plants=borderDetails(root,area,at,range,random);
 function update(cam,t,focus,flash,span){
  lighting.update(cam,t,focus,flash,span);
  if(night||festival){
   const x=cam.position.z;
   boxLights.sort((a,b)=>abs(a.z-x)-abs(b.z-x));
   for(let i=0;i<2;i++){const pt=boxLights[i];lighting.lamp(5+i,pt.clone().add(v((pt.x<lane(pt.z)?1:-1)*.38,-.38,0)),0xff9647,night?32:12,12)}
  }
 }
 return {scene,root,cam,floor,area,at,lane,angle,lighting,reflection,range,update,boxLights,addArch,ref}
}
function highwayObjects(root,area,at,angle,range,r,stem,cable){
 const poles=bucket(root,new T.CylinderGeometry(.087,.132,1,11),stem,90);
 const arm=bucket(root,new T.BoxGeometry(.18,.15,2.72),stem,90);
 const caps=bucket(root,new T.CylinderGeometry(.088,.087,.18,10),mat(0xb3c9bd,.37),320);
 const [a,b]=range;
 if(area==='lawn'||area==='jam'||area==='storm'||area==='dawn'){
  for(let side of [-1,1]){
   let last=null;
   for(let i=Math.floor(a/31.8);i<=Math.ceil(b/31.8);i++){
    const z=i*31.8+side*4.6,p=at(11.78*side,0,z),y=10.3+sin(i*.523);
    poles.push([p.x,y*.5,z],[1,y,1]);
    arm.push([p.x,y-.54,z],[1,1,1],[0,PI/2,0]);
    for(let j of [-1,0,1]){
     caps.push([p.x+1.17*j,y-.381,z],1);
     if(last){
      const path=[];for(let k=0;k<=8;k++){
       const t=k/8;path.push(v(mix(last.x,p.x,t)+1.17*j,mix(last.y,y,t)-.31-1.49*sin(t*PI),mix(last.z,z,t)))
      }
      const span=wire(root,cable,path,.017,19,4);span.castShadow=false;span.name='utility-wire'
     }
    }
    last={x:p.x,y,z}
   }
  }
 }
 poles.finish();arm.finish();caps.finish();
 for(const e of [poles,arm,caps])if(e.object.count)e.object.name='utility-wire'
}
function borderDetails(root,area,at,range,r){
 const tint=c(0xffffff);const [min,max]=range;
 const list=[];
 for(let sector=Math.floor(min/20);sector<Math.ceil(max/20);sector++){
  const pos=[],rgb=[],idx=[],norm=[];
  function leaf(x,y,z,size,a,w,col,bend){
   const base=pos.length/3,dx=cos(a),dz=sin(a);
   for(let [u,l,p,k] of [[-.65,0,0,.36],[.65,0,0,.36],[.5,.56,.24,.83],[-.5,.56,.24,.8],[0,1.,1,1.21]]){
    pos.push(x+dx*u*w+dz*p*bend,y+l*size,z+dz*u*w-dx*p*bend);
    rgb.push(col.r*k,col.g*k,col.b*k);norm.push(dz*.53,.847,-dx*.53)
   }
   idx.push(base,base+1,base+2,base,base+2,base+3,base+2,base+4,base+3)
  }
  for(let side of [-1,1]){
   for(let i=0;i<2200;i++){
    const z=sector*20+r()*20,pt=at(side*(8.62+r()**1.9*2.61),.153,z),h=.114+r()**3*.306;
    const hue=.174+r()*.083;
    for(let n=0;n<2;n++)leaf(pt.x,pt.y,pt.z,h,r()*TAU,.026+r()*.031,tint.setHSL(hue,.53,.088+r()*.18),h*(.21+r()*.64));
    if(i%19===0){
     const color=tint.set([0xff809c,0xffbf26,0xf7cf64,0xfff1dd,0xfa7f51][i%5]);
     for(let k=0;k<5;k++)leaf(pt.x,pt.y+h*.78,pt.z,.071,k*TAU/5,.078,color,.102)
    }
   }
   for(let j=0;j<160;j++){
    const z=sector*20+r()*20,pt=at(side*(6.24-3.4*r()**5),.008,z);
    leaf(pt.x,pt.y,pt.z,.013+r()*.014,r()*TAU,.017+r()*.086,tint.set([0xc47512,0xb74d26,0x915538,0x9a9d1c][j%4]),.038+r()*.156)
   }
  }
  const g=new T.BufferGeometry();g.setIndex(idx);
  for(const [k,a] of [['position',pos],['color',rgb],['normal',norm]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
  const m=mesh(root,g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0,false);m.receiveShadow=true;list.push(m)
 }
 return list
}
