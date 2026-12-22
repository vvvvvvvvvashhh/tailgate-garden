import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {writeFileSync,mkdirSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const dir='campaign';mkdirSync(dir,{recursive:true});
let report={errors:[],requests:[]};
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
const p=await browser.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>report.errors.push(e.message.slice(0,200)));p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,180))});
p.on('request',r=>{if(/^https?:/.test(r.url()))report.requests.push(r.url().slice(0,120))});
await p.goto(pathToFileURL(path.resolve('_test.html')).href+'?record');await p.waitForFunction(()=>window.done,null,{timeout:60000});
await p.evaluate(()=>{
 const {audio,action,screen,chase:a}=lab;
 audio.start=()=>{}; // Skip audio only in accelerated simulations.
 const click=lab.click=id=>{
  const btn=document.querySelector('[data-act="'+id+'"]');
  if(!btn||btn.disabled)throw Error(screen()+' -> '+id);
  btn.click()
 };
 click('settings');click('diff1');click('back');click('new');
 lab.stats={legs:[],seen:new Set(),kits:new Set()};
 let s=953451;
 lab.rand=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
});
for(let i=0;i<18;i++){
 let success=await p.evaluate(index=>{
 const {chase:a,screen,click,rand,stats}=lab;
 if(screen()!=='shop'||a.p.level!==index)throw Error('shop '+index);
 const plants=['bell citrus bulb','bow pomegranate lotus iris capsule maple pumpkin cane lily saw','ice dandelion whip vine sticky vane mine trap'].map(k=>k.split(' '));
 const kit=plants.map(pool=>pool[index%pool.length]);kit.forEach((id,slot)=>{click('slot'+slot);click('equip-'+id);stats.kits.add(id)});
 if(index>0){
  for(const slot of [1,2,0]){
   const tag='up'+slot;
   if(document.querySelector('[data-act='+tag+']:not(:disabled)')){click(tag);break}
  }
  const entry=document.querySelector('[data-act^="buy-"]:not(:disabled)');entry?.click()
 }
 const before=JSON.parse(JSON.stringify(a.p));
 click('drive');
 if(a.p.kit.join()!==kit.join())throw Error('equipped kit');
 let t=0,damage=0,repair=0,wave=0,inputs=0,old=null,cool=0,last=0,checkpoints=[];
 for(;t<460&&a.mode==='live';t+=.05){
   const seen=a.enemies.filter(e=>!e.dead&&e.visibility);
   for(let e of seen)stats.seen.add(e.id);
   let bullet=a.projectiles.find(b=>b.progress>.14&&!b.gone&&b.age>0);
   let e=bullet||a.fruit||seen.sort((e,f)=>e.d-f.d)[0];
   if(old!==e){cool=t+.31+rand()*.19;old=e}
   a.press=!!e&&t>=cool;
   if(a.press&&t>last){
    const weak=e.boss||rand()<.48;
    a.attackX=(e===a.fruit||e===bullet?e.x:weak?e.wx:e.x)+(rand()-.5)*60;
    a.attackY=(e===a.fruit||e===bullet?e.y:weak?e.wy:e.sy)+(rand()-.5)*56;
    last=t+.112;inputs++
   }
   if(a.p.hp<3&&a.p.money>=20){a.repair();repair++}
   if(a.blast<=0&&a.p.money>=12&&seen.filter(e=>e.d<7).length>=2){a.special();wave++}
   let hp=a.p.hp,cp=a.p.checkpoint;
   a.tick(.05);
   if(a.p.hp<hp)damage++;
   if(a.p.checkpoint>cp)checkpoints.push(a.p.checkpoint);

   a.fx.words.length=a.fx.particles.length=a.fx.lines.length=a.fx.rings.length=0
 }
 stats.legs.push({level:index+1,kit,item:before.item,rank:before.seeds,seconds:+t.toFixed(2),kills:a.p.kills-before.kills,stars:a.p.stars-before.stars,damage,repair,wave,hp:a.p.hp,checkpoints,inputs,screen:screen()});
 return screen()===(index===17?'win':'shop')
 },i);
 if(!success){report.partial=await p.evaluate(()=>lab.stats.legs);throw Error('failed leg '+(i+1))}
 if([0,6,13,17].includes(i))await p.screenshot({path:dir+'/leg'+(i+1)+'.png'})
}
report.route=await p.evaluate(()=>{
 const {chase:a,stats}=lab;
 return {legs:stats.legs,enemies:[...stats.seen],plants:[...stats.kits],seconds:a.p.elapsed,kills:a.p.kills,stars:a.p.stars,berries:a.p.berries,score:a.p.score,win:lab.screen()==='win',saveCleared:!JSON.parse(localStorage.getItem('tail-garden-v1-save'))}
});
console.log(report.route.seconds,report.route.kills,report.route.stars,report.route.berries,report.route.enemies.length,report.route.plants.length);
assert.equal(report.route.enemies.length,30);assert.equal(report.route.plants.length,21);assert(report.route.seconds>3600&&report.route.saveCleared&&report.route.win);
report.failureCheck=await p.evaluate(()=>{
 const {chase:a,click,screen}=lab;click('home');click('new');click('drive');
 let t=0;while(a.mode==='live'&&t<100){a.tick(.05);t+=.05}if(screen()!=='lose')throw Error('expected defeat screen');
 click('easy');if(screen()!=='game'||a.p.hp!==3||a.p.diff!==0)throw Error('restore failed');
 return {lostAfter:t,easyRetry:true}
});
assert.equal(report.errors.length,0);assert.equal(report.requests.length,0)
}finally{writeFileSync(dir+'/journey.json',JSON.stringify(report,null,2));console.log(report.errors,report.partial?.at(-1));await browser.close()}
