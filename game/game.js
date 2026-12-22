import * as T from 'three';
import {loadSurfaces,pipeline} from './lighting.js';let post;
import {preload,models,names,copy,issues} from './assets.js';
import {patio,cockpit,clamp,PI} from './world.js';
import {Effects} from './fx.js';
import {Sound,records} from './audio.js';
import {Chase} from './combat.js';
import {flora,items,districts} from './catalog.js';
import {roster} from './roster.js';
import {initial,findPlant,findMob,zoneOf,roads,lifeWords,draft} from './plan.js';

const $=x=>document.getElementById(x);
const frame=$('frame'),ui=$('interface'),hud=$('hud'),audio=new Sound(),paint=new Effects($('fx').getContext('2d'));
const q=new URLSearchParams(location.search);
const key='tail-garden-v1';
const copyObj=a=>JSON.parse(JSON.stringify(a));
const memory={};
function read(n,d){try{return JSON.parse(localStorage.getItem(key+n))??d}catch{return memory[n]??d}}
function write(n,v){memory[n]=copyObj(v);try{localStorage.setItem(key+n,JSON.stringify(v));return true}catch{return false}}
const index=[roster.slice(0,24),roster.slice(24),flora.slice(0,3),flora.slice(3,13),flora.slice(13),items];
const slots=['花露','主射','自动'];
const modes=['追兵','首领','产露','主武器','被动','道具'];
const colors=['#aae1a2','#ffc779','#ffaca2','#8be2e4','#ffc465','#c9bdff'];
let renderer,world,dock,chase,screen='boot',homeSave=null,backup=null,high=read('-high',0),setting=read('-diff',1),highQ=read('-quality',true),htmlSaved=true;
let calm=read('-calm',false);
let elapsed=0,last=0,hover=null,tab=0,selected=0,returnScreen='home',shopSlot=-1,preparing=false,rotation=0,albumView=null,showcase=[],busy=false,portraitMenu=false;
const thumbnails={},labels={'tour':'环镇长途','dash':'闪电巡游','single':'街区挑战'};
const btn=(id,t,cls='',small='',lock=false)=>'<button data-act="'+id+'" class="btn '+cls+'" '+(lock?'disabled':'')+'>'+t+(small?'<small>'+small+'</small>':'')+'</button>';
const row=(...s)=>'<div class="row">'+s.join('')+'</div>';
const panel=(t,body,kind='')=>'<div class="veil"><section class="panel '+kind+'">'+(t?'<h2>'+t+'</h2>':'')+body+'</section></div>';
const fmt=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const pretty=n=>n.toLocaleString('zh-CN');
const img=i=>'<img draggable="false" alt="" src="'+(thumbnails[i]||'data:image/gif;base64,R0lGODlhAQABAAAAACw=')+'">';
const sfx=(name)=>audio.fx(name);
function stopInput(){if(chase)chase.press=false}
function set(next,html=''){
 screen=next;audio.scene(next,chase?.zone,chase?.bossSpawn);const play=screen==='game';stopInput();ui.innerHTML=html;hud.hidden=!play;frame.classList.toggle('play',play);if(!play)paint.clear();
}
function save(p=chase.p,rest=false){
 backup=copyObj(p);
 if(p.mode==='tour'){homeSave={p:copyObj(p),rest};htmlSaved=write('-save',homeSave)}
}
function recover(){let v=read('-save',null);if(v&&v.p&&v.p.level>=0&&v.p.level<18&&v.p.kit?.every(n=>findPlant(n))&&v.p.mode==='tour')homeSave=v}
function stageLight(z){world.setZone(z,z===0?0:1)}
function home(){
 if(!showcase.length){
  chase.reset(initial());chase.mode='idle';
  showcase=[chase.spawn('skater',.29,7.79),chase.spawn('shield',2.79,6.77),chase.spawn('cart',-1.39,11.1),chase.spawn('mower',-3,18),chase.spawn('paper',1.4,15)];
  stageLight(0);chase.s=100
 }
 const has=homeSave&&homeSave.p;
 const nav=has?btn('continue','继续旅程','go','第 '+(homeSave.p.level+1)+' 段')+btn('new','新的旅程','mint','约 70 分钟'):btn('new','出发！','go','环镇长途');
 set('home','<div class="startScreen"><div class="brand">'+[...'车尾花园'].map(s=>'<strong data-s="'+s+'">'+s+'</strong>').join('')+'<small>回家大作战</small></div>'+
 '<div class="startNav">'+nav+btn('dash','闪电巡游',has?'':'mint','六区速玩')+'<div class="pair">'+btn('route','选街区')+btn('book','花园图鉴')+'</div></div><div class="tools">'+btn('radio','♫ 兜风电台','mint')+btn('help','玩法')+btn('settings','设置')+btn('full','全屏')+'</div>'+
 '<div class="startHint">'+(high?'最高分　'+pretty(high)+'　　　':'')+'按住左键连射　·　右键震退　·　Q 修车</div></div>')
}
function route(){
 set('route',panel('这一趟去哪儿？','<div class="choices route">'+districts.map((d,i)=>'<button class="choice" data-act="zone'+i+'" style="background:linear-gradient(160deg,#fff9df,'+colors[i]+')"><i>0'+(i+1)+'</i><b>'+d[0]+'</b><em>'+roster[24+i].name+'</em></button>').join('')+'</div><p class="sub">每区三段，含一场首领战。街区挑战保留长途进度。</p>'+row(btn('home','回车库'),btn('difficulty','难度　'+lifeWords[setting],'mint')),'shelf'))
}
function radio(from){
 if(from!=='radio')returnScreen=from;
 const id=audio.index,[title,style,bpm,tint]=records[id];
 const trackList=records.map(([name,genre,speed,tone],i)=>'<button type="button" class="track '+(id===i?'playing':'')+'" style="--disc:'+tone+'" aria-pressed="'+(i===id)+'" data-act="song'+i+'"><i>0'+(i+1)+'</i><b>'+name+'</b><span>'+genre+'</span></button>').join('');
 const knobs=['music','fx'].map((key,i)=>'<label>'+(i?'音效':'音乐')+'<input type="range" min="0" max="100" value="'+audio.vol[key]+'" data-level="'+key+'"><output>'+audio.vol[key]+'</output></label>').join('');
 const display='<div class="tuner '+(audio.enabled&&audio.vol.music?'':'quiet')+'" style="--vinyl:'+tint+';--pulse:'+(60/bpm)+'s"><div class="now"><strong>兜风电台</strong><span>'+(!audio.enabled?'静音':!audio.vol.music?'音乐已关闭':audio.lock<0?'跟随街区':'单曲循环')+'</span></div><div class="deck"><div class="blackdisc"><i>✿</i></div><div class="spectrum">'+Array.from({length:19},(_,i)=>'<i style="--h:'+(19+Math.floor(72*Math.abs(Math.cos(i*4.94+i*i*.21))))+'%;--d:'+(-i*.069)+'s"></i>').join('')+'</div></div><h3>'+title+'</h3><p>'+style+'　/　'+bpm+' BPM</p><div class="levels">'+knobs+'</div></div>';
 set('radio',panel('','<div class="jukebox">'+display+'<div class="tracklist">'+trackList+'</div></div>'+row(btn('auto','跟随街区',audio.lock<0?'mint':''),btn('mute',audio.enabled?'静音':'开启声音'),btn('back','返回','go')),'receiver'))
}
function options(from){
 if(from!=='settings')returnScreen=from;
 set('settings',panel('驾驶设置',row(btn('sound',audio.enabled?'声音开':'声音关',audio.enabled?'mint':''),btn('quality',highQ?'精细画面':'流畅画面'),btn('calm',calm?'轻微颠簸':'真实颠簸'),btn('full','全屏'))+'<hr><p>下次出发的难度</p>'+row(...lifeWords.map((s,i)=>btn('diff'+i,s,i===setting?'on':'')))+'<p class="sub">长途进度保存在本机的当前浏览器内。每分钟和补给时自动记录。</p>'+row(btn('back','返回','go'))))
}
function help(from){
 returnScreen=from;set('help',panel('守住你的车尾','<div class="help">'+[
 ['按住左键　主射','皮卡自动前进。打中金圈弱点伤害更高。射击草莓可获得速射、花露或定身。购物车和轮滑追兵会失控横撞。'],
 ['右键或空格　震退','消耗 12 滴花露，把围上来的追兵推开并清掉投掷物。触屏用右下按钮。'],
 ['Q 或点左盆　修车','左盆自动产露。用 20 滴恢复一格车况。追兵撞上车尾或飞弹砸中会扣一格。'],
 ['右盆　自动防守','右盆会自行出手。补给时免费换植物，花露可以强化盆位或买一件随行道具。'],
 ['先打飞弹　再打首领','空中带白圈的球可以射掉。首领出现时先打两侧亮环，再集中火力攻击中间。'],
 ['Esc　暂停','N 切歌，Shift + N 恢复跟随街区。M 静音，F 全屏。暂停时可以打开兜风电台。']
 ].map(([a,b])=>'<p><b>'+a+'</b>'+b+'</p>').join('')+'</div>'+row(btn('back','知道了','go')),'shelf'))
}
function back(){
 switch(returnScreen){case 'pause':pause();break;case 'route':route();break;case 'shop':shop();break;default:home()}
}
function pause(){
 if(screen!=='game'&&screen!=='pause'&&returnScreen!=='pause')return;
 const p=chase.p;
 set('pause',panel('歇一会儿','<span class="punch">'+districts[zoneOf(p)][0]+'　/　'+roads[p.level][1]+'</span><p>'+fmt(chase.clock)+' / '+fmt(chase.cap)+'　　　'+pretty(p.score)+' 分　　'+p.kills+' 次击倒</p><p class="sub">'+p.kit.map(i=>findPlant(i).name).join('　·　')+'</p>'+row(btn('resume','继续','go'),btn('help','玩法'),btn('settings','设置'),btn('book','图鉴'))+row(btn('radio','♫ 兜风电台','mint'),btn('retry','重试检查点'),btn('home','回车库'))+'<p class="sub">'+(p.mode!=='tour'?'当前为单独挑战，回车库将结束本次挑战。':htmlSaved?'已记住最近的检查点。':'浏览器存储不可用，关掉窗口后进度将丢失。')+'</p>'))
}
function book(from){
 if(from!=='book'){returnScreen=from;tab=0;selected=0}
 const list=index[tab],o=list[selected];
 set('book',panel('',row(...modes.map((n,i)=>btn('tab'+i,n,i===tab?'mint':'')))+
 '<div class="bookview"><div id="focusArt"></div><div><div class="chip">'+(o.chapter?districts[o.chapter-1][0]:o.cost?o.cost+' 滴花露':slots[o.slot])+'　/　'+o.shape+'</div><h3>'+o.name+'</h3><p>'+(o.action||o.desc)+'</p><p>'+(o.solution||'')+'</p></div></div>'+
 '<div class="album">'+list.map((n,i)=>'<button aria-label="'+n.name+'" class="'+(i===selected?'is':'')+'" data-act="look'+i+'">'+img(n.id)+'</button>').join('')+'</div>'+row(btn('prev','上一件'),btn('back','返回','go'),btn('next','下一件')),'shelf'));
 const node=$('focusArt');let i=document.createElement('canvas');i.width=i.height=420;i.style='width:100%;height:100%';node.append(i);albumView={id:o.id,ctx:i.getContext('2d')};rotation=0
}
function setDiff(i){setting=i;write('-diff',i)}
function stats(){const p=chase.p;return '<div class="stats">'+[['积分',pretty(p.score)],['击倒',p.kills],['最高连击',p.best],['弱点命中',p.weak],['用时',fmt(p.elapsed)],['挑战成功',p.stars||0]].map(([t,v])=>'<div>'+t+'<b>'+v+'</b></div>').join('')+'</div>'}
function end(win){
 const p=chase.p;stopInput();
 if(!win){sfx('lose');set('lose',panel('抛锚啦！','<p>先打车轮和闪光处。被围住时，用右键震退。</p>'+stats()+row(btn('retry','从检查点再来','go'),btn('easy','降低难度重试','mint','',p.diff===0),btn('home','回车库'))));return}
 sfx('win');const z=zoneOf(p),next=p.level+(p.mode==='dash'?3:1);
 const done=next>=18||(p.mode==='single'&&p.level%3===2);
 if(done){
  if(p.score>high){high=p.score;write('-high',high)}
  if(p.mode==='tour'){homeSave=null;write('-save',null)}
  set('win',panel(z===5?'全镇开花了！':'穿过了'+districts[z][0]+'！','<span class="punch">'+labels[p.mode]+'　·　'+lifeWords[p.diff]+'</span><p>'+(z===5?'水塔的花洒终于转动了。隔壁奶奶还没想起来，自己为什么穿着轮滑鞋。':'花车开出了街口，下一趟要去哪里？')+'</p>'+stats()+row(btn('home','回车库'),btn('again','再来一趟','go'))));return
 }
 p.level=next;p.checkpoint=0;p.item='';p.hp=Math.min(3,p.hp+1);p.money=Math.min(99,p.money+10);preparing=false;shopSlot=-1;save(p,true);shop();
}
function newTrip(mode,level=0){
 preparing=true;showcase=[];chase.reset(initial(mode,level,setting));chase.mode='garage';shopSlot=-1;shop()
}
function shop(){
 const p=chase.p,z=zoneOf(p),r=roads[p.level];
 const top='<div class="shopHead"><h2>'+(preparing?'装好三盆再出发':'路边补给')+'</h2><span>'+districts[z][0]+'　/　'+r[1]+'</span><span>花露 '+p.money+'</span></div>';
 const sub='<div class="noteRow"><b>'+lifeWords[p.diff]+'</b> · '+(preparing?'先选植物，开车后右盆会自动防守。':r[3])+'</div>';
 if(shopSlot>=0){
  const choices=flora.filter(o=>o.slot===shopSlot);
  set('shop',panel('',top+'<p class="sub">点击直接换盆，已强化的等级会保留。</p><div class="choices">'+choices.map(o=>'<button class="choice '+(p.kit[shopSlot]===o.id?'selected':'')+'" data-act="equip-'+o.id+'">'+img(o.id)+'<span><b>'+o.name+'</b><em>'+o.desc+'</em></span></button>').join('')+'</div>'+row(btn('slots','完成','go')),'shelf'));return
 }
 let slotsHtml='<div class="choices">'+p.kit.map((id,i)=>'<button class="choice" data-act="slot'+i+'">'+img(id)+'<span><small>'+slots[i]+'　Lv.'+(p.seeds[i]+1)+'</small><b>'+findPlant(id).name+'</b><em>点击换盆</em></span></button>').join('')+'</div>';
 let cost=i=>26+p.seeds[i]*13;
 let upgrades='<div class="shopLine">'+slots.map((n,i)=>btn('up'+i,p.seeds[i]===3?'已满级':n+'强化　'+cost(i)+' 滴','', '',p.seeds[i]===3||p.money<cost(i))).join('')+'</div>';
 let offers=draft(p);if(p.level>0&&p.hp<3&&!offers.some(o=>o.id==='patch'))offers[offers[0].id==='toolbox'?2:0]=items[0];
 let shoplist='<div class="choices">'+offers.map(o=>'<button class="choice '+(p.item===o.id?'selected':'')+'" data-act="buy-'+o.id+'" '+(p.money<o.cost||p.item||p.hp>=3&&['patch','toolbox'].includes(o.id)?'disabled':'')+'>'+img(o.id)+'<span><b>'+o.name+'</b><small>'+o.cost+' 滴</small><em>'+o.desc+'</em></span></button>').join('')+'</div>';
 const h=top+sub+'<hr>'+slotsHtml+(preparing?'':upgrades)+'<hr>'+
  (preparing?'<p>按住左键连射　·　右键用 12 滴震退　·　Q 用 20 滴修车</p><p class="sub">'+(p.mode==='tour'&&homeSave?'出发后将覆盖原来的长途进度。':'完成限时挑战奖励 8 滴花露和速射。长途每分钟自动记录。')+'</p>':'<div class="noteRow">'+(p.item?'已带上 '+items.find(i=>i.id===p.item).name:'任选一件随行道具，也可存下花露直接启程')+'</div>'+shoplist)+
  row(btn('home','回车库'),btn('book','查图鉴'),btn('drive',preparing?'出发！':'继续上路','go','Enter'));
 set('shop',panel('',h,'shelf'))
}
function shopAction(id){
 let p=chase.p;
 if(id==='slots')shopSlot=-1;
 if(/^slot\d/.test(id))shopSlot=+id[4];
 if(id.startsWith('equip-')){p.kit[shopSlot]=id.slice(6);shopSlot=-1}
 if(/^up\d/.test(id)){let i=+id[2];let cost=26+p.seeds[i]*13;if(p.money>=cost&&p.seeds[i]<3){p.money-=cost;p.seeds[i]++;sfx('power')}}
 if(id.startsWith('buy-')){let o=items.find(n=>n.id===id.slice(4));if(o&&p.money>=o.cost&&!p.item&&!(p.hp>=3&&['patch','toolbox'].includes(o.id))){
   p.money-=o.cost;p.item=o.id;sfx('power');if(o.id==='patch')p.hp=Math.min(3,p.hp+1);if(o.id==='toolbox')p.hp=3
 }}
 if(!preparing)save(p,true);
 shop()
}
function resume(){set('game');last=performance.now();busy=false;frame.focus({preventScroll:true})}
function play(p){
 showcase=[];preparing=false;stopInput();sfx('go');chase.reset(copyObj(p));save(chase.p);resume();hudUpdate(true)
}
function retry(easy=false){let p=copyObj(backup||initial());p.hp=3;p.money=Math.max(p.money,24);if(easy)p.diff=Math.max(0,p.diff-1);play(p)}
function action(id){
 audio.start();sfx('click');const from=screen;
 switch(id){
  case 'radio':radio(from);break;
  case 'mute':audio.toggle();radio('radio');break;
  case 'auto':audio.select(-1);radio('radio');break;
  case 'new':newTrip('tour');break;case 'dash':newTrip('dash');break;
  case 'drive':play(chase.p);break;case 'continue':if(homeSave){if(homeSave.rest){showcase=[];preparing=false;shopSlot=-1;chase.reset(copyObj(homeSave.p));chase.mode='garage';shop()}else play(homeSave.p)}break;
  case 'again':newTrip(chase.p.mode,chase.p.mode==='single'?zoneOf(chase.p)*3:0);break;
  case 'retry':case 'easy':retry(id==='easy');break;case 'resume':resume();break;
  case 'back':back();break;case 'home':home();break;case 'help':help(from);break;case 'settings':options(from);break;
  case 'route':route();break;case 'difficulty':setDiff((setting+1)%3);route();break;case 'book':book(from);break;
  case 'sound':audio.toggle();options('settings');break;
  case 'calm':calm=!calm;write('-calm',calm);options('settings');break;
  case 'quality':highQ=!highQ;write('-quality',highQ);resize();options('settings');break;
  case 'full':if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{});break;
  case 'prev':case 'next':{const size=index[tab].length;selected=(selected+size+(id==='prev'?-1:1))%size;book('book');break}
  default:
   if(id.startsWith('song')){if(!audio.enabled)audio.toggle();if(!audio.vol.music)audio.volume('music',50);audio.select(+id[4]);radio('radio')}
   else if(id.startsWith('tab')){tab=+id[3];selected=0;book('book')}
   else if(id.startsWith('look')){selected=+id.slice(4);book('book')}
   else if(id.startsWith('zone'))newTrip('single',+id[4]*3);
   else if(id.startsWith('diff')){setDiff(+id[4]);options('settings')}
   else if(screen==='shop')shopAction(id)
 }
}
function resize(){
 const w=Math.round(Math.max(640,Math.min(frame.clientWidth*devicePixelRatio,highQ?1920:1152)));
 renderer.setSize(w,Math.round(w*9/16),false);renderer.shadowMap.enabled=highQ;post?.init(highQ);busy=false
}
let oldHp=-1,oldDew=-1;
function hudUpdate(force=false){
 const p=chase.p;
 if(force||p.hp!==oldHp){oldHp=p.hp;document.querySelectorAll('.heart').forEach((n,i)=>n.style.opacity=p.hp>i?1:.18)}
 if(force||p.money!==oldDew){oldDew=p.money;$('dew').textContent=p.money}
 if(paint.pulse){let n=$(paint.pulse==='dew'?'nectar':'truck');n.animate([{scale:1},{scale:1.15},{scale:1}],{duration:260});paint.pulse=''}
}
function point(e){
 let r=frame.getBoundingClientRect();let x=(e.clientX-r.x)*1600/r.width,y=(e.clientY-r.y)*900/r.height;
 chase.attackX=clamp(x,0,1600);chase.attackY=clamp(y,0,900)
}
function controls(){
 ui.addEventListener('pointerover',e=>{if(e.target.closest('button:not(:disabled)')&&!e.relatedTarget?.closest?.('button')&&screen!=='game')sfx('hover')});
 ui.addEventListener('input',e=>{
  const el=e.target,k=el.dataset.level;if(!k)return;audio.start();audio.volume(k,+el.value);el.nextElementSibling.textContent=el.value;
  const box=ui.querySelector('.tuner');if(box){box.classList.toggle('quiet',!audio.enabled||!audio.vol.music);box.querySelector('.now span').textContent=!audio.enabled?'静音':!audio.vol.music?'音乐已关闭':audio.lock<0?'跟随街区':'单曲循环'}
 });
 ui.addEventListener('change',e=>{if(e.target.dataset.level==='fx')sfx('repair')});
 ui.addEventListener('click',e=>{let b=e.target.closest('button');if(b&&!b.disabled)action(b.dataset.act)});
 $('menu').title='暂停 · Esc';$('menu').onclick=()=>pause();$('nectar').onclick=()=>chase.repair();
 let wave=document.createElement('button');wave.id='touchWave';wave.className='btn go';wave.textContent='震退';hud.append(wave);wave.onpointerdown=e=>{e.stopPropagation();chase.special()};
 frame.addEventListener('contextmenu',e=>e.preventDefault());
 frame.onpointerdown=e=>{
  if(screen!=='game'||e.target.closest('button,#nectar'))return;
  audio.start();point(e);if(e.button===2){chase.special();return}
  if(e.button!==0)return;
  if(chase.attackX>185&&chase.attackX<490&&chase.attackY>684&&chase.p.hp<3){chase.repair();return}
  frame.setPointerCapture(e.pointerId);chase.press=true;chase.fire()
 };
 frame.onpointermove=e=>{if(screen==='game')point(e)};
 frame.onpointerup=frame.onpointercancel=frame.onlostpointercapture=stopInput;
 window.onblur=()=>{stopInput();if(screen==='game')pause()};
 document.onvisibilitychange=()=>{audio.update();if(document.hidden&&screen==='game')pause();last=performance.now()};
 window.onresize=resize;
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(k==='escape'||k==='p'){if(screen==='game')pause();else if(screen==='pause')resume();else if(screen==='shop'&&shopSlot>=0)shopAction('slots');else if(['book','settings','help','radio'].includes(screen))back();else if(screen==='route')home();return}
  if(k==='m'){audio.toggle();if(screen==='settings')options(screen);if(screen==='radio')radio(screen);if(screen==='game')chase.headline(audio.enabled?'声音已开启':'已静音',1.25);return}
  if(k==='n'&&(screen==='game'||screen==='radio')){audio.start();audio.select(e.shiftKey?-1:(audio.index+1)%records.length);if(screen==='radio')radio(screen);else chase.headline((audio.lock<0?'跟随街区  ':'♫  ')+records[audio.index][0],1.6);return}
  if(k==='f'){action('full');return}
  if(screen==='game'){if(k==='q')chase.repair();if(k===' '){e.preventDefault();chase.special()}}
  if(screen==='book'&&k.startsWith('arrow'))action(k==='arrowleft'?'prev':'next');
  if(k==='enter'&&!e.target.closest('button')){if(screen==='home')action(homeSave?'continue':'new');else if(screen==='shop'&&shopSlot<0)action('drive');else if(screen==='lose')retry();else if(screen==='pause')resume()}
 })
}
const artScene=new T.Scene(),cam=new T.OrthographicCamera(-.69,.69,.69,-.69,.05,12);
let art,backdropId,rt,buf,small;
function icon(id,angle=.25,ctx=null){
 if(!models[id])return;
 if(backdropId!==id){
  if(art)artScene.remove(art);backdropId=id;
  const a=models[id],max=Math.max(1,a.s.x,a.s.z);
  art=copy(id,1/max,id==='mower'&&models.gardener?.34:id==='cart'&&models.courier?2.57:-Math.PI/2);art.position.y=-.46/max;artScene.add(art)
 }
 cam.position.set(Math.sin(angle)*5,1.4,Math.cos(angle)*5);cam.lookAt(0,0,0);
 renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(artScene,cam);renderer.readRenderTargetPixels(rt,0,0,256,256,buf);
 renderer.setRenderTarget(null);renderer.setClearColor(0x9bd8ee,1);
 const data=new ImageData(new Uint8ClampedArray(buf.buffer),256,256);small.getContext('2d').putImageData(data,0,0);
 const cv=ctx?ctx.canvas:document.createElement('canvas');if(!ctx)cv.width=cv.height=136;
 const context=ctx||cv.getContext('2d');context.save();context.clearRect(0,0,cv.width,cv.height);context.translate(0,cv.height);context.scale(1,-1);context.drawImage(small,0,0,cv.width,cv.height);context.restore();if(!ctx)thumbnails[id]=cv.toDataURL()
}
function draw(dt){
 const playing=screen==='game';
 if(screen==='home'){
  chase.s+=dt*3.6;world.update(chase.s,elapsed);
  for(let e of showcase){e.age+=dt;e.step+=dt;chase.pose(e,dt)}
 }
 if(screen==='book'&&albumView){rotation+=dt*.57;icon(albumView.id,rotation,albumView.ctx)}
 if(!playing&&screen!=='home'&&busy)return;
 busy=!playing&&screen!=='home';
 if(playing||screen==='home')chase.vfx.render(chase);
 dock.input.calm=calm;
 dock.input.curve=clamp((world.slope(chase.s+2)-world.slope(chase.s-9))*6,-1,1);
 dock.input.charge=clamp(1-chase.fireDelay/(chase.interval||.21));dock.input.hand=chase.passTarget||0;
 dock.input.dew=clamp(chase.earn/[2.5,12,4][['bell','citrus','bulb'].indexOf(chase.p.kit[0])]);dock.input.hurt=paint.hurt;
 post.draw(world,dock,elapsed,(chase.attackX-800)/800,(chase.attackY-450)/450,chase.recoil,chase.passKick,chase.bob,playing?paint.arcade.boom*(calm?.25:1):0);
 paint.draw(chase,dt,playing);if(playing)hudUpdate()
}
function frameTick(t){
 const dt=Math.max(0,Math.min(.087,(t-last)/1000));last=t;elapsed+=dt;
 if(screen==='game')chase.tick(dt);
 draw(dt);requestAnimationFrame(frameTick)
}
async function boot(){
 renderer=new T.WebGLRenderer({canvas:$('view'),preserveDrawingBuffer:LAB&&q.has('record'),antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.autoClear=false;renderer.shadowMap.type=T.PCFShadowMap;resize();
 await preload((k,n)=>$('count').textContent=Math.round(k/n*90)+'%');
 await loadSurfaces(renderer);post=pipeline(renderer);post.init(highQ);world=patio(renderer);dock=cockpit();
 chase=new Chase(world,dock,audio,paint,end,()=>save());
 let sun=new T.DirectionalLight(0xffeedc,2.42);sun.position.set(4,6,4);
 artScene.add(sun,new T.HemisphereLight(0xfffafa,0xf7dacf,1.8));rt=new T.WebGLRenderTarget(256,256,{samples:2});rt.texture.colorSpace=T.SRGBColorSpace;buf=new Uint8Array(256*256*4);small=document.createElement('canvas');small.width=small.height=256;
 const thumbs=[...roster,...flora,...items];for(let i=0;i<thumbs.length;i++){icon(thumbs[i].id);if(i%10===0){$('count').textContent=Math.round(90+i/7)+'%';await new Promise(resolve=>setTimeout(resolve,0))}}
 recover();controls();home();$('load').hidden=true;last=performance.now();window.done=true;
 if(LAB)window.lab={audio,step(dt){elapsed+=dt;if(screen==='game')chase.tick(dt);draw(dt)},chase,ui,action,models,paint,play,world,dock,renderer,initial,screen:()=>screen,issues,thumbnails,draw,home,save,frameTick};
 if(!LAB||!q.has('record'))requestAnimationFrame(frameTick)
}
boot().catch(error=>{console.error(error);$('load').innerHTML='<b>未能启动，需启用 WebGL 2。</b><span></span>';$('load').lastChild.textContent=error.message})
