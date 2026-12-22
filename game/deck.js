import {Sound,records} from './audio.js';
import {flora,districts} from './catalog.js';
const $=s=>document.getElementById(s),music=new Sound();
music.enabled=true;music.vol.music=0;music.vol.fx=78;
let index=0,playing=false,repeat=false,origin=0,current=null,meter=null;
const clock=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
const scenes=[...districts.map(d=>d[0]),'首领追击','车库与补给'];
const nums=n=>String(n).padStart(2,'0');
$('songs').innerHTML=records.map(([t,g,b,c],i)=>'<button data-i="'+i+'" style="--tint:'+c+'"><em>'+nums(i+1)+'</em><b>'+t+'</b><span>'+g+'</span><time>'+clock(Math.round(7680/b))+'</time></button>').join('');
const plants=flora.filter(f=>f.slot===1);
const glyph=f=>'<svg viewBox="0 0 100 100" aria-hidden="true">'+f.sil.split(';').map(s=>{if(s.startsWith('M'))return '<path d="'+s+'"/>';const [x,y,r]=s.trim().split(' ');return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'}).join('')+'</svg>';
$('plants').innerHTML=plants.map((p,i)=>'<button title="'+p.desc+'" data-note="'+p.id+'" style="--tint:'+records[(i+1)%8][3]+'">'+glyph(p)+p.name+'</button>').join('');
const hits={hit:'击中',weak:'弱点',combo:'连击',chain:'连环撞',counter:'拦截',ice:'冰刺',vine:'藤鞭',repair:'修车',wave:'震退',armor:'破甲',boss:'首领来袭',victory:'首领击破'};
$('sfx').innerHTML=Object.entries(hits).map(([k,v])=>'<button data-note="'+k+'">'+v+'</button>').join('');
let volume=70;
function init(){
 music.start();
 if(!meter){meter=music.ctx.createAnalyser();meter.fftSize=1024;meter.smoothingTimeConstant=.72;music.gain.connect(meter)}
}
function paint(){
 const [title,genre,bpm,c]=records[index];
 document.documentElement.style.setProperty('--vinyl',c);
 document.body.classList.toggle('run',playing);
 $('status').textContent=!playing?'待机':music.cur===index?'播放中':'装片中';
 $('track').textContent=title;$('scene').textContent=scenes[index];$('bpm').textContent=genre+'  /  '+bpm+' BPM';
 $('no').textContent=nums(index+1);
 $('duration').textContent=clock(Math.round(7680/bpm));
 $('play').innerText=playing?'Ⅱ':'▶';$('play').setAttribute('aria-label',playing?'暂停音乐':'播放音乐');
 $('mode').innerText=repeat?'单曲循环':'顺序播放';
 for(const el of $('songs').children){el.classList.toggle('chosen',+el.dataset.i===index);el.setAttribute('aria-pressed',+el.dataset.i===index)}
}
function tune(i){
 index=(i+8)%8;music.lock=index;playing=true;music.vol.music=volume;init();music.update();music.tune();music.source?.playbackRate.setTargetAtTime(1,music.at,.008);paint()
}
function toggle(){
 if(!playing){if(music.ctx&&music.cur===index&&music.source){playing=true;music.vol.music=volume;music.update();music.source.playbackRate.setTargetAtTime(1,music.at,.008);paint()}else tune(index)}
 else{playing=false;music.vol.music=0;music.update();music.source?.playbackRate.setTargetAtTime(0,music.at,.026);paint()}
}
$('play').onclick=toggle;$('previous').onclick=()=>tune(index-1);$('next').onclick=()=>tune(index+1);
$('mode').onclick=()=>{repeat=!repeat;paint()};
$('volume').oninput=e=>{volume=+e.target.value;if(playing){music.vol.music=volume;music.tune();music.update()}};
$('fxvol').oninput=e=>{music.vol.fx=+e.target.value;music.update()};
document.onclick=e=>{
 const key=e.target.closest('button');if(!key)return;
 if(key.dataset.i!==undefined)tune(+key.dataset.i);
 if(key.dataset.note){
  init();const id=key.dataset.note;
  if(plants.some(p=>p.id===id))music.fx('shot',id);
  else music.fx(id,id==='combo'?6:null);
  key.animate([{transform:'translateY(4px) scale(.96)',background:'#fdb82a'},{transform:'none'}],{duration:225});
  $('name').textContent=key.textContent
 }
};
document.onkeydown=e=>{
 if(e.target.matches('input')||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')tune(index+(e.key==='ArrowLeft'?-1:1));
 if(/^[0-9]$/.test(e.key))$('plants').children[(Number(e.key)+9)%10].click()
};
document.onvisibilitychange=()=>music.update();
const bins=new Uint8Array(512),g=$('wave').getContext('2d');
let last=0,position=0;
function tick(){
 if(meter){
  meter.getByteFrequencyData(bins);
  if(music.source!==current){current=music.source;origin=music.at;position=0;paint()}
  const now=music.at;
  if(current&&music.cur===index&&playing){
   position+=Math.min(Math.max(0,now-Math.max(origin,last)),1);
   if(position>=current.buffer.duration-.04){
    if(repeat)position=Math.max(0,position-current.buffer.duration);
    else tune(index+1)
   }
  }
  last=now;
 }
 $('progress').style.width=(100*position/(7680/records[index][2]))+'%';$('clock').textContent=clock(position);
 g.clearRect(0,0,600,100);for(let i=0;i<60;i++){
  const level=bins[1+Math.floor(256*(i/60)**2)]/255;
  g.fillStyle=level>.7?'#ffdb55':'#91f0ac';
  for(let n=0;n<=level*11;n++)g.fillRect(10*i+1,94-8*n,7,5)
 }
 requestAnimationFrame(tick)
}
paint();tick();
