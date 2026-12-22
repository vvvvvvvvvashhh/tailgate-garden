import {chromium} from 'playwright-core';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const p=await browser.newPage({viewport:{width:1920,height:1080}});
const errors=[];p.on('pageerror',e=>errors.push(e.message.slice(0,140)));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,220))});
try{
 await p.goto(pathToFileURL(path.resolve('_test.html')).href);
 await p.waitForFunction(()=>window.done,null,{timeout:40000});
 const samples=await p.evaluate(async()=>{
 const {chase:a,renderer,initial,play}=lab;play(initial('tour',16,1));
 let base=performance.now(),t0=base,prev=base,count=0;const list=[],times=[];
 for(;;){
  const now=await new Promise(requestAnimationFrame);
  if(now-base>112000)break;
  count++;times.push(now-prev);prev=now;
  const b=a.projectiles.find(b=>b.progress>.19),e=b||a.fruit||a.enemies.filter(e=>e.visibility&&!e.dead&&e.d<12.8).sort((x,y)=>x.d-y.d)[0];
  if(e){a.attackX=e.wx??e.x;a.attackY=e.wy??e.y}
  a.press=!!e;
  if(a.p.hp<3&&a.p.money>=20)a.repair();
  if(now-t0>=10000){
   const memory=renderer.info.memory;
   const sample={seconds:+a.clock.toFixed(2),mode:a.mode,fps:+(count*1000/(now-t0)).toFixed(2),p95:+times.sort((u,v)=>u-v)[Math.floor(times.length*.95)].toFixed(2),geometries:memory.geometries,textures:memory.textures,programs:renderer.info.programs.length,kills:a.p.kills,hp:a.p.hp};
   list.push(sample);count=0;t0=now;times.length=0
  }
 }
 return list
 });
 console.log(samples.length,samples[0],samples.at(-1),errors);writeFileSync('soak.json',JSON.stringify({samples,errors},null,2))
}finally{await browser.close()}
