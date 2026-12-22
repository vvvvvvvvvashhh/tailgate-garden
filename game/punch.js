import {districts} from './catalog.js';
import {findMob} from './plan.js';
// All HUD coordinates share the game's 1600x900 aiming plane.
const ink='#311d24',ivory='#fff9d9',lemon='#ffdc39',aqua='#66ffdb',red='#ff5125',pi=Math.PI,tau=2*pi;
const lim=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const spring=t=>1-Math.exp(-t*18)*Math.cos(t*24);
function poly(g,p,c,b,w=3){
 g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();
 if(b){g.lineWidth=w;g.strokeStyle=b;g.stroke()}
 if(c){g.fillStyle=c;g.fill()}
}
function ray(g,x,y,sz,color,edge,points=4,angle=0,ratio=.32){
 const p=[];for(let i=0;i<points*2;i++){
  const r=i%2?sz*ratio:sz,a=angle+pi*i/points;p.push(x+Math.sin(a)*r,y+Math.cos(a)*r)
 }
 poly(g,p,color,edge,3)
}
function text(g,s,x,y,h,c,b=ink,line=6,shift=2){
 g.save();g.translate(x,y);g.transform(1,0,-.135,1,0,0);g.font='1000 '+h+'px "Arial Black","Microsoft YaHei",sans-serif';
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=line;g.strokeStyle=b;
 if(line){if(shift)g.strokeText(s,1,shift);g.strokeText(s,0,0)}
 g.fillStyle=c;g.fillText(s,0,0);g.restore()
}
function ramp(g,top,bottom,h){
 const grd=g.createLinearGradient(0,-h*.46,0,h*.43);
 grd.addColorStop(0,top);grd.addColorStop(.43,top);grd.addColorStop(.45,bottom);grd.addColorStop(1,bottom);return grd
}
function dots(g,x,y,n,m,step,clr){
 g.fillStyle=clr;g.beginPath();
 for(let i=0;i<n;i++)for(let k=0;k<m;k++){
  const a=x+i*step+(k%2)*.5*step,b=y+k*step,r=(.8+1.5*i/n);
  g.moveTo(a+r,b);g.arc(a,b,r,0,tau)
 }g.fill()
}
function spark(g,x,y,r,c){
 g.save();g.globalCompositeOperation='lighter';
 const col=g.createRadialGradient(x,y,0,x,y,r);col.addColorStop(0,'#fffadd');col.addColorStop(.22,c+'9b');col.addColorStop(1,c+'00');
 g.fillStyle=col;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
}
function banner(g,x,y,str,h,c,scale=1,angle=-.04){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
 const w=h*.53*str.length+31;
 poly(g,[-w-22,-h*.41,-w+24,-h*.41,-w+8,h*.61,-w-36,h*.68,-w-19,h*.14],red,ink,6);
 poly(g,[w+35,-h*.55,w-8,-h*.43,w-23,h*.64,w+21,h*.5,w+9,0],red,ink,6);
 poly(g,[-w,-h*.76,w+10,-h*.72,w-4,h*.78,-w-12,h*.8],ink,ink,7);
 poly(g,[-w,-h*.76,w+9,-h*.72,w-4,h*.61,-w-11,h*.68],c,null);
 dots(g,-w+5,-h*.5,6,4,7,'#81282237');dots(g,w-46,-h*.5,6,4,7,'#81282237');
 text(g,str,0,-h*.028,h,ivory,ink,h*.163,h*.076);
 ray(g,w-3,-h*.67,14,ivory,ink);ray(g,-w-7,h*.55,9,ivory,ink);
 g.restore()
}
function combo(g,a){
 const n=a.p.combo;if(n<2||a.charge<=0)return;
 const age=2.8-a.charge;
 const big=n>=5,hot=n>=10;
 const s=(n>=5?1:.85)*(1+Math.sin(19*age)*.17*Math.exp(-age*6))*lim(a.charge*5);
 const col=hot?'#ff6429':big?'#ffbc25':'#32cdaa';
 g.save();g.translate(151,185);g.rotate(-.096);g.scale(s,s);
 if(big){
  g.save();g.scale(1.48,.71);ray(g,0,0,84,col,ink,12,.83,.58);g.restore()
 }
 poly(g,[-99,-15,111,-19,91,30,-108,32],ink,ink,5);
 poly(g,[-111,24,96,20,92,37,-108,39],ink);
 dots(g,-93,-12,8,4,7,'#ffc65d4a');
 poly(g,[-89,24,-89+180*(a.charge/2.8),23,-93+180*(a.charge/2.8),31,-93,32],a.charge<.65?red:col);
 text(g,'连击',-54,4,24,ivory,ink,4,0);text(g,'×',-5,-3,35,col,ink,6,3);
 text(g,String(n),44,-12,n>99?49:69,ramp(g,'#fffbd0',hot?'#ff9743':lemon,66),ink,10,5);
 ray(g,101,-40,10+2*Math.sin(a.t*13),ivory,ink);
 if(big){ray(g,-86,-22,12,lemon,ink,5,a.t*2,.5);ray(g,105,17,7,ivory,ink)}
 g.restore()
}
function bossMeter(g,e,t){
 g.save();g.translate(800,57);g.transform(1,0,-.13,1,0,0);
 poly(g,[-229,-13,229,-13,220,14,-238,14],ink,ink,6);
 const k=lim(e.hp/e.mas);const w=442*k;
 poly(g,[-222,-8,-222+w,-8,-228+w,9,-228,9],ramp(g,'#ff8543','#ed3824',19));
 for(let i=1;i<8;i++)poly(g,[-222+i*55,-10,-218+i*55,-10,-224+i*55,10,-228+i*55,10],ink);
 for(let side of [-1,1]){
  const on=e.segments[side<0?0:1]>0;
  ray(g,side*242,-1,19,on?lemon:'#8d756e',ink,6,.2,.7);
  if(on)ray(g,side*242,-1,9,ivory,null,4,t*.8)
 }
 text(g,findMob(e.id).name,0,-29,25,ivory,ink,6);g.restore()
}
function streaks(g,time,color,amt,calm){
 const t=lim(time/.58);if(t>=1)return;
 g.save();g.translate(800,455);g.scale(1.78,1);
 g.globalAlpha=amt*(calm?.25:.75)*Math.pow(1-t,1.3);
 for(let i=0;i<59;i++){
  g.rotate(tau/59);const j=(i*73%29)/29;
  const r=330+j*180+t*205,w=2+j*4;
  poly(g,[r,0,710,-w,736,w],i%3?ivory:color)
 }
 g.restore()
}
const calls={
 weak:['精准！',lemon],armor:['破甲！','#ff922d'],parry:['拦截！',aqua],
 chain:['连环撞！','#ff9939'],normal:['',lemon],freeze:['','#7af6ff'],victory:['',lemon],bonus:['',aqua],vine:['','#c8ff5d'],wave:['',aqua]
};
function pop(g,ev){
 const {x,y,time:t,kind,score,tag,lx,ly}=ev;
 const [title,c]=calls[kind]||calls.normal;
 const light=kind==='normal'||kind==='freeze'||kind==='vine';
 const big=kind==='armor'||kind==='victory'||kind==='chain'||kind==='wave';
 const v=lim(t/(big?.43:.27)),s=(light?.68:big?1.46:1);
 g.save();g.translate(x,y);
 if(v<1){
  g.save();g.scale(s,s);
  g.globalAlpha=(1-v)**1.36;
  spark(g,0,0,72+v*66,c);
  g.rotate(ev.roll*.42);
  const len=big?16:10;
  for(let i=0;i<len;i++){
   g.rotate(tau/len);const q=(13*i%17)/17,d=12+v*(38+q*40),r=d+(1-v)*(.4+q)*63;
   const w=(1-v)*(3+q*6);
   poly(g,[d,-w,r,0,d+5,w,d+10,0],i%2?ivory:c,i%2?null:'#783117a1',2.4)
  }
  if(!light)for(let i=0;i<5;i++){
   g.rotate(1.31);ray(g,0,44+v*(70+i*6),(1-v)*(11+i),i%2?ivory:c,ink,4,t*6)
  }
  g.restore()
 }
 if((tag&&title)||score){
  const amt=lim((.73-t)*7),k=spring(t+.009)*(.82+.18*amt);g.globalAlpha*=amt;
  const side=lx>x?1:-1;
  g.translate(lx-x,ly-y-59*t);
  g.rotate(side*.062-.119);g.scale(k,k);
  if(tag&&title){
   poly(g,[-66,-12,-37,-17,-49,-26,47,-21,40,-9,70,-14,52,-1,64,8,8,15,-64,13,-49,1],c,ink,4);
   text(g,title,3,-4,30,ivory,ink,5,2);
   ray(g,58,-19,10,ivory,ink)
  }
  if(score)text(g,'+'+score,1,tag&&title?25:1,tag?28:24,tag?lemon:ivory,ink,5,2)
 }
 g.restore()
}
function confetti(g,t){
 g.save();g.globalAlpha=lim((1.4-t)*2.4);
 for(let i=0;i<92;i++){
  const k=i%2?1:-1,seed=i*307%89/89,r=i*57%43/43;
  const x=800+k*(814-(145+seed*847)*t),y=760-(815+672*r)*t+738*t*t;
  g.save();g.translate(x,y);g.rotate(t*(9+r*3)+i);g.scale(.4+.6*Math.abs(Math.cos(t*10+i)),1);
  if(i%6===0)ray(g,0,0,11,lemon,ink,5,0,.55);
  else{g.fillStyle=[red,lemon,aqua,ivory,'#ff80a4'][i%5];g.fillRect(-5,-9,10,18)}
  g.restore()
 }g.restore()
}
export class Arcade{
 constructor(){this.queue=[];this.blast=99;this.party=99;this.alert=99;this.tagT=0;this.impact=0;this.boom=0}
 add(kind,x,y,score=0){
  if(!Number.isFinite(x+y))return;
  let tag=!!calls[kind]?.[0]&&(this.tagT<=0||kind==='armor'||kind==='parry'||kind==='chain'&&!this.queue.some(q=>q.kind==='chain'&&q.time<.3));
  if(tag)this.tagT=kind==='weak'?.42:.21;
  if(kind==='boss'){this.alert=0;return}
  if(kind==='victory'||kind==='bonus')this.party=0;
  if(['victory','wave','armor','chain'].includes(kind)){
   this.blast=0;this.impact=kind==='armor'?.58:kind==='chain'?.3:1;this.boom=this.impact
  }
  x=lim(x,56,1544);y=lim(y,167,794);
  let lx=x,ly=y;
  if(score||tag){
   const sign=x>800?1:-1;
   const visible=this.queue.filter(q=>(q.tag||q.score)&&q.time<.64);
   if(visible.length>=4&&!tag)score=0;
   if(tag&&visible.filter(q=>q.tag).length>=2&&kind==='weak')tag=false;
   let clear=false;
   for(const off of [[1,0],[-1,0],[1,1],[-1,1],[1.8,.5],[-1.8,.5]]){
    lx=lim(x+off[0]*sign*(tag?83:51),95,1505);ly=lim(y-(tag?80:58)-off[1]*76,144,720);
    if(lx<281&&ly<252)continue;
    if(visible.every(q=>Math.abs(lx-q.lx)>(tag?79:38)+(q.tag?79:38)||Math.abs(ly-q.ly+q.time*59)>(tag?39:21)+(q.tag?39:21))){clear=true;break}
   }
   if(!clear){
    const other=visible.find(q=>q.score&&Math.abs(x-q.x)<200);
    if(other)other.score+=score;
    tag=false;score=0
   }
  }
  this.queue.push({kind,x,y,lx,ly,score,tag,time:0,roll:Math.random()-.5});
  if(this.queue.length>20)this.queue.shift()
 }
 draw(g,a,dt){
  this.blast+=dt;this.alert+=dt;this.party+=dt;this.tagT-=dt;
  this.boom=this.impact*Math.pow(1-lim(this.blast/.41),2);
  if(this.blast<.58)streaks(g,this.blast,lemon,this.impact,a.cockpit.input.calm);
  if(this.alert<.58)streaks(g,this.alert,red,.61,a.cockpit.input.calm);
  for(const ev of this.queue){ev.time+=dt;pop(g,ev)}
  this.queue=this.queue.filter(e=>e.time<.76);
  if(this.party<1.4)confetti(g,this.party);
  combo(g,a);
  if(a.boss&&!a.boss.dead)bossMeter(g,a.boss,a.t);
  if(a.intro>0&&!a.bossSpawn&&!a.round){
   const age=3.3-a.intro,scale=spring(age+.02)*lim(a.intro*3);
   const d=districts[a.zone];
   g.save();g.globalAlpha=lim(a.intro*3);
   banner(g,800,65,d[a.seg+1],36,['#28c79a','#ff8434','#f45886','#11c7dc','#ff782e','#9471ff'][a.zone],scale);
   text(g,a.p.level===0?'按住开火   ·   打亮圈   ·   右键震退   ·   Q 修车':d[4],800,117,22,ivory,ink,5);
   g.restore()
  }
  if(this.alert<1.56&&a.boss&&!a.boss.dead){
   banner(g,800,149,'首领来袭',36,red,spring(this.alert+.01)*lim((1.56-this.alert)*4),-.046)
  }else if(a.boss?.dead&&a.won>0){
   banner(g,800,164,'首领击破！',46,lemon,spring(1.66-a.won)*lim(a.won*3))
  }else if(a.titleT>0){
   const y=a.bossSpawn?106:a.intro>0?159:a.round?96:81;
   g.save();g.globalAlpha=lim(a.titleT*4);text(g,a.title,800,y,26,'#ffea8c',ink,6);g.restore()
  }
 }
}
// A brief sweep at the petal tips plus a tracer that follows the weapon curve.
export function muzzle(g,b,u,q,px,py){
 const t=b.age;if(t>.176||b.skip)return;
 const focus=b.id==='pumpkin'||b.id==='pomegranate'||b.id==='iris';
 g.save();
 const a=lim(1-t/.136);
 if(a>0){
  const k=(focus?1.4:b.id==='lotus'?.67:1)*a;
  g.globalAlpha=a*.82;spark(g,b.x,b.y,82*k,b.c);g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.v-b.y,b.u-b.x)+.1);
  g.globalCompositeOperation='lighter';ray(g,0,0,40*k,b.c,null,6,.57,.28);
  poly(g,[-11*k,0,9*k,-9*k,86*k,0,9*k,10*k],ivory);g.restore()
 }
 if(q<u){
  g.globalAlpha=lim((.164-t)*14);const x=px(u),y=py(u);g.save();g.translate(x,y);g.rotate(Math.atan2(y-py(u-.04),x-px(u-.04)));
  if(b.id==='ice'||b.id==='saw'||b.id==='iris'){
   g.restore();g.save();g.beginPath();g.moveTo(px(q),py(q));for(let i=1;i<12;i++){
    const v=q+(u-q)*i/12;g.lineTo(px(v)+Math.sin(i*32+Math.floor(t*33))*10,py(v)+Math.cos(i*24.2)*8)
   }g.lineTo(px(u),py(u));g.lineWidth=5;g.strokeStyle=b.c;g.stroke();g.lineWidth=1.8;g.strokeStyle=ivory;g.stroke()
  }else{
   const k=focus?1.5:1;g.scale(k,k);
   poly(g,[-36,0,-4,-5,9,0,-4,5],b.c,'#5a290c82',2);poly(g,[-19,0,-1,-3,7,0,-1,3],ivory)
  }
  g.restore()
 }
 g.restore()
}
