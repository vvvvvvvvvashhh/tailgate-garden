import {decks} from './plan.js';
import {lerp,clamp,PI} from './world.js';
const points=[
 [[-.327,.23],[.296,.23],[0,.673]],
 [[-.337,.26],[.34,.26],[0,.42]],
 [[-.358,.15],[.341,.15],[0,.52]],
 [[-.411,.60],[.412,.60],[0,.387]],
 [[-.33,.403],[.33,.403],[0,.392]],
 [[-.311,.16],[.322,.16],[0,.706]]
];
const tips=['扫刷冲锋 · 打亮环打断','黏果双抛 · 拦住上方','快递加塞 · 车轮反击','浪头回旋 · 拦截两翼','花瓣齐射 · 左右交替','水塔蓄压 · 盯紧红圈'];
export function anchors(e,z){
 const w=e.pw,h=e.ph,q=e.step;
 return points[z].map(([x,y],i)=>{
  if(i!==2&&z===4){let a=q*1.16+i*PI;x=Math.cos(a)*.31;y=.398+Math.sin(a)*.191}
  if(i!==2&&z===3)x*=.89+.11*Math.cos(q*3);
  return [e.x+w*x,e.sy+h*(.48-y)]
 })
}
export function driveBoss(game,e,dt,coef){
 const z=game.zone,ang=e.step,n=e.hp/e.mas,b=n<.47,p=game.p.diff;
 e.pattern??=0;
 const s=(e.pattern%2===0?1:-1),accel=dt*coef;
 let lat=Math.sin(ang*(.71+.051*z))*1.93,distance=11.7+Math.sin(ang*.79)*.92;
 if(z===1)lat=Math.sin(ang*.52)*2.66;
 if(z===2)lat=Math.sin(ang*1.37)*2.42;
 if(z===3){lat=Math.sin(ang*.93)*2.7;distance=11.8+Math.sin(ang*1.75)*2.08;e.y=.66*(1+Math.cos(ang*1.71))}
 if(z===4){lat*=.77;e.y=.29*Math.abs(Math.sin(ang*2))}
 if(z===5){distance=12.3+2.16*Math.sin(ang*.91);lat=Math.sin(ang*.58)*2.1}
 e.action-=accel;game.bossAdds-=dt;
 if(e.chargeTime>0){
  e.chargeTime=Math.max(0,e.chargeTime-accel);
  const t=1-e.chargeTime/2.4;
  distance=13.1-5.7*Math.sin(t*Math.PI);lat=e.origin*(1-2*t);
  e.d=distance;e.lat=lat;
  if(t>.56&&!e.spent){
   e.spent=true;
   if(e.block>0)game.shootBack(e,800,.08,'spin');
   else{game.fx.word(e.x,e.sy,'打断！','#afffc5');e.stun=.68;game.p.score+=250}
  }
 }else{
  e.d=lerp(e.d,distance,clamp(1.8*accel));
  e.lat=lerp(e.lat,lat,clamp(4.6*accel))
 }
 if(e.action<.94&&!e.warn){
   e.warn=true;e.tag=.8;game.sound.fx('alarm');
   if(e.pattern===0||z===0||z===5)game.headline(tips[z],1.44)
 }
 if(e.action<=0){
  e.action=([5.6,4.85,4.26,4.7,4.18,4.1][z])*(b?.815:1)*[1.31,1,.88][p];
  e.warn=false;e.pattern++;
  const shoot=(x,d,kind)=>game.shootBack(e,x,d,kind);
  switch(z){
   case 0:
    e.origin=e.lat;e.block=3;e.chargeTime=2.4;e.spent=false;
    if(b)shoot(800-360*s,.5,'spin');break;
   case 1:
    shoot(800+260*s,.0,'lob');shoot(800-290*s,.91,'lob');break;
   case 2:
    shoot(800+420*s,.08,'skip');
    if(game.enemies.length<5)game.pending.push({id:'cart',lane:-s*2.4,depth:14,delay:.39});break;
   case 3:
    shoot(800+380*s,0,'wave');shoot(800-380*s,.68,'wave');break;
   case 4:
    for(let i=0;i<(b?3:2);i++)shoot(800+[404,-404,0][i]*s,i*.64,'spin');break;
   case 5:
    if(e.pattern%2===0){e.origin=e.lat;e.block=4;e.chargeTime=2.4;e.spent=false}
    shoot(418,.08,'wave');shoot(1182,.73,'wave');if(b)shoot(800,1.48,'lob')
  }
 }
 if(game.bossAdds<=0&&game.enemies.length<5){
  game.bossAdds=game.short?8:(z===2?8:6.4);
  game.pending.push({id:decks[z][Math.floor(game.r()*4)],lane:e.lat>0?-3:3,depth:17,delay:.1})
 }
}
export function behavior(game,e,k,dt){
 const {id,step,age}=e,cycle=step%3.8;
 let q=1;
 if(id==='bale')q=.83+clamp(step/7)*.89;
 if(id==='shield'||id==='pots'){
   if(cycle>=1.46&&cycle<2.12)e.tag=.18;
   q=cycle>2.12&&cycle<2.92?2.48:.79;
 }
 if(id==='stilts')q=.66+.81*Math.abs(Math.cos(step*3.5));
 if(id==='spring')q=.64+1.02*Math.max(0,Math.sin(step*4));
 if(id==='float')q=step>3?1.48:1;
 if(id==='parasol')q=e.d>10?.85:1.81;
 if(id==='ski'||id==='cart')q=1+Math.abs(game.world.slope(game.s))*1.1;
 if(id==='tape')q=cycle>2.2?1.51:.77;
 if(id==='skater')q=cycle>2.7?1.74:.9;
 if(id==='magic'&&e.used&&!e.cracked)e.lane=Math.cos(step*3.2)*2.64;
 if(id==='drum'&&e.action>=0&&e.action<1.2)e.tag=Math.sin(e.action*Math.PI*5)>0?.21:0;
 if(id==='fridge'&&e.used)q=1.38;
 if(id==='arrows'&&e.used)q=1.63;
 return q
}
export function fly(b,t){
 const p=b.kind,h=p==='lob'?263:p==='skip'?33:p==='wave'?82:166;
 const x=lerp(b.startX,b.toX,t),y=lerp(b.startY,b.toY,t);
 let arc=Math.sin(t*PI);
 b.x=x+(p==='spin'?84*Math.sin(5*t)*arc:p==='wave'?108*Math.sin(7*t)*arc:0);
 b.y=y-h*arc+(p==='skip'?72*Math.abs(Math.sin(t*PI*3)):p==='wave'?54*Math.sin(8*t)*arc:0);
 b.r=20+t*36
}
