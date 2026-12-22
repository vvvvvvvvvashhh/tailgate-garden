import {T,copy,models,PI,TAU,rad,sin,cos,abs,exp,v,V,c,clamp,mix,smooth,rand,hash,bell,group,mat,hot,mesh,orb,ring,wire,cylinder,block,bucket,flat,peel,bake} from './kit.js';
import {perform} from './expression.js';
import {portrait} from './portrait.js';
import {turbine} from './turbine.js';
import rigs from './rigs.json';
import {plant} from '../cockpit.js';
import {fitBed} from '../bed.js';
import {character} from '../finish.js';
import {underneath,finishCar,lampshade,softMotion} from './practical.js';
import {glint} from './weather.js';
export const carHeights={teal:2.34,bossdeluxe:4.82,monsoon:7.862,solstice:7.6,checkout:4.557,marzipan:5.68,breaker:5.887};
const faceCenter={
 monsoon:[[-.076,.487,.462],[.081,.104,.081]],
 marzipan:[[.015,.52,.338],[.125,.147,.127]],
 bossdeluxe:[[-.005,.682,.247],[.203,.196,.173]],
 checkout:[[0,.711,.047],[.196,.204,.219]],
 solstice:[[-.021,.384,.105],[.085,.103,.094]],
 breaker:[[-.024,.615,.024],[.117,.128,.133]]
};
function figure(id){
 const source=flat(id),data=rigs[id],key=new Uint8Array(data.count),labels=['body'];
 if(data.count!==source.g.index.count/3)throw Error('rig mismatch: '+id);
 for(const [k,t] of Object.entries(data.mask)){
  const n=labels.push(k)-1;for(let j=0;j<t.length;j+=2)key.fill(n,t[j],t[j+1])
 }
 const geo=peel(source.g,(x,y,z,i)=>{
  if(id==='teal'&&y>.69&&y<.941&&z<-.215&&z>-.6&&abs(x)<.333)return 'glass';
  return labels[key[i]]
 });
 return {geo,data,source}
}
const iron=mat(0x252431,.64,.51),rubber=mat(0x171520,.72,.026),steel=mat(0x85899b,.36,.84),brass=mat(0xffc066,.3,.77),bronze=mat(0xce7f36,.364,.63);
function trued(g,[x,y,z,r,w],id){
 const p=g.attributes.position;
 for(let j=0;j<p.count;j++){
  const dy=p.getY(j)-y,dz=p.getZ(j)-z,d=Math.hypot(dy,dz);
  if(d<=.42*r)continue;
  const f=smooth(.7,1,d/r),k=smooth(-.57,-.956,dy/d);
  const lift=(r-y)/r;
  const scale=1+f*clamp((r-d)/d,-.12,.15)*.27+.84*lift*k*smooth(.53,.825,d/r);
  p.setY(j,y+dy*scale);p.setZ(j,z+dz*scale)
 }
 g.computeBoundingSphere()
}
export function vehicle(set,id){
 const {scene,at,angle,area,lighting}=set;
 const night=!!lighting.p.night,me=id==='teal',mower=id==='bossdeluxe',boss=id==='monsoon',h=carHeights[id];
 const root=group(scene),spin=group(root,0,h*.312,0),ride=group(spin,0,-h*.312,0),body=group(ride),base=group(root);
 root.name=id;body.scale.setScalar(h);base.scale.setScalar(h);body.rotation.y=base.rotation.y=me?PI:0;
 const {geo,data,source}=figure(id);
 const coat=finishCar(source.material,night),tread=me?finishCar(source.material,night):coat;
 if(me){
  const finish=tread.onBeforeCompile.bind(tread);
  tread.customProgramCacheKey=()=>night?'wet-truck-tire':'truck-tire';
  tread.onBeforeCompile=shader=>{
   finish(shader);shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float radial=length(paintV.yz);
    if(radial>.109){
     float h=abs(paintV.x);
     float phase=atan(paintV.y,paintV.z)*12.0958+h*23.;
     float groove=1.-smoothstep(.064,.132,abs(fract(phase)-.5));
     float circum=1.-smoothstep(.042,.12,abs(fract(h*40.+.03)-.5));
     float grain=paintHash(floor(paintV*1455.))-.5;
     float band=smoothstep(.183,.193,radial);
     float worn=smoothstep(.196,.205,radial);
     float rib=smoothstep(.156,.164,radial)*(1.-band);
     outgoingLight+=vec3(.032,.044,.058)*(.34+grain*.177+.09*cos(radial*3783.))*rib;
     outgoingLight+=vec3(.019,.021,.023)*band*(.62+grain*.32);
     outgoingLight*=1.+grain*.19*paintDetail-.686*band*max(groove,circum*worn);
    }
    #include <opaque_fragment>`)
  }
 }
 const hull=mesh(body,geo.body,me?coat:finishCar(source.material,night));
 const theatre=me?null:perform(id,hull);
 const face=faceCenter[id]?softMotion(geo.body,...faceCenter[id],(x,y,z)=>id==='monsoon'?smooth(.416,.471,y):1):null;
 const cast=group(scene);const patch=underneath(cast,[0,.013,0],h*source.size.x*1.38,h*source.size.z*1.31,.89);
 const contact=underneath(cast,[0,.0075,0],h*source.size.x*.98,h*source.size.z*1.02,.89);
 const wheels=[];
 let axles=data.axles.map(q=>q.slice());
 if(mower){geo.axle3=geo.axle0.clone().scale(-1,1,1);const a=geo.axle3.index.array;for(let i=0;i<a.length;i+=3){let x=a[i];a[i]=a[i+1];a[i+1]=x}
  const q=axles[0].slice();q[0]*=-1;axles.push(q)}
 const staticG=group(body);
 for(let i=0;i<axles.length;i++){
  const axle=axles[i];const [x,y,z,r,w]=axle;
  const q=group(base,x,y,z);
  const center=group(q);const g=geo['axle'+i];
  if(!mower)trued(g,axle,id);
  g.translate(-x,-y,-z);
  if(mower){const a=[.482,.534,.609,.482][i];g.rotateY(Math.acos(a)*(i===3?-1:1));g.scale(.936,.962,.962)}
  mesh(center,g,tread);
  if(!mower){
   const width=me?w*.325:w*.865;
   const inner=cylinder(center,rubber,[-width,0,0],[width,0,0],r*.945,r*.945,48);
   const close=cylinder(staticG,rubber,[x*.692,y,z],[x*.965,y,z],r*.76,r*.76,26);
   cylinder(staticG,steel,[x*.1,y,z],[x,y,z],r*.24);
   if(me){
    const s=Math.sign(x);
    const pad=group(center);
    for(let k=0;k<6;k++){
     const a=k*TAU/6;
     cylinder(pad,steel,[s*(w-.005),.051*cos(a),.051*sin(a)],[s*(w+.0039),.051*cos(a),.051*sin(a)],.006,.005,6)
    }
    const chrome=mat(0xc2cfdb,.172,.846);
    const turquoise=mat(0x117073,.317,.47);
    const sidewall=mat(0x252b31,.656,.274);
    ring(pad,steel,.061,.0024,[s*(w-.002),0,0],[1,0,0]);
    ring(pad,chrome,.0315,.00241,[s*.075,0,0],[1,0,0]);
    cylinder(pad,chrome,[s*.079,0,0],[s*.088,0,0],.024,.022,49);
    cylinder(pad,turquoise,[s*.088,0,0],[s*.09,0,0],.0195,.0181,51);
    for(let i=0;i<5;i++){
     const a=i*TAU/5;const p=orb(pad,brass,.005,s*.091,.0071*cos(a),.0071*sin(a),10);
     p.scale.set(.45,1.24,.69);p.rotation.x=a;
    }
    orb(pad,chrome,.0044,s*.091,0,0,11);
    ring(pad,chrome,.107,.0056,[s*.056,0,0],[1,0,0]);
    ring(pad,turquoise,.105,.00248,[s*.061,0,0],[1,0,0]);
    ring(pad,chrome,.098,.0023,[s*.048,0,0],[1,0,0]);
    for(const [d,x,r] of [[.159,.0704,.00155],[.165,.0699,.00087],[.179,.0674,.00124],[.182,.0667,.00145]]){
     ring(pad,sidewall,d,r,[s*x,0,0],[1,0,0],132)
    }
    for(let k=0;k<53;k++){
     const a=k*TAU/53,d=.189;
     const cut=block(pad,sidewall,[.0021,.0103,.0036],[s*.0636,d*cos(a),d*sin(a)],.00062);
     cut.rotation.set(a,.26*s,.245*s,'XYZ');
    }
    bake(pad)
   }
  }else{
   const lid=group(center),sign=Math.sign(x);
   cylinder(lid,iron,[-.109,0,0],[.109,0,0],r*.541,r*.541,42);
   cylinder(lid,steel,[sign*.102,0,0],[sign*.115,0,0],r*.41,r*.427,38);
   ring(lid,bronze,r*.514,.009,[.11*sign,0,0],[1,0,0]);
   ring(lid,brass,r*.367,.0047,[.116*sign,0,0],[1,0,0]);
   cylinder(lid,bronze,[sign*.114,0,0],[sign*.143,0,0],.047,.037,8);
   cylinder(lid,steel,[sign*.14,0,0],[sign*.15,0,0],.029,.0271,8);
   for(let j=0;j<9;j++){
    const t=j/9*TAU,a=cos(t)*.064,b=sin(t)*.064;
    cylinder(lid,iron,[sign*.113,a,b],[sign*.123,a,b],.009,.0081,6)
   }
   bake(lid);
   cylinder(staticG,steel,[0,.225,z],[x,.188,z],.041,.038,16);
  }
  const dark=underneath(cast,[x*h,.018,z*h],w*h*(me?6.86:4.8),h*r*2.78,.93);
  const stamp=underneath(cast,[x*h,.021,z*h],w*h*(me?4.81:3.5),h*r*1.337,.98);
  wheels.push({q,center,x,y,z,r,w,g,dark,stamp})
 }
 bake(staticG);
 const heads=[],taillights=[];
 if(me){
  for(let i of [-1,1]){
   heads.push(lampshade(body,[i*.361+.004,.477,-1.094],.056,0xffe4af,4,night?1.94:0,[0,0,-1]));
   taillights.push(lampshade(body,[i*.366+.003,.394,1.105],.0261,0xff290c,5.7))
  }
 }
 if(boss){
  for(const pt of [[-.184,.259,.594],[.116,.26,.602]])heads.push(lampshade(body,pt,.0238,0xffc477,7.8,.882,[0,-.083,1]));
  for(const pt of [[-.17,.54,.34],[.105,.54,.34]])taillights.push(lampshade(body,pt,.01,0xff2718,3.5))
 }
 if(mower){
  for(const pt of [[-.165,.917,.101],[.142,.918,.099]]){
   const beacon=lampshade(body,pt,.044,0xff840f,7.4);
   taillights.push(beacon)
  }
 }
 const local=(...p)=>body.localToWorld(v(...p));
 const point=(...p)=>ride.localToWorld(v(...p));
 const wheel=(i=0)=>wheels[i].q.getWorldPosition(v());
 const truck=me?pickup({body,ride,h,night,geo,set}):null;
 const rig={...truck};
 if(boss)Object.assign(rig,reservoir({body,root,geo,coat,local,set,night,h}));
 if(id==='solstice'){
  const center=group(body,-.011,.564,-.121);
  mesh(center,geo.flower,coat,.011,-.564,.121);
  cylinder(body,steel,[-.012,.575,-.145],[-.012,.24,-.133],.069);
  const throat=lampshade(center,[0,0,.19],.071,0xff8e25,4.7);
  const sunRing=ring(center,brass,.118,.009,[0,0,.192]);
  const lights=bucket(center,new T.SphereGeometry(.006,10,8),hot(0xffd068,4.3),36,false);
  for(let i=0;i<36;i++){const a=i/36*TAU;lights.push([cos(a)*.118,sin(a)*.118,.201],1)}
  lights.finish();
  rig.move=(t,s)=>{
   const active=s.charge||0;
   center.rotation.z=-t*(s.rpm||.578)-.4*active;
   throat.adjust(.1+active*1.29);sunRing.material.emissive?.set(0xff9911);
   sunRing.material.emissiveIntensity=active*1.52
  };
  rig.muzzle=(i=0)=>i?local(i*.291,.31,.358):center.localToWorld(v(0,0,.21))
 }
 if(id==='checkout'){
  mesh(body,geo.rocket0,coat);mesh(body,geo.rocket1,coat);
  rig.muzzle=i=>local(i*.346,.43,-.385);
 }
 if(id==='marzipan')rig.muzzle=i=>local(i*.345,.848,-.133);
 if(id==='breaker'){
  const left=group(body,-.353,.521,-.038),right=group(body,.364,.521,-.038);
  mesh(left,geo.port,coat,.353,-.521,.038);mesh(right,geo.star,coat,-.364,-.521,.038);
  const prop=group(body,.004,.191,.633);
  const motor=group(body,.004,.191,.59);
  cylinder(motor,mat(0x205659,.416,.51),[0,0,-.088],[0,0,.032],.141,.087,46);
  ring(motor,bronze,.088,.007,[0,0,.032]);
  cylinder(motor,bronze,[0,0,.031],[0,0,.048],.062,.052,46);
  const rotor=geo.prop.translate(-.004,-.191,-.633);mesh(prop,rotor,coat);mesh(prop,rotor,coat).rotation.z=PI;
  ring(prop,brass,.038,.004,[0,0,.028]);orb(prop,brass,.027,0,0,.041);
  bake(motor);
  rig.move=(t,s)=>{
   left.rotation.z=.251+(s.wings||0)*.511+.149*cos(7*t);
   right.rotation.z=-left.rotation.z;prop.rotation.z=21.313*t
  };rig.muzzle=()=>prop.localToWorld(v(0,0,.053))
 }
 function pose(t,s={}){
  const {x=0,z=0,y=0,turn=0,tilt=0,lean=0,hit=0,travel=z,heave=0,drive=1,jolt=0}=s;
  const bounce=drive*(.0045*sin(1.07*travel+.5)+.0018*cos(1.37*travel)+.0016*cos(3.6*travel)+.0012*sin(22.3*t));
  root.position.copy(at(x,y,z));root.rotation.set((s.airTilt||0),angle(z)+turn,(s.airRoll||0),'YXZ');
  const bank=lean+drive*(.013*sin(.456*travel)+.008*sin(.836*travel))+.016*hit;
  spin.rotation.set(tilt+drive*(.009*sin(.82*travel)+.004*sin(1.234*travel+.84))-.031*hit-.008*jolt,0,bank,'YXZ');
  spin.position.y=h*(.312+bounce+.004+heave)+jolt*.034;
  cast.position.copy(root.position);cast.position.y=0;cast.rotation.y=root.rotation.y+(me?PI:0);
  const af=exp(-Math.max(0,y)*1.4);patch.material.opacity=.53+.43*af;contact.material.opacity=.868*af;
  for(const a of wheels){
   a.center.rotation.x=(me?-1:1)*travel/(h*a.r)*(mower?1.19:1);
   a.q.position.y=a.r*(mower?.975:me?.977:.993)+.0017*sin(travel*4+a.x*23);
   a.q.rotation.y=(me?a.z<0:a.z>0)?(s.steer||-turn*.36):0;
   a.dark.material.opacity=.92*af;a.stamp.material.opacity=af
  }
  if(theatre)theatre(t,id.length,clamp((s.hit||0)*1.6+(s.open||0)),s.acting);
  if(face)face(.043*sin(t*4.31)-.144*hit,(s.look||0)+.18*sin(t*2.38),.069*cos(3.4*t),.004*drive*cos(travel*1.02),-.013*hit);
  for(const l of heads)l.adjust(boss?.816+.22*sin(t*9.27)+.061*cos(t*41.7):night?.921:.205);
  for(let i=0;i<taillights.length;i++)taillights[i].adjust(me?.46+(s.brake||0)*1.26:.38+1.05*(.5+.5*sin(t*17.3+i*PI)));
  rig.move?.(t,s,{bounce,bank,travel});
  root.updateMatrixWorld(true)
 }
 function show(visible){root.visible=cast.visible=visible}
 return {...rig,id,body,root,ride,spin,wheels,heads,h,hull,point,local,pose,show,wheel,coat}
}

function pickup({body,ride,h,night,geo,set}){
 if(geo.glass){
  const glass=mat(0x627f94,.127,.23,{transparent:true,opacity:.143,side:T.DoubleSide,depthWrite:false});
  const rubberBead=finishCar(flat('teal').material,night);
  const shape=`
    vec2 uvw=vec2(abs(wp.x-.003)+.19*(wp.y-.815),abs(wp.y-.82));
    vec2 dd=uvw-vec2(.248,.064);
    float sd=length(max(dd,vec2(0)))+min(max(dd.x,dd.y),0.)-.024;
  `;
  for(const [i,m] of [rubberBead,glass].entries()){
   const before=m.onBeforeCompile.bind(m);
   m.customProgramCacheKey=()=>i===0?'window molding':'windshield';
   m.onBeforeCompile=shader=>{
    before(shader);
    shader.vertexShader='varying vec3 wp;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wp=position;');
    shader.fragmentShader='varying vec3 wp;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     ${shape}
     ${i===0?'if(sd<.0) discard;diffuseColor.rgb*=mix(.38,1.,smoothstep(.006,.009,sd));':'if(sd>=.0) discard;'}
    `)
   }
  }
  mesh(body,geo.glass,rubberBead,0,0,0,false);mesh(body,geo.glass,glass,0,0,0,false)
 }
 const interior=group(ride),seat=mat(0x622e21,.62),piping=mat(0xb17249,.54);
 block(interior,seat,[1.46,.52,.152],[0,h*.686,-.222],.053);
 block(interior,seat,[1.43,.145,.802],[0,h*.537,.14],.051);
 for(let i=-6;i<=6;i++)block(interior,piping,[.009,.341,.014],[i*.104,h*.683,-.142],.004);
 block(interior,iron,[1.48,.249,.079],[0,h*.617,.922],.027);
 bake(interior);
 const pilot=flat('pilot'),driver=group(ride,-.321,h*.581,h*.096);driver.scale.setScalar(h*.376);
 const face=pilot.g.clone(),her=pilot.material.clone();character(her,false);const eyes=portrait(face,her);
 mesh(driver,face,her);
 const look=softMotion(face,[.041,.624,.007],[.655,.86,.619],(x,y,z)=>smooth(.41,.537,y));
 const cargo=group(ride,0,.468*h,-.204*h);
 const {props,shell}=fitBed(cargo);shell.visible=false;
 cargo.scale.set(.681,.99,.804);
 const sockets=[[-.542,.536*h,-1.818],[0,.511*h,-1.47],[.542,.536*h,-1.818]];
 const plants=['bell','bow','ice'].map((id,i)=>{
  const p=plant(id,i);p.group.rotation.y=PI;p.group.scale.setScalar([1.152,1.486,1.174][i]);p.group.position.set(...sockets[i]);ride.add(p.group);return p
 });
 for(let i of [0,1,2]){
  const [x,y,z]=sockets[i];
  const bottom=h*.468+.007;
  const stand=cylinder(ride,mat(0x794127,.69),[x,bottom,z],[x,y,z],i===1?.268:.204,i===1?.278:.221,45);
  ring(ride,brass,i===1?.28:.215,.015,[x,y-.016,z],[0,1,0]);
  underneath(ride,[x,y+.003,z],.768,.73);
 }
 function move(t,s,{bounce,bank,travel}){
  driver.rotation.set(.017*cos(t*4.4)+.027*sin(travel),.014*sin(t*2.73),-bank*.65+.013*cos(7.19*t));
  const turn=s.glance||0;eyes(s.gaze,s.blink,s.wink);
  look((s.nod||0)-.024+.046*sin(t*2.52)+.032*cos(travel*.73),turn+.083*sin(2.2*t),(s.cock||0)+bank*1.18+.039*cos(4.7*t),.004*sin(12*t));
  for(const p of props){p.g.rotation.z=bank*-.55;p.g.position.y=.017+.005*Math.abs(sin(travel*1.7+p.z*11))}
  for(let i=0;i<plants.length;i++){
   const kick=i===1?(s.kick||0):i===2?(s.ice||0):0;
   plants[i].deform(t,travel,s.aim||0,s.pitch||0,kick,bank*1.75,bounce*2.51,i===1?(s.charge||0):i===0?(s.dew??.73):(s.freeze||0),s.hand||0)
  }
 }
 const pot=(i=1,x=0,y=.471,z=.052)=>plants[i].group.localToWorld(v(x,y,z));
 return {plants,pot,driver,cargo,move}
}

function reservoir({body,root,geo,coat,local,set,night,h}){
 const shafts=[],heads=[],axis=[],ends=[];
 for(let i=0;i<2;i++){
  const s=i?1:-1,dir=v(s*.312,i?.259:.275,.929).normalize();
  const tip=i?v(.369,.686,.49):v(-.365,.706,.516);
  const toe=tip.clone().addScaledVector(dir,-.475);
  const part=group(body,...toe.toArray()),tube=group(part);
  mesh(tube,geo['jet'+i],coat,...toe.clone().negate().toArray());
  orb(body,iron,.081,...toe.toArray(),32);
  const gun=group(tube,...tip.clone().sub(toe).toArray());
  gun.quaternion.setFromUnitVectors(v(0,0,1),dir);
  ring(gun,brass,.06,.004,[0,0,-.005]);
  ring(gun,bronze,.056,.006,[0,0,-.086]);
  const led=hot(0x00edff,2.9);
  ring(gun,led,.059,.0029,[0,0,-.063]);
  ring(gun,led,.054,.0019,[0,0,-.077]);
  const spool=group(gun);
  for(let k=0;k<12;k++){
   const a=k*TAU/12;
   block(spool,steel,[.007,.012,.016],[cos(a)*.058,sin(a)*.058,-.024],.0018).rotation.z=a
  }bake(spool);
  const interior=turbine(gun,i);
  const dot=glint(gun,v(0,0,.033),0x24ccff,.364,.84);
  shafts.push({part,tube,gun,dir,tip,toe,led,spool,interior,dot});axis.push(dir);ends.push(tip)
 }
 const core=group(body,-.032,.667,.028),petals=geo.bloom;
 petals.translate(.032,-.667,-.028);
 const tulip=mesh(core,petals,coat);
 const broken=group(core),shreds=[];
 const bits=peel(petals,(x,y,z,i)=>{
  const a=Math.atan2(z-.023,x)+PI+.11*sin(y*18+z*51);
  return (y<.138+.017*cos(5*a)?'leaf':'red')+(Math.floor((a+TAU)*1.39)%9)
 });
 const fracture=coat.clone();fracture.side=T.DoubleSide;
 for(const [key,g] of Object.entries(bits)){
  const b=g.boundingBox.getCenter(v());g.translate(-b.x,-b.y,-b.z);
  const frag=mesh(broken,g,fracture,...b.toArray());
  const i=shreds.length,a=Math.atan2(b.z-.023,b.x),high=key.startsWith('red');
  shreds.push({frag,b,a,i,high});
 }
 broken.visible=false;
 const pos=petals.attributes.position,src=pos.array.slice(),edges=[];
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  const f=smooth(.034,.335,y),a=Math.atan2(x,z-.025);
  if(f>0)edges.push([3*i,x,y,z,f,a,sin(a),cos(a)])
 }
 pos.setUsage(T.DynamicDrawUsage);
 const heart=lampshade(core,[0,.188,.048],.066,0xff702a,7.54);
 const calyx=ring(core,brass,.079,.008,[0,.027,0],[0,1,0]);
 const pool=glint(body,v(-.023,.86,.242),0xff3124,.642,.16);
 const move=(t,s)=>{
  const active=s.charge||0,open=s.open||0,fire=s.fire||[0,0],aim=s.aim||0;
  shafts.forEach(({part,tube,dir,spool,led,interior,dot},i)=>{
   const recoil=fire[i]||0,b=s.power?.[i]??active;
   tube.position.copy(dir).multiplyScalar(-.088*recoil);
   part.rotation.set(aim*.435+.018*sin(2*t+i)-recoil*.133,(i?-1:1)*aim*.385+.012*cos(3*t+i),0,'YXZ');
   spool.rotation.z=t*(i?1:-1)+b*PI*1.42;led.color.copy(c(0x00d4ff,.33+3.2*b+2*recoil));
   interior(t,b,recoil);dot.material.opacity=.011+.24*b+recoil*.78
  });
  core.rotation.set(.014*sin(t*1.7)+open*.077,.045*sin(t*1.73),.017*cos(t*3.1));
  const strength=open*1.+.025*active+.009*sin(t*4.17);
  for(const [i,x,y,z,f,a,sn,cs] of edges){
   const r=f*strength*(.171+.021*sin(a*4.));
   pos.array[i]=x+sn*r;pos.array[i+1]=y-r*.781;pos.array[i+2]=z+cs*r
  }pos.needsUpdate=true;
  const age=s.broken||0;
  tulip.visible=age<=.0;broken.visible=age>0;
  if(age>0)for(const {frag,b,a,i,high} of shreds){
   const t=age*(.83+.393*hash(i*8+1));
   const r=(.57+.51*hash(i*7+2))*(1.-exp(-t*1.31));
   frag.position.copy(b).add(v(r*cos(a),(high?.935: .536)*t+.419*r-.536*t*t,r*sin(a)-age*.515));
   frag.rotation.set(t*(4.734+sin(i*5)),t*cos(i)*7,t*4.454*sin(i*6.521));
   frag.scale.setScalar(1-.654*smooth(.0,.965,t))
  }
  pool.material.opacity=.089+active*.188+open*.786;
  heart.adjust(.049+open*1.77);
 };
 const muzzle=(i=0,step=0)=>shafts[i].gun.localToWorld(v(0,0,step/h));
 const bud=(y=.169)=>core.localToWorld(v(0,y,.044));
 return {move,shafts,core,muzzle,bud}
}
