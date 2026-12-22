import {records,renderTrack} from './score.js';
import {soundBuffer,shots} from './foley.js';
export {records};
const weights={hover:.6,hit:.86,weak:.88,lotus:.84,lily:.87,break:.9,combo:.87,dew:.75,alarm:.72,road:.072,engine:.072,bow:.86,pomegranate:.92,ice:.72,vine:.73,click:.9,win:1.04};
const cooldown={hit:.06,weak:.105,break:.095,chain:.175,alarm:.4,combo:.66,hover:.086,ice:.24,vine:.3,counter:.14,dew:.3};
const duckTimes={wave:.46,boss:.96,armor:.32,victory:1.45,combo:.23,hurt:.35,win:1.15,lose:1.1};
export class Sound{
 constructor(){
  this.ctx=null;this.enabled=true;this.vol={music:72,fx:76};this.lock=-1;this.auto=7;this.view='home';
  this.cache=new Map();this.voices={};this.last={};this.cur=-1;this.waiting=-1;this.speed=0;this.bump=-1;
  try{
   this.enabled=localStorage.getItem('rail-audio')!=='off';
   for(const k of Object.keys(this.vol)){const v=localStorage.getItem('garden-'+k);if(v!==null&&+v>=0&&+v<=100)this.vol[k]=+v}
  }catch{}
 }
 get at(){return this.offline?this.demoAt||0:this.ctx?.currentTime||0}
 get index(){return this.lock<0?this.auto:this.lock}
 amp(dest,level=1){const n=this.ctx.createGain();n.gain.value=level;n.connect(dest);return n}
 start(offline=null){
  if(!window.AudioContext)return;
  if(!this.ctx){
   const c=this.ctx=offline||new AudioContext({latencyHint:'interactive'});this.offline=!!offline;
   const comp=c.createDynamicsCompressor();comp.threshold.value=-10;comp.knee.value=7;comp.ratio.value=7;comp.attack.value=.004;comp.release.value=.16;
   comp.connect(c.destination);
   this.gain=this.amp(comp,0);this.song=this.amp(this.gain,0);this.duck=this.amp(this.song);this.sfx=this.amp(this.gain,0);this.motor=this.amp(this.sfx,0);
   const delay=c.createDelay(.2);delay.delayTime.value=.091;
   const filter=c.createBiquadFilter();filter.frequency.value=3960;
   this.send=this.amp(delay,.087);delay.connect(filter).connect(this.sfx);
   const feedback=this.amp(delay,.182);filter.connect(feedback);
   this.update();
   for(const k of ['road','engine']){
    const node=c.createBufferSource();node.buffer=soundBuffer(c,k);node.loop=true;
    node.connect(this.amp(this.motor,weights[k]));node.start(0);this[k]=node
   }
   if(!this.offline){
    try{
     const source='const render='+renderTrack.toString()+';onmessage=({data:[i,bpm]})=>{const [l,r]=render(i,bpm);postMessage({i,l,r},[l.buffer,r.buffer])}';
     const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
     this.worker=new Worker(url);URL.revokeObjectURL(url);
     this.worker.onmessage=({data:{i,l,r}})=>this.ready(i,l,r);
     this.worker.onerror=e=>{this.worker.terminate();this.worker=null;this.waiting=-1;this.tune()}
    }catch{}
   }
   this.tune()
  }
  if(!this.offline&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
 }
 update(){
  if(!this.ctx)return;
  const t=this.at,bg=this.view==='pause'?.46:['win','lose'].includes(this.view)?.56:1;
  this.gain.gain.setTargetAtTime(this.enabled&&(!document.hidden||this.offline)?.88:0,t,.016);
  this.song.gain.setTargetAtTime(this.vol.music*.0093*bg,t,.067);
  this.sfx.gain.setTargetAtTime(this.vol.fx*.0095,t,.024);
  this.motor.gain.setTargetAtTime(this.view==='game'?1:0,t,.09);
 }
 toggle(){
  this.start();this.enabled=!this.enabled;this.update();this.tune();
  try{localStorage.setItem('rail-audio',this.enabled?'on':'off')}catch{}
 }
 volume(k,v){this.vol[k]=Math.max(0,Math.min(100,v));this.update();this.tune();try{localStorage.setItem('garden-'+k,this.vol[k])}catch{}}
 scene(next,zone=0,boss=false){
  this.view=next;
  if(['home','shop','win','lose'].includes(next))this.auto=7;
  if(next==='game')this.auto=boss?6:zone;
  this.update();this.tune()
 }
 select(i){this.lock=i;this.fx('dial');this.tune()}
 tune(){
  if(!this.ctx||!this.enabled||!this.vol.music)return;
  const i=this.index;
  if(this.cur===i)return;
  if(this.cache.has(i)){this.spin(i);return}
  if(this.waiting>=0)return;
  this.waiting=i;const bpm=records[i][2];
  if(this.worker)this.worker.postMessage([i,bpm]);
  else if(this.offline)this.ready(i,...renderTrack(i,bpm));
  else setTimeout(()=>this.ready(i,...renderTrack(i,bpm)),0)
 }
 ready(i,l,r){
  const a=this.ctx.createBuffer(2,l.length,24000);a.copyToChannel(l,0);a.copyToChannel(r,1);this.cache.set(i,a);
  while(this.cache.size>3)this.cache.delete(this.cache.keys().next().value);
  this.waiting=-1;this.tune()
 }
 spin(i){
  const t=this.at,fade=this.source?.46:.16;
  if(this.source){
   this.fade.gain.cancelAndHoldAtTime(t);this.fade.gain.linearRampToValueAtTime(0,t+fade);this.source.stop(t+fade+.012)
  }
  const s=this.source=this.ctx.createBufferSource();s.buffer=this.cache.get(i);s.loop=true;
  this.cache.delete(i);this.cache.set(i,s.buffer);
  this.fade=this.amp(this.duck,0);s.connect(this.fade);this.fade.gain.setValueAtTime(0,t);this.fade.gain.linearRampToValueAtTime(1,t+fade);
  s.start(t);this.cur=i
 }
 fx(name,id,x=800){
  if(!this.ctx||!this.enabled||!this.vol.fx)return;
  const t=this.at,k=name==='shot'?(shots.includes(id)?id:'bow'):name;
  if(t-(this.last[k]??-10)<(cooldown[k]||.031))return;
  this.last[k]=t;
  const vary=name==='shot'||['hit','weak','break','chain','bump'].includes(k);
  const variant=vary?Math.floor(Math.random()*3):0,key=k+variant;
  const src=this.ctx.createBufferSource();src.buffer=this.voices[key]??=soundBuffer(this.ctx,k,variant);
  src.playbackRate.value=vary?.961+Math.random()*.085:k==='combo'?Math.min(1.5,1+((id||3)-3)*.025):1;
  const pan=this.ctx.createStereoPanner();pan.pan.value=Math.max(-.8,Math.min(.8,(x-800)/870))*(name==='shot'?.22:.87);
  const g=this.amp(this.sfx,(weights[k]||1)*(name==='shot'?.91:1));src.connect(pan).connect(g);
  if(!['click','hover','hit','dew','bump'].includes(k))g.connect(this.send);
  src.start(t);
  if(duckTimes[k]){
   const f=this.duck.gain;f.cancelAndHoldAtTime(t);f.setTargetAtTime(k==='combo'?.87:.62,t,.022);f.setTargetAtTime(1,t+duckTimes[k],.155)
  }
 }
 music(t,boss,zone=0,pace=8,travel=0){
  const next=boss?6:zone;
  if(this.auto!==next){this.auto=next;this.tune()}
  if(!this.ctx||!this.enabled)return;
  const now=this.at;
  if(now>=(this.driveAt||0)){
   const ratio=.78+pace*.048+Math.cos(t*2.32)*.024;
   this.engine.playbackRate.setTargetAtTime(ratio,now,.13);this.road.playbackRate.setTargetAtTime(.41+pace*.075,now,.19);
   this.driveAt=now+.078
  }
  const b=Math.floor((travel+17)/42.7);
  if(b!==this.bump){if(b>0)this.fx('bump');this.bump=b}
 }
}
