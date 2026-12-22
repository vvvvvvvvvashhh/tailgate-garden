import {chromium} from 'playwright-core';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {items} from './catalog.js';
import {draft,initial} from './plan.js';
import {writeFileSync,mkdirSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const dir='extra';mkdirSync(dir,{recursive:true});
const report={errors:[],requests:[]};
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await browser.newPage({viewport:{width:1600,height:900}});
 p.on('pageerror',e=>report.errors.push(e.message.slice(0,300)));p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,340))});
 p.on('request',r=>{if(/^https?:/.test(r.url()))report.requests.push(r.url().slice(0,126))});
 await p.goto(pathToFileURL(path.resolve('_test.html')).href+'?record');await p.waitForFunction(()=>window.done,null,{timeout:60000});
 report.items=await p.evaluate(list=>{
  const {audio,action,chase:a,screen,initial,play}=lab;audio.start=()=>{};
  const press=id=>{const b=document.querySelector('[data-act="'+id+'"]');if(!b||b.disabled)throw Error(id+' disabled');b.click()};
  let verified=[];
  for(const [id,level,cost] of list){
   const save=initial('tour',level-1,1);save.hp=id==='toolbox'||id==='patch'?1:3;save.money=89;play(save);a.clock=a.cap;a.nextRound=9999;a.nextSign=9999;a.nextBerry=9999;
   a.won=.01;a.tick(.05);
   if(screen()!=='shop')throw Error('shop');
   const money=a.p.money;
   press('buy-'+id);
   if(a.p.money!==money-cost||a.p.item!==id)throw Error('failed purchase '+id);
   if((id==='patch'||id==='toolbox')&&a.p.hp!==3)throw Error('repair no effect');
   press('drive');
   if(a.p.item!==id)throw Error('lost '+id);
   verified.push(id)
  }
  return verified
 },items.map(o=>[o.id,Array.from({length:17},(_,i)=>i+1).find(i=>o.id==='patch'||draft(initial('tour',i)).some(k=>k.id===o.id)),o.cost]));
 assert.equal(report.items.length,15);
 report.dash=await p.evaluate(()=>{
  const {audio,action,chase:a,screen,initial,play}=lab;
  action('home');action('dash');let elapsed=[];
  for(let i=0;i<6;i++){
   action('drive');let t=0;
   while(t<130&&a.mode==='live'){
    const b=a.projectiles.find(b=>b.progress>.05&&!b.gone),e=b||a.enemies.filter(e=>e.visibility&&!e.dead).sort((m,n)=>m.d-n.d)[0];
    a.press=!!e;if(e){a.attackX=b?b.x:e.wx;a.attackY=b?b.y:e.wy}
    if(a.p.hp<3&&a.p.money>=20)a.repair();
    a.tick(.04);a.fx.lines.length=a.fx.particles.length=a.fx.rings.length=0;t+=.04
   }
   if(screen()!==(i===5?'win':'shop'))throw Error('dash '+i);
   elapsed.push(+t.toFixed(2))
  }
  return {elapsed,total:a.p.elapsed,kills:a.p.kills,bossWins:elapsed.length}
 });
 report.mode=await p.evaluate(()=>{
  const {action,play,initial,step,screen,renderer,chase:a}=lab;
  action('home');action('settings');action('quality');action('calm');action('back');
  play(initial('tour',16,1));a.clock=59.94;a.s=113;
  for(let i=0;i<44;i++)step(.05);
  let record=JSON.parse(localStorage.getItem('tail-garden-v1-save'));
  if(record?.p.level!==16||record?.p.checkpoint!==60)throw Error('checkpoint');
  return {width:document.querySelector('#view').width,checkpoint:record.p.checkpoint,shadows:renderer.shadowMap.enabled}
 });
 await p.screenshot({path:dir+'/low.png'});
 await p.reload();await p.waitForFunction(()=>window.done,null,{timeout:60000});
 report.resume=await p.evaluate(()=>{
  const {chase:a,action,screen}=lab;action('continue');
  if(a.p.level!==16||a.clock!==60)throw Error('bad resume');
  return [screen(),a.p.level,a.clock]
 });
 await p.keyboard.press('Escape');
 await p.evaluate(()=>{lab.action('settings');lab.action('quality');lab.action('calm');lab.action('back');lab.action('resume');let a=lab.chase;a.nextRound=61;a.next=70;a.s=190;for(let i=0;i<80;i++)lab.step(.05)});
 await p.screenshot({path:dir+'/night.png'});
 await p.evaluate(()=>{let a=lab.chase;a.fruit={age:.2,kind:0,side:1};a.t=4;a.s=116;a.world.gate(116);for(let i=0;i<27;i++)lab.step(.05)});
 await p.screenshot({path:dir+'/gate.png'});
 assert.equal(report.errors.length,0);assert.equal(report.requests.length,0);
 console.log(report)
}finally{writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));await browser.close()}
