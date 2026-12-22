import {T,v,V,c,group,mesh,mat,orb,wire,TAU,PI,sin,cos,clamp,mix,smooth,bell,pulse,fract} from './kit.js';
const add=(p,...a)=>p.clone().add(v(...a)),blend=(a,b,t)=>a.clone().lerp(b,t);

// Follow a scalp vertex after skinning. The flower is carried by the running actor, even when she ducks.
function latch(artist,x,y,z){
 const node=artist.skin,coords=node.geometry.attributes.bindFace;
 const anchor=v(x,y,z),buffer=v();let idx=0,min=Infinity;
 for(let i=0;i<coords.count;i++){
  const d=buffer.fromBufferAttribute(coords,i).distanceToSquared(anchor);
  if(d<min){min=d;idx=i}
 }
 return ()=>node.localToWorld(node.getVertexPosition(idx,v()))
}
function wildflower(root){
 const stem=mat(0x518925,.479),leaf=mat(0xb0dd27,.342),honey=mat(0xa64811,.47,.171,{emissive:0x431809,emissiveIntensity:.356});
 const petals=[0xffb912,0xffdc21,0xffce1b].map(col=>mat(col,.315,.024,{emissive:0xd77505,emissiveIntensity:.411}));
 const b=group(root);
 wire(b,stem,[[0,-.123,-.06],[-.014,.114,.033],[-.126,.277,.047],[-.089,.423,.108]],.0145,19,9);
 const head=group(b,-.089,.416,.103),florets=[],leaves=[];
 for(let i=0;i<11;i++){
  const a=i/11*TAU;
  const socket=group(head);socket.rotation.z=a;
  const p=orb(socket,petals[i%3],.117,0,.134,.006*sin(a*3),26);
  p.scale.set(.531,1.023,.249);p.rotation.x=-.25+.18*sin(a*4);
  florets.push(socket)
 }
 const cup=orb(head,honey,.094,0,0,.007,36);cup.scale.z=.611;
 const pollen=mat(0xffd445,.336);
 for(let i=1;i<=37;i++){
  const r=.012*Math.sqrt(i),a=i*2.3999;
  orb(head,pollen,.0074,cos(a)*r,sin(a)*r,.064-.026*(i/37),8)
 }
 for(let s of [-1,1]){
  const stalk=group(b,-.049,.156+s*.026,.056);
  const p=orb(stalk,leaf,.14,0,.098,0,25);p.scale.set(.381,1,.141);
  leaves.push({stalk,s})
 }
 return (base,t,x)=>{
  b.position.copy(base);b.visible=x>.001;
  const lift=smooth(.0,.791,x),bloom=smooth(.361,.987,x);
  b.scale.setScalar(lift);b.rotation.z=-.178+.228*sin(t*4.21)+.413*bell(x-.51,.16);
  head.rotation.set(-.081+.24*sin(t*4.3),.181*sin(t*5.6),t*.483);
  head.scale.setScalar(.217+.794*bloom+.203*bell(x-.842,.1));
  for(const [i,part]of florets.entries()){
   const angle=i*TAU/11;part.rotation.set((1.-bloom)*1.146+.149*sin(i*2.28+t*5),0,angle,'ZXY');
  }
  for(const {stalk,s}of leaves)stalk.rotation.set(.15*cos(t*6+s),0,s*(.36+.732*bloom+.136*cos(t*5+s)))
 }
}
export function afterRain({scene,at,fx,groups}){
 const artist=groups.friend.get(0);
 const hair=latch(artist,-.103,.888,.162);
 const eyes=latch(artist,.012,.699,.244);
 const root=group(scene);root.visible=false;
 const sprout=wildflower(root);
 const m=mat(0xffbe19,.089,.33,{emissive:0xffaa12,emissiveIntensity:1.33});
 const drop=orb(root,m,.071,0,0,0,36),p=drop.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i)/.071;
  const s=1.-.406*y-.224*y*y;
  p.setXYZ(i,p.getX(i)*s,p.getY(i)*(y>0?1.69:1.),p.getZ(i)*s)
 }
 drop.geometry.computeVertexNormals();
 const {lamp,e}=fx;
 function act(ctx,start){
  const {s,t,u,camera,weather,grade}=ctx;
  const time=14.37+s*.26,z=-7.142+s*1.671;
  const pause=bell(s-.91,.16),joy=smooth(1.434,2.227,s),shock=bell(s-1.274,.317);
  const contact=s-.891,open=smooth(.18,1.15,contact);
  start(ctx,time,{z,back:0,speed:1.036,extras:false,swarm:{sway:.164,rush:0,art(a,q){
   q.turn=.148-.298*joy;
   q.roll=.128*sin(s*3.61)+.119*pause;q.y=.072*joy;
   q.acting={joy,shock,jaw:-.29+.415*shock+.11*joy,anger:.12-.521*joy,blink:.927*bell(s-.943,.086)+.281*joy,x:-.18+.063*sin(s*4.18)+.34*joy,y:.389-.459*joy}
  }}});
  root.visible=true;
  const a=hair(),eye=eyes();
  const r=clamp(1.-s/.891);
  const dest=add(a,-.206*r+.047*sin(PI*r),r*(.866+r*.32),.151*r);
  drop.position.copy(dest);drop.scale.setScalar(1.27*smooth(.039,-.022,contact));
  drop.visible=contact<.039;
  sprout(a,s,open);
  if(s<.995)e.glimmer(dest,.187*(1.-smooth(.88,1.,s)),0xffd24d,.017);
  if(contact>0){
   const flare=pulse(s,.891,.961);
   e.burst(a,contact,{n:111,speed:2.361,life:1.121,seed:731,col:[0xffeb61,0xff8f25,0xffe9ae],lift:1.696,gravity:5.12,size:.667,gain:5.2,material:'spark'});
   e.ripple(a,.074+.52*smooth(.0,.482,contact),v(.15,.924,.28),0xffdd31,flare*2.65,.94);
   e.glimmer(a,.81*flare,0xffc734,.041)
  }
  const focus=blend(dest,eye,smooth(.543,1.231,s));
  const gaze=blend(dest,add(eye,-.021,.227,.004),.291+.709*smooth(.088,1.182,s));
  const pos=add(eye,-.437+.87*smooth(.0,1.,u),.209+.232*Math.cos(PI*u),2.481-.553*bell(s-1.391,.731)+.238*joy);
  camera(pos,gaze,38.33+1.18*joy,focus,.032,3.48-7.452*u,{hand:.12,span:5});
  lamp(add(eye,.173,.467,.864),0xffe8ad,2.015,2.736,3.21);
  lamp(add(a,-.269,.288,.476),0xff9907,.462+1.07*pause,1.563,3);
  weather.fireflies=.981;weather.petals=.65;
  grade.flash=1.417*smooth(.283,0,s)+.113*pause;
  grade.exposure*=1.038;grade.sat=1.077;grade.streak=.128
 }
 function ride(t){root.visible=true;drop.visible=false;sprout(hair(),t,1);return eyes()}
 return {root,act,ride}
}
