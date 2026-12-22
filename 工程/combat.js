import * as T from 'three';
import {driveBoss,anchors,fly,behavior} from './attacks.js';
import {resetEvents,credit,pickBerry,updateEvents} from './events.js';
import {trailSystem} from './trails.js';
import {character} from './finish.js';
import {copy,models,better} from './assets.js';
import {rng,clamp,lerp,PI,halo} from './world.js';
import {flora,districts} from './catalog.js';
import {initial,enemyStats,findMob,decks,distanceTime,zoneOf,hasBoss,populate,shots,roads} from './plan.js';
const air=['kite','parasol'],heavy=['fridge','pots','shield','bale'],shooters=['paper','basket','hose','drum','wrench','kite','mower','fridge'];
const v=new T.Vector3(),shadowGeo=new T.PlaneGeometry(1,1),black=new T.Color(0x281424),white=new T.Color(0xffb67e),frozen=new T.Color(0x49c4ff);
const removeMaterial=o=>{if(o.isMesh)o.material.dispose()};
const timer=(a,k,dt)=>a[k]=Math.max(0,(a[k]||0)-dt);
const style=['#ffd858','#ff8d56','#9edcff','#c0fffc','#ff9e62','#b9e6ff'];
export class Chase {
 constructor(world,cockpit,sound,effects,onEnd,onSave){
  Object.assign(this,{world,cockpit,sound,effects,onEnd,onSave});this.vfx=trailSystem(world.scene);this.reset(initial());this.mode='idle';
 }
 reset(save){
  if(this.enemies)for(const e of this.enemies)this.remove(e);
  this.vfx.clear();this.fruit=null;this.enemies=[];this.projectiles=[];this.pending=[];this.trail=[];this.events=[];this.fx=this.effects;this.fx.reset();
  this.p=save;this.zone=zoneOf(save);this.seg=save.level%3;this.r=rng((save.level+41)*7817+save.diff*3);
  this.cap=distanceTime(save);this.short=save.mode==='dash';this.clock=save.checkpoint||0;this.t=0;
  this.s=110+this.clock*8;this.seq=Math.floor(this.clock/4.5);this.next=this.clock+.5;
  this.attackX=800;this.attackY=335;this.mode='live';this.intro=3.3;this.press=false;this.fireDelay=0;this.passDelay=.7;this.charge=0;this.chain=0;
  this.kick=0;this.recoil=0;this.blast=0;this.bob=0;this.passKick=0;this.inv=0;this.slow=0;this.wall=0;this.fan=save.item==='fan'?3:0;this.sack=save.item==='sack';this.guard=save.item==='fender'||save.item==='toolbox';this.buff=0;
  this.weakGift=0;this.earn=0;this.rush=0;this.p.combo=0;this.assists=0;this.sinceHit=99;this.earned=0;
  this.boss=null;this.bossSpawn=false;this.won=-1;this.grace=0;this.title='';this.titleT=0;this.k=0;this.bossAdds=0;this.repairT=0;this.waveIndex=-1;
  resetEvents(this);this.cockpit.equip(save.kit);this.world.setZone(this.zone,this.seg);this.world.update(this.s,0);
 }
 remove(e){
  this.world.scene.remove(e.m,e.shadow);e.m.traverse(removeMaterial);e.shadow.material.dispose();e.mixer?.stopAllAction();e.mixer?.uncacheRoot(e.m);
  if(e.skin)e.skin.dispose();
 }
 spawn(id,lane=0,d=20,boss=false){
  const spec=enemyStats[id]||[4.36,45,.61,0,.65];
  const upgrade=better[id]+'rig';
  const ref=id==='mower'&&models.gardener?'mower':models[upgrade]?upgrade:id==='skater'&&models.run?'run':models[id+'rig']?id+'rig':id;
  const art=models[ref]?ref:(boss?'boss1':'paper');
  const h=spec[0],m=copy(art,h,id==='mower'&&models.gardener?.34:id==='cart'&&art==='courierrig'?2.57:-PI/2,5.8);
  let health=boss?([68,89,108,133,146,176][this.zone])*(this.short?.52:1):spec[1]+(this.zone>2&&!heavy.includes(id)?.7:0);
  health*=([.82,1,1.24][this.p.diff]);health=Math.max(1,health);
  const e={id,art,m,h,age:0,lat:lane,lane,d,mas:health,hp:health,spec,boss,speed:(1.9+this.zone*.096)*spec[2]*[.84,1,1.19][this.p.diff]*(.91+this.r()*.18),
   phase:this.r()*6.28,dead:false,flash:0,stun:0,slow:0,alert:0,action:2+this.r()*1.45,charged:0,boost:0,hit:0,y:0,spin:0,crash:false,used:false,step:0,ageShot:0,tag:0,mats:[],segments:boss?[health*.17,health*.17]:null};
  e.w=(id==='cart'?.81:id==='mower'?.72:clamp(models[art].s.z,.51,1.55))*h;
  m.traverse(o=>{if(!o.isMesh)return;o.material=o.material.clone();e.mats.push(o.material);o.material.roughness=o.material.roughnessMap?.91:.5;character(o.material);if(o.isSkinnedMesh)e.skin=o.skeleton});
  if(models[art].clips.length){
   const clip=models[art].clips[0].clone();
   clip.tracks=clip.tracks.filter(a=>!a.name.endsWith('.scale')&&(id==='skater'||/Leg|Foot|Toe/.test(a.name)));
   for(const track of clip.tracks)if(track.name.endsWith('.position')){const a=track.values;for(let j=3;j<a.length;j+=3){a[j]=a[0];a[j+2]=a[2]}}
   e.feet=[];m.traverse(o=>{if(o.isBone&&/(ToeBase|Foot)$/.test(o.name))e.feet.push(o)});e.mixer=new T.AnimationMixer(m);const act=e.mixer.clipAction(clip);act.play();act.timeScale=id==='skater'?1.18:1.13+.07*Math.sin(e.phase);act.time=e.phase%clip.duration;
  }
  const shadow=new T.Mesh(shadowGeo,new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,color:black,opacity:.78,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1}));
  shadow.rotation.x=-PI/2;shadow.scale.set(h*1.47,h*1.02,1);e.shadow=shadow;
  this.world.scene.add(m,shadow);this.enemies.push(e);this.pose(e,0);
  return e
 }
 pose(e,dt){
  const {m,id,boss,age:a,phase:p,h}=e;
  const z=this.s-e.d,flier=air.includes(id);
  let x=this.world.lane(z)+e.lat;
  // Keep encounters in the useful part of the moving camera frustum in bends.
  const cap=Math.max(.25,e.d*.69),axis=lerp(this.world.lane(this.s),this.world.lane(this.s-11),e.d/11);
  x=clamp(x,axis-cap,axis+cap);
  const stride=Math.sin(e.step*8+p);
  const rolling=['bale','mower','cart'].includes(id);
  const bouncing=flier?.7+Math.sin(a*2+p)*.33+clamp((e.d-4)/6)*1.31:id==='spring'?1.7*Math.max(0,Math.sin(a*4))**.75:boss?.015*Math.abs(stride):rolling?-.042:id==='skater'?-.075:id==='stilts'?-.1+.08*Math.abs(stride):.08*Math.abs(stride);
  const y=e.y+(e.entryY||0)+(e.mixer&&bouncing>0?.35:1)*bouncing+Math.max(0,e.stun)*.18;
  const angle=Math.atan2(this.world.camera.position.x-x,Math.max(1,e.d));
  m.position.set(x,y,z);m.rotation.order='YXZ';m.rotation.set(e.hit*.38+(boss?.015:.035)*stride-e.alert*.075,angle+Math.sin(e.step*4+p)*(boss?.05:.13)+e.spin,(boss?.024:.07)*stride+e.spin*.34);
  if(!e.dead&&id==='mower')m.rotation.x+=.024*Math.cos(e.step*34),m.rotation.y+=.16*Math.sin(e.step*2);
  if(!e.dead&&id==='ski')m.rotation.z+=Math.cos(a*2)*.21;
  if(!e.dead&&id==='skater')m.rotation.z+=Math.cos(a*2.34)*.14;
  if(e.dead)m.rotation.x-=e.fall*4;
  if(e.dead&&e.crash)m.rotation.y+=e.fall*5;
  if(e.mixer){e.mixer.update(dt*(e.stun>0?.08:e.slow>0?.48:1));
   if(!e.dead&&!rolling&&id!=='skater'&&!e.entryY){
    // The run preset has a different leg extension from the bind pose on some rigs.
    let low=Infinity; m.updateMatrixWorld(true);
    for(const foot of e.feet){foot.getWorldPosition(v);low=Math.min(low,v.y)}
    if(Number.isFinite(low))m.position.y+=clamp((.049*h+.034*Math.abs(stride))-low,-.5,.5)
   }
  }
  e.shadow.position.set(x,.026,z);e.shadow.material.opacity=clamp(.84-y*.22,.04,.8);
  for(let mat of e.mats){
   mat.emissive.copy(e.slow>0?frozen:white);
   mat.emissiveIntensity=e.flash*1.15+(e.slow>0?.12:0)+(e.alert>0?.18+.08*Math.cos(a*22):0)+(e.boost>0?.08:0);
  }
  v.copy(m.position);v.y+=h*.48;v.project(this.world.camera);
  const height=h*965/Math.max(1,e.d+.14);e.x=(v.x+1)*800;e.sy=(1-v.y)*450;e.ph=height;e.pw=height*e.w/h;
  e.wx=e.x+e.spec[3]*height;e.wy=e.sy+(.48-e.spec[4])*height;
  if(e.wy>619&&e.d<8)e.wy=Math.min(619,e.sy+e.ph*.14);
  if(boss){
   e.anchors=anchors(e,this.zone);
   let n=e.segments[0]>0?0:e.segments[1]>0?1:2;[e.wx,e.wy]=e.anchors[n];
  }
  e.visibility=e.x>-50&&e.x<1650&&e.sy>-60&&e.sy<810;
 }
 headline(s,seconds=1.55){this.title=s;this.titleT=seconds}
 gain(n){this.p.money=Math.min(99,this.p.money+n);this.earned=n;this.fx.pulse='dew'}
 repair(){
  if(this.mode!=='live')return;
  if(this.p.hp>=3){this.headline('车况良好');return}
  if(this.p.money<20){this.headline('修复需要 20 滴花露');return}
  this.p.money-=20;this.p.hp++;this.sound.fx('repair');this.fx.pulse='truck';this.headline('补好一格！')
 }
 special(){
  if(this.mode!=='live'||this.blast>0||this.won>=0)return;
  if(this.p.money<12){this.headline('还需 '+(12-this.p.money)+' 滴花露');return}
  this.p.money-=12;this.blast=3.5;this.sound.fx('wave');this.fx.add('wave',800,590);this.fx.ring();this.kick=.16;
  this.projectiles=[];for(const e of this.enemies)if(!e.dead){this.damage(e,e.boss?8:4,false,'wash');e.stun=1.6;e.alert=0;e.d+=e.boss?0:3.5}
 }
 hit(){
  if(this.inv>0||this.won>=0)return;
  if(this.guard){this.guard=false;this.sound.fx('counter');this.fx.add('parry',800,510);this.fx.ring();this.push();this.headline(this.p.item==='toolbox'?'工具箱加固挡下了碰撞':'保险杠挡下了碰撞');this.inv=1.5;return}
  this.p.hp--;this.p.combo=0;this.kick=.27;this.inv=2;this.fx.hurt=.6;this.sinceHit=0;this.sound.fx('hurt');this.fx.pulse='truck';this.push();
  if(this.sack){this.sack=false;this.slow=3}
  if(this.p.hp<=0){this.mode='lost';this.press=false;this.onEnd(false)}else if(this.p.hp===1&&this.p.money>=20){this.headline('按 Q 修车　消耗 20 滴')}
 }
 push(){for(let e of this.enemies)if(!e.dead&&!e.boss&&e.d<8){e.d+=4.4;e.stun=.56;e.alert=0}this.projectiles=[]}
 damage(e,amount,weak=false,way='shot',index=-1){
  if(e.dead||this.won>=0)return;
  if(e.boss){
   if(e.chargeTime>0&&weak)e.block-=amount;
   const plated=e.segments.some(h=>h>0);
   if(index>=0&&index<2&&e.segments[index]>0){
    const loss=Math.min(amount*1.5,e.segments[index]);e.segments[index]-=loss;amount=loss;
    if(e.segments[index]<=0){this.sound.fx('armor',null,e.x);this.fx.add('armor',...e.anchors[index]);this.fx.burst(...e.anchors[index],'#ffca39',22);this.headline(e.segments.some(h=>h>0)?'击破一侧！':'正面破开了！')}
   }else amount*=plated?.38:weak?1.65:1;
  }else if(weak){
   amount*=2.65;
   if(heavy.includes(e.id))amount+=1.5;
   e.stun=Math.max(e.stun,.67);e.alert=0;
   if(!e.cracked){
    e.cracked=true;e.used=true;
    if(['drum','paper','mower','horn','hose','fridge','flag','magic','bale','arrows','tape','wrench'].includes(e.id)){
     for(let n of this.enemies)if(n!==e&&!n.boss&&!n.dead&&Math.abs(n.d-e.d)<8){n.stun=1.3;n.boost=0;n.d+=1.8;n.alert=0}
    }
    if(['cart','skater','ski','float','shield','spring','basket','stilts','parasol','kite'].includes(e.id)){e.crash=true;amount+=e.hp}
   }
  }else if(heavy.includes(e.id)&&way==='shot'&&this.p.kit[1]!=='iris')amount*=.64;
  if(weak){this.p.weak++;this.sound.fx('weak',null,e.x);credit(this,'weak');if(this.p.kit[0]==='bulb'&&this.weakGift<=0){this.gain(1);this.weakGift=2}}
  e.hp-=amount;e.flash=.94;
  if(e.hp<=0||weak||e.hit<.04)this.vfx.bits(e,true,e.hp<=0,e.slow>0||way==='wash');e.hit=.24;
  if(this.p.item==='spray'&&way==='shot')e.slow=1.25;
  if(e.hp>0){if(way==='shot'&&!weak)this.sound.fx('hit',null,e.x);if(weak&&(!e.boss||index===2))this.fx.add('weak',this.attackX,this.attackY);return}
  this.defeat(e,way,weak)
 }
 defeat(e,way,weak=false){
  if(e.dead)return;e.dead=true;e.fall=0;e.crashDir=e.lat>.2?-1:1;e.crashTime=0;
  this.fx.burst(e.x,e.sy,e.boss?'#ffbd3e':way==='chain'?'#ffe885':'#ffd06d',e.boss?42:12);
  this.p.combo=this.charge>0?this.p.combo+1:1;this.charge=2.8;
  let value=(e.boss?2500:100)*Math.min(5,1+Math.floor(this.p.combo/4));
  this.p.score+=value;this.p.kills++;
  const kind=e.boss?'victory':way==='chain'?'chain':weak?'weak':way==='wash'?'freeze':'normal';
  this.fx.add(kind,e.x,e.sy,value);
  if(!e.boss&&(this.p.combo===3||this.p.combo%5===0))this.sound.fx('combo',this.p.combo,e.x);
  credit(this,'combo');if(e.d>10.7)credit(this,'early');if(air.includes(e.id))credit(this,'air');
  this.p.best=Math.max(this.p.best,this.p.combo);
  if(this.p.item==='magnet'&&this.p.kills%5===0)this.gain(2);
  if(way==='chain'){if(this.p.kit[0]==='citrus')this.gain(2)}
  if(e.boss){this.won=1.65;this.press=false;this.kick=.22;this.projectiles=[];this.fx.ring();this.sound.fx('victory')}
  else if(this.p.item==='rocket'&&this.p.kills%10===0){this.fx.ring();for(let other of this.enemies)if(!other.dead&&!other.boss)this.damage(other,2,false,'chain')}
  if(!e.boss)this.sound.fx(way==='chain'?'chain':'break',null,e.x)
 }
 aim(x,y,r=.06){
  let chosen=null,min=Infinity,weak=false,index=-1;
  const extra=r*235;
  for(let e of this.enemies){
   if(e.dead||!e.visibility)continue;
   let dx=(x-e.x)/(.48*e.pw+extra),dy=(y-e.sy)/(.5*e.ph+extra);
   let hit=dx*dx+dy*dy,idx=-1,crit=false;
   if(e.boss){e.anchors.forEach(([u,v],j)=>{
    if(j<2&&e.segments[j]<=0||j===2&&e.segments.some(q=>q>0))return;
    if(Math.hypot(x-u,y-v)<Math.max(34,.169*e.ph)){crit=true;idx=j}
   })}else crit=Math.hypot(x-e.wx,y-e.wy)<clamp(.179*e.ph+extra,22,81);
   if(hit>1.16&&!crit)continue;
   const score=e.d*.124+hit-(crit?.68:0);
   if(score<min){min=score;chosen=e;weak=crit;index=idx}
  }return {chosen,weak,index}
 }
 fire(){
  if(this.mode!=='live'||this.won>=0||this.fireDelay>0)return;
  const p=this.p,id=p.kit[1],x=this.attackX,y=this.attackY,[rate,atk,radius,color]=shots[id];
  const power=atk*(1+p.seeds[1]*.14)*(p.item==='fertilizer'?1.25:1);
  this.interval=this.fireDelay=rate*(p.item==='gloves'?.8:1)*(this.buff>0?.56:1);this.recoil=1;this.kick=Math.min(.12,this.kick+.014+rate*.047);
  this.sound.fx('shot',id,x);
  const hit=this.aim(x,y,radius);
  const bullet=this.projectiles.find(b=>b.age>=0&&Math.hypot(b.x-x,b.y-y)<b.r+24&&!b.gone);
  const origin=this.cockpit.mounts[1];this.fx.beam(origin.x,origin.y,x,y,color,id);
  if(bullet){credit(this,'parry');bullet.gone=true;this.fx.burst(bullet.x,bullet.y,'#b6ffff',16);this.p.score+=35;this.fx.add('parry',bullet.x,bullet.y,35);this.sound.fx('counter',null,x);return}
  if(pickBerry(this,x,y))return;
  const e=hit.chosen;if(!e)return;
  this.fx.burst(x,y,hit.weak?'#fff281':color,hit.weak?8:4);
  this.fx.reticle=hit.weak?.22:.1;
  let dmg=power;
  if(id==='pomegranate')dmg*=1+clamp((14-e.d)*.21,0,2.5);
  if(id==='cane')dmg*=1.22;
  if(id==='pumpkin'||id==='lily')if(!e.boss){e.d+=id==='pumpkin'?2:.42;e.alert=0;if(id==='pumpkin')e.stun=.54}
  if(id==='lotus')dmg*=clamp(1.1-this.rush*.1,.76,1.1);
  this.damage(e,dmg,hit.weak,'shot',hit.index);
  let visited=0;for(const n of this.enemies){
   if(e===n||n.dead)continue;
   const dist=Math.hypot(n.x-e.x,n.sy-e.sy), lateral=Math.abs(n.lat-e.lat), dz=n.d-e.d;
   let q=0;
   if((id==='bow'||id==='iris'||p.item==='shears')&&lateral<1.16&&dz>0&&visited<(id==='iris'?9:1))q=.96;
   if((id==='capsule'||id==='pumpkin')&&Math.hypot(dz,lateral)<4){q=.86;if(id==='pumpkin'&&!n.boss){n.d+=2;n.stun=.54;n.alert=0}}
   if(id==='pomegranate'&&dist<260)q=.96;
   if(id==='maple'&&Math.abs(dz)<4.3)q=1.08;
   if(id==='cane'&&Math.abs(n.sy-y)<122&&dist<370)q=.76;
   if(id==='lily'&&Math.abs(n.x-x)<250&&n.d<13){q=.75;if(!n.boss)n.d+=.26}
   if(id==='saw'&&visited<2){q=.81;this.fx.beam(e.x,e.sy,n.x,n.sy,color,'ice')}
   if(p.item==='prism'&&dist<310&&visited===0)q=Math.max(.64,q);
   if(q){this.damage(n,power*q,false,'splash');visited++;this.fx.burst(n.x,n.sy,color,4)}
  }
 }
 secondary(){
  const id=this.p.kit[2],level=this.p.seeds[2];let group=this.enemies.filter(e=>!e.dead&&e.visibility&&e.d<24).sort((a,b)=>a.d-b.d);
  if(id==='vane'&&this.projectiles.some(b=>b.progress>.24)){this.projectiles=[];this.fx.ring(1232,711);this.fx.add('parry',1200,544);this.sound.fx('counter',null,1232);this.passDelay=3;this.passKick=1;return}
  if(!group.length)return;
  if(id==='dandelion')group.sort((a,b)=>+air.includes(b.id)-+air.includes(a.id));
  const e=group[0];if(['ice','sticky','whip','trap','mine'].includes(id)&&e.d>9&&!e.boss)return;
  const [cool,damage,n]=({ice:[2.2,1.6,1],dandelion:[1.6,1.15,1],whip:[3.7,2,1],vine:[3.6,1.14,3],sticky:[4,1,4],vane:[2.7,1.46,2],mine:[3.8,2.45,3],trap:[4.3,8,1]})[id];
  this.sound.fx(id==='ice'||id==='dandelion'?'ice':id==='mine'?'pomegranate':'vine',null,e.x);
  this.passDelay=cool*(1-.1*level)*(this.p.item==='pot'?.65:1);this.passKick=1;this.passTarget=clamp((e.x-800)/800,-1,1);
  for(let k=0;k<Math.min(group.length,n);k++){
   let a=group[k];if(id==='mine'&&Math.abs(a.d-e.d)>4)continue;
   if(['ice','sticky'].includes(id))a.slow=2.85;
   if(id==='trap')a.stun=Math.max(.52,a.stun);if(id==='whip'&&!a.boss){a.stun=.6;a.d+=5;a.alert=0}
   const cold=id==='ice'||id==='dandelion'||id==='vane';
   this.fx.beam(this.cockpit.mounts[2].x,this.cockpit.mounts[2].y,a.x,a.sy,cold?'#8dfaff':'#afff52',cold?'ice':'maple');
   if(a.hp>damage)this.fx.add(cold?'freeze':'vine',a.x,a.sy);
   this.damage(a,damage*(1+.1*level),false,'pass')
  }
 }
 shootBack(e,x=800,delay=0,kind='normal'){
  if(this.fan){this.fan--;this.fx.ring(e.x,e.sy);return}
  this.projectiles.push({kind,startX:e.x,startY:e.sy,x:e.x,y:e.sy,toX:x,toY:595,age:-delay,progress:0,r:18,color:style[this.zone],duration:([3.2,2.62,2.25][this.p.diff]-.105*this.zone)*(e.boss?1.12:1),gone:false});
 }
 planWaves(dt){
  let finished=this.clock>=this.cap;
  if(!finished&&this.clock>=this.next&&this.enemies.length<10){
   const plan=populate(this.p,this.clock,this.r,this.seq++);
   this.pending.push(...plan.result);
   this.next=this.clock+plan.delay;
  }
  for(let a of this.pending)a.delay-=dt;
  const due=this.pending.filter(a=>a.delay<=0);this.pending=this.pending.filter(a=>a.delay>0);
  for(let a of due){
   let e=this.spawn(a.id,a.lane,a.depth);
   e.incoming=e.lane!==0&&this.r()>.38?Math.sign(e.lane):0;
   if(a.challenge==='parry')e.action=.93+this.r()*.38;
   else if(shooters.includes(e.id))e.action=1.41+this.r()*1.25;
  }
  if(finished&&!this.bossSpawn&&hasBoss(this.p)&&this.enemies.every(e=>e.dead)&&!this.pending.length){
   this.bossSpawn=true;this.boss=this.spawn('boss'+(this.zone+1),0,27,true);
   this.headline(findMob(this.boss.id).name+'　·　瞄准两侧',2.65);this.sound.fx('boss');this.fx.add('boss',800,180);this.bossAdds=7;
  }else if(finished&&!hasBoss(this.p)&&this.enemies.every(e=>e.dead)&&this.won<0&&!this.pending.length){this.won=1.1;this.projectiles=[]}
 }
 logic(e,dt){
  e.age+=dt;const {id,boss,age:a,phase}=e;
  for(const k of ['hit','flash','slow','stun','boost','tag'])timer(e,k,dt*(k==='hit'?1.6:k==='flash'?8:1));
  if(e.incoming!==undefined&&a<1.25&&!e.dead){
   e.step+=dt;
   if(!e.startDepth)e.startDepth=e.d;
   let q=clamp(a/1.21),u=(1-q)**2;
   e.lat=e.incoming?lerp(e.lane,6.98*e.incoming,u):e.lane;
   e.d=e.startDepth+(e.incoming?1.7:24)*u;
   e.entryY=-(e.incoming?.94:.4)*e.h*clamp(1-a/.41)**2;
   if(a<.85)return
  }
  if(e.dead){
   e.fall+=dt;
   if(e.crash&&e.fall<.66){
    e.lat+=e.crashDir*dt*12;e.d+=dt*8;e.y=.35*Math.sin(e.fall*4.8);e.spin+=dt*6;
    for(let n of this.enemies)if(!n.dead&&!n.boss&&Math.abs(n.lat-e.lat)<1.6&&Math.abs(n.d-e.d)<3.7)this.damage(n,10,false,'chain')
   }else{
    let f=e.fall-(e.crash?.66:0);e.spin+=dt*4.3;e.d+=dt*7;e.lat+=dt*(e.lat>0?2.5:-2.5);e.y=4.9*f-10*f*f;
    e.m.scale.setScalar(clamp(1-f*.78,.15,1))
   }return
  }
  const k=(e.stun>0||this.slow>0?0:e.slow>0?.38:e.boost>0?1.48:1)*(this.p.item==='clock'?.88:1);
  e.step+=dt*k;
  if(boss){
   driveBoss(this,e,dt,k);return
  }
  const boost=behavior(this,e,k,dt);
  let lateral=Math.sin(e.step*1.94+phase),side=0;
  if(id==='skater'||id==='float')side=lateral*1.16;
  else if(id==='ski')side=Math.sin(e.step*1.3)*2.42;
  else if(air.includes(id))side=Math.sin(a*1.1+phase)*1.55;
  else if(id==='cart')side=this.world.slope(this.s)*3;
  else if(id==='spring')side=Math.cos(e.step*2)*.88;
  else side=lateral*.29;
  e.lat=lerp(e.lat,clamp(e.lane+side,-3.62,3.62),dt*4);
  // Close formations fan out rather than stacking on the very same target.
  for(const other of this.enemies)if(other!==e&&!other.dead&&Math.abs(other.d-e.d)<1.55&&Math.abs(e.lat-other.lat)<1.38)e.lat=clamp(e.lat+dt*(e.lat>other.lat?2.15:-2.15),-3.74,3.74);
  e.action-=dt*k;
  if(e.action<=0&&!e.used&&e.d>6.7&&e.visibility){
   if(shooters.includes(id)&&this.projectiles.length<3){
    this.shootBack(e,clamp(e.x*.75+200,215,1385),0,({mower:'skip',fridge:'skip',drum:'spin',basket:'lob',kite:'wave',hose:'wave',wrench:'spin'})[id]);
    e.tag=.53;e.used=true;
    if((id==='fridge'||id==='drum')&&this.p.diff>0)this.shootBack(e,clamp(1600-e.x,250,1350),.73,'lob')
   }else if(['tape','horn','flag','lantern','arrows'].includes(id)){
    e.tag=.78;e.used=true;
    for(let n of this.enemies)if(!n.dead&&!n.boss&&n!==e){if(id==='flag'||id==='arrows')n.lane*=-1;else n.boost=2.12}
   }else if(id==='magic'){e.used=true;this.pending.push({id:'paper',depth:16,lane:-e.lane,delay:.18})}
  }
  if(e.d>4.95){e.d-=e.speed*dt*k*boost*(e.d>14?1.27:1.05);e.d=Math.max(e.d,4.95)}
  else if(e.visibility&&k>0){
   if(e.alert===0)this.sound.fx('alarm');e.alert+=dt*k;
   if(e.alert>1.4*[1.32,1,.77][this.p.diff]){e.dead=true;e.fall=.28;e.crashDir=1;this.hit()}
  }
 }
 tick(dt){
  if(this.mode!=='live')return;
  this.t+=dt;this.p.elapsed+=dt;this.sinceHit+=dt;this.bob=Math.sin(this.t*8);
  const old=this.clock;this.clock=Math.min(this.cap,this.clock+dt);
  if(!this.short&&Math.floor(this.clock/60)>Math.floor(old/60)&&this.cap-this.clock>12){this.p.checkpoint=60*Math.floor(this.clock/60);this.onSave()}
  let pace=this.bossSpawn?5.6:7.5+.4*this.zone+1.32*Math.cos(this.t*.37)+Math.sin(this.t*.092);
  this.s+=dt*pace*(1-.91*Math.sin(PI*this.slowGate/2.2));
  this.world.update(this.s,this.t,this.kick);
  this.kick*=Math.exp(-dt*15);this.recoil*=Math.exp(-dt*13);this.passKick*=Math.exp(-dt*6);
  for(let k of ['inv','slow','charge','fireDelay','passDelay','weakGift','blast','titleT','intro'])timer(this,k,dt);
  if(this.won>=0){this.won-=dt;if(this.won<=0){this.mode='won';this.onEnd(true);return}}
  if(this.won<0){updateEvents(this,dt);this.planWaves(dt)}
  const rate=[2.5,12,4][['bell','citrus','bulb'].indexOf(this.p.kit[0])];
  this.earn+=dt*(1+.2*this.p.seeds[0])*(this.p.item==='water'?1.5:1);
  if(this.earn>rate){this.sound.fx('dew');this.earn-=rate;this.gain(this.p.kit[0]==='citrus'?4:1)}
  for(let i=this.enemies.length-1;i>=0;i--){
   let e=this.enemies[i];this.logic(e,dt);this.pose(e,dt);
   if(e.dead&&e.fall>(e.crash?1.46:.86)){this.remove(e);this.enemies.splice(i,1)}
   if(this.mode!=='live')return;
  }
  for(const b of this.projectiles){
   if(b.gone)continue;b.age+=dt*(this.slow>0?.15:1);
   if(b.age<0)continue;
   const t=b.progress=b.age/b.duration;
   fly(b,t);
   if(t>=1){b.gone=true;this.hit()}
  }
  this.projectiles=this.projectiles.filter(b=>!b.gone);
  this.rush=this.press?Math.min(3.5,this.rush+dt):0;
  if(this.press)this.fire();if(this.passDelay<=0&&this.won<0)this.secondary();
  this.sound.music(this.t,this.bossSpawn,this.zone,pace,this.s)
 }
}
