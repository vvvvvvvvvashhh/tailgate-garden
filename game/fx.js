import {clamp,lerp,PI} from './world.js';
import {Arcade,muzzle} from './punch.js';
const tau=PI*2;
export class Effects{
 constructor(ctx){this.g=ctx;this.reset()}
 add(...args){this.arcade.add(...args)}
 reset(){this.arcade=new Arcade();this.particles=[];this.lines=[];this.rings=[];this.words=[];this.reticle=0;this.hurt=0;this.pulse=''}
 burst(x,y,color,n){
  for(let i=0;i<n;i++){let a=Math.random()*tau,v=110+Math.random()*370;
   if(this.particles.length>380)this.particles.splice(0,24);this.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-95,color:i%3===0?'#fff4bd':color,t:0,life:.2+Math.random()*.4,sz:2+Math.random()*6,a})
  }
 }
 word(x,y,t,c){this.words.push({x,y,t,c,age:0})}
 ring(x=800,y=590){this.rings.push({x,y,age:0})}
 beam(x,y,u,v,c,id){
  const count=id==='pomegranate'?5:id==='cane'?3:1;
  for(let i=0;i<count;i++)this.lines.push({x,y,u:u+(i-(count-1)/2)*36,v:v+(i===0?0:Math.random()*46-23),c,age:0,id,skip:i>0})
 }
 clear(){this.g.clearRect(0,0,1600,900)}
 dot(x,y,r,c){const g=this.g;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 arc(x,y,r,c,w=4,t=1){const g=this.g;g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.arc(x,y,r,-PI/2,t*tau-PI/2);g.stroke()}
 label(x,y,text,color='#fffadd',size=24,outline=6){
  let g=this.g;g.font='1000 '+size+'px "Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=outline;g.strokeStyle='#3e2825';g.strokeText(text,x,y);g.fillStyle=color;g.fillText(text,x,y)
 }
 mark(x,y,r,hot){
  const g=this.g;g.save();g.translate(x,y);g.rotate(-.2);
  for(let i=0;i<4;i++){g.rotate(PI/2);g.beginPath();g.moveTo(0,-r-4);g.quadraticCurveTo(-6,-r-10,0,-r-16);g.quadraticCurveTo(6,-r-10,0,-r-4);g.strokeStyle='#472834';g.lineWidth=3;g.stroke();g.fillStyle=hot?'#ffce18':'#fffbdb';g.fill()}
  g.restore()
 }
 draw(a,dt,playing){
  let g=this.g;this.clear();g.lineCap='round';g.lineJoin='round';g.globalAlpha=1;
  const shadow=g.createRadialGradient(800,400,340,800,400,1010);shadow.addColorStop(0,'#2d092700');shadow.addColorStop(1,'#1f0b3760');g.fillStyle=shadow;g.fillRect(0,0,1600,900);
  if(a.zone===4||a.zone===5||a.zone===1){
   const dark=a.zone===5;g.save();
   for(let i=0;i<36;i++){
    let t=(a.t*(dark?.18:.33)+i*.621)%1,x=800+Math.sin(36*i)*(130+790*t)+Math.sin(t*9+31*i)*35,y=(i*1897)%520+t*195;
    g.globalAlpha=.58*Math.sin(t*PI);
    if(dark){g.shadowColor='#ffd865';g.shadowBlur=9;this.dot(x,y,t*3,'#fff791')}
    else{g.save();g.translate(x,y);g.rotate(t*14+i);g.fillStyle=i%2?'#ffe873':'#ffa399';g.fillRect(-t*7,-t*4,t*14,t*8);g.restore()}
   }g.restore()
  }
  if(!playing)return;
  this.reticle=Math.max(0,this.reticle-dt);this.hurt=Math.max(0,this.hurt-dt);
  let aim=a.aim(a.attackX,a.attackY),e=aim.chosen;
  for(let b of a.enemies){
   if(b.dead||!b.visibility)continue;
   if(b.alert>.01||b.tag>0){
    let x=b.x,y=clamp(b.sy-b.ph*.52-32,60,680);
    this.dot(x,y,23,'#492125');this.dot(x,y,19,'#fa5330');this.label(x,y+1,'!','#fff8c1',31,2);
    this.arc(x,y,26,'#ffec79',5,1-clamp(b.alert/1.65));
   }
   if(b.boss){
    const n=b.segments.some(h=>h>0);
    b.anchors.forEach(([x,y],i)=>{
     if(i<2&&b.segments[i]<=0||i===2&&n)return;
     const r=clamp(b.ph*.129,24,45)+Math.sin(a.t*8)*2;
     this.arc(x,y,r,'#421d25',9);this.arc(x,y,r,i<2?'#fff378':'#ff6634',5,i<2?b.segments[i]/(b.mas*.17):1);
     this.mark(x,y,r-6,true)
    });
   }else if(b===e&&b.ph>76&&b.ph<510){
    g.globalAlpha=.86;this.arc(b.wx,b.wy,11,'#502c23',4);this.arc(b.wx,b.wy,11,'#ffe369',2.5);g.globalAlpha=1;
   }
  }
  for(const b of a.projectiles){
   if(b.age<0||b.gone)continue;
   let {x,y,r,color}=b;
   this.arc(x,y,r+11,'#471827',8);
   this.arc(x,y,r+10,'#fff9d6',5,1-b.progress);
   this.arc(x,y,r+16,'#c9372b',3);
  }
  if(a.fruit){
   const f=a.fruit,clr=['#ffea86','#ffb814','#b7edff'][f.kind];
   this.arc(f.x,f.y,53,'#38210e85',5,1-f.age/5.05);this.arc(f.x,f.y,53,clr,3,1-f.age/5.05)
  }
  if(a.round){
   const m=a.round,remain=Math.ceil(m.until-a.clock);
   this.label(800,45,m.title+'   ·   '+m.desc+' '+m.n+'/'+m.need+'　'+remain+' 秒','#ffed90',23,5)
  }
  if(a.buff>0){
   this.arc(a.attackX,a.attackY,37,'#fff58c',3.5,a.buff/7)
  }
  const dmg=this.hurt;
  if(dmg>0){
   const flash=g.createRadialGradient(800,480,240,800,480,850);flash.addColorStop(0,'#f3582800');flash.addColorStop(1,'#f24821');g.fillStyle=flash;g.globalAlpha=dmg*1.32;g.fillRect(0,0,1600,900);g.globalAlpha=1
  }
  for(let b of this.lines){
   b.age+=dt;const u=clamp(b.age/.102),q=clamp((b.age-.068)/.12);
   const px=t=>lerp(b.x,b.u,t)+Math.sin(t*PI)*(b.id==='maple'?145:0),py=t=>lerp(b.y,b.v,t)-Math.sin(t*PI)*(b.id==='pumpkin'?188:26);
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=(1-q)*.95;
   const grad=g.createLinearGradient(b.x,b.y,b.u,b.v+.01);grad.addColorStop(0,b.c+'34');grad.addColorStop(.99,b.c);
   g.beginPath();g.moveTo(px(q),py(q));for(let i=0;i<=8;i++){let t=lerp(q,u,i/8);g.lineTo(px(t),py(t))}
   g.strokeStyle=grad;g.lineWidth=b.id==='lily'?22:13;g.globalAlpha*=.18;g.stroke();g.globalAlpha*=3.6;g.lineWidth=b.id==='lily'?7:2.2;g.stroke();g.restore();
   muzzle(g,b,u,q,px,py)
  }
  this.lines=this.lines.filter(b=>b.age<.186);
  for(let p of this.particles){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*870;const s=p.sz*(1-p.t/p.life);if(s<0)continue;
   g.save();g.translate(p.x,p.y);g.rotate(p.a+p.t*7);g.fillStyle=p.color;g.beginPath();g.moveTo(-s,0);g.lineTo(0,-s*2);g.lineTo(s,0);g.lineTo(0,s*2);g.fill();g.restore()}
  this.particles=this.particles.filter(p=>p.t<p.life);
  for(const r of this.rings){r.age+=dt;g.globalAlpha=clamp(1-r.age/.62);const rad=22+r.age*1650;g.save();g.translate(r.x,r.y);g.scale(1.32,.91);g.rotate(r.age*1.85);g.globalAlpha*=.8;
   this.arc(0,0,rad,'#eaffce',16);this.arc(0,0,rad*.87,'#70ffc2',6);g.setLineDash([93,23,20,21]);this.arc(0,0,rad*1.07,'#fffbc2',7);
   g.globalAlpha*=.32;this.arc(0,0,rad*.955,'#3dffb6',rad*.14);g.restore()}g.globalAlpha=1;
  this.rings=this.rings.filter(r=>r.age<.62);
  for(let w of this.words){w.age+=dt;this.label(w.x,w.y-w.age*64,w.t,w.c,30)}this.words=this.words.filter(w=>w.age<.72);
  let x=a.attackX,y=a.attackY;
  this.arcade.draw(g,a,dt);
  if(a.blast>0)this.arc(338,847,34,'#ffeb8d',6,1-a.blast/3.5);
  this.mark(x,y,10+a.recoil*6+(a.p.kit[1]==='lotus'?a.rush*3:0),aim.weak||this.reticle>0);
  this.dot(x,y,3.8,'#32212c');this.dot(x,y,2.3,'#fff6cf');
  if(this.reticle>0){g.save();g.translate(x,y);g.rotate(.7854);g.strokeStyle='#fffac6';g.lineWidth=4;for(let i=0;i<4;i++){g.rotate(PI/2);g.beginPath();g.moveTo(0,7);g.lineTo(0,15);g.stroke()}g.restore()}
 }
}
