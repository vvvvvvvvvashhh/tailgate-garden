// Real exported files, separate browser context. LAB flag is stripped from release.
import {chromium} from 'playwright-core';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync,mkdirSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const result=process.env.QA||'checks';mkdirSync(result,{recursive:true});
const edge=!!process.env.EDGE;
let browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(edge?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'C:/Program Files/Google/Chrome/Application/chrome.exe'),headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const p=await browser.newPage({viewport:{width:+process.env.W||1280,height:Math.round((+process.env.W||1280)*9/16)}});
let errors=[],req=[];p.on('pageerror',e=>errors.push('js '+e.message.slice(0,170)));p.on('request',r=>{if(r.url().startsWith('http'))req.push(r.url().slice(0,90))});p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))});
const release=process.argv.includes('release'),run=process.argv.includes('tour'),test=process.argv.includes('test');
let report={errors,req,edge,release,run,test};
const shot=async n=>p.screenshot({path:result+'/'+n+'.png'});
const click=s=>p.locator('[data-act='+s+']').click({timeout:4500});
const url=pathToFileURL(path.resolve(release?'../开始游戏.html':'_test.html')).href;
try{
 const st=Date.now();await p.goto(url);await p.waitForFunction(()=>window.done,null,{timeout:60000});report.loadMs=Date.now()-st;
 if(!release)report.load=await p.evaluate(()=>({count:Object.keys(lab.models).length,issues:lab.issues,thumbs:Object.keys(lab.thumbnails).length}));
 await shot('garage');
 if(run){
 for(const difficulty of (process.env.DIFF||'1').split(',').map(Number)){
 const stats=await p.evaluate(({difficulty,acc,bare})=>{
  const res=[];const {chase:a,play,initial,screen}=lab;
  let n=2121;const r=()=>((n=Math.imul(n,48271)>>>0)%100000)/100000;
  const step=.05;
  let profile=initial('tour',0,difficulty),failures=0;
  for(let level=0;level<18;level++){
   profile.level=level;profile.checkpoint=0;profile.hp=3;profile.money=Math.max(profile.money,24);
   play(profile);
   let start=a.p.kills,old=a.p.hp,repairs=0,injury=0,shots=0,t=0,prev=null;
   const seen=new Set();const col=new Set();let reaction=0,pick=0;
   const delay=acc==='perfect'?.05:acc==='casual'?.45:.285;
   const mode=acc==='perfect'?0:acc==='casual'?1:.56;
   while(a.mode==='live'&&t<530){
    a.press=false;
    for(let e of a.enemies)seen.add(e.id);
    const b=a.projectiles.find(s=>!s.gone&&s.age>=0&&s.progress>.15);
    const e=b||a.enemies.filter(e=>!e.dead&&e.visibility).sort((u,v)=>u.d-v.d)[0];
    if(e&&prev!==e){reaction=t+delay;prev=e}
    if(e&&t>=reaction){
     a.press=true;
     if(t>pick){
      const weak=e.boss||r()>mode;
      a.attackX=(b?b.x:weak?e.wx:e.x)+mode*(r()-.5)*71;
      a.attackY=(b?b.y:weak?e.wy:e.sy)+mode*(r()-.5)*61;
      pick=t+.094;
     }
     if(a.fireDelay<=step)shots++;
    }
    if(a.p.hp<old)injury++;
    if(!bare&&a.p.hp<3&&a.p.money>=20){a.repair();repairs++}
    old=a.p.hp;
    a.tick(step);t+=step;
    a.fx.lines.length=a.fx.words.length=a.fx.particles.length=0;
   }
   if(a.p.hp<old)injury++;let lost=a.mode!=='won';failures+=+lost;
   res.push({level:level+1,ok:!lost,seconds:+t.toFixed(1),shots,injury,repairs,kills:a.p.kills-start,seen:[...seen],hp:a.p.hp});
   profile=JSON.parse(JSON.stringify(a.p));if(profile.mode!=='tour')throw Error('unexpected mode');
  }
  return {res,seconds:Math.round(res.reduce((s,l)=>s+l.seconds,0)),failures,repairs:res.reduce((s,l)=>s+l.repairs,0),injury:res.reduce((s,l)=>s+l.injury,0),kills:res.reduce((s,l)=>s+l.kills,0)}
 },{difficulty,bare:!!process.env.BARE,acc:process.env.ACC||'normal'});
 report['tour'+difficulty]=stats;console.log(difficulty,stats.seconds,stats.failures,stats.injury,stats.repairs,stats.kills,stats.res.map(i=>i.seconds).join(' '));
 }
 }
 if(test){
 if(run)await p.evaluate(()=>lab.home());
 await click('book');for(let k of [0,1,2,3,4,5]){await click('tab'+k);if(k===0||k===4)await shot('album'+k);await click('next');await click('prev')}await click('back');
 await click('settings');await click('diff1');await click('back');await click('route');await click('zone2');await click('slot1');await shot('loadout');await click('equip-iris');await click('home');
 await click('new');await click('drive');await p.mouse.move(656,276);await p.mouse.down();await p.waitForTimeout(1560);await p.mouse.up();
 await p.keyboard.press('Space');await p.keyboard.press('Escape');assert(await p.locator('[data-act=resume]').isVisible());await shot('pause');await click('resume');await p.waitForTimeout(370);await shot('live');
 await p.keyboard.press('p');await click('home');await click('continue');await p.waitForTimeout(250);await p.reload();await p.waitForFunction(()=>window.done,null,{timeout:48000});assert(await p.locator('[data-act=continue]').isVisible());await click('continue');
 }
 if(process.argv.includes('perf')){
 if(!release)await p.evaluate(()=>{lab.play(lab.initial('dash',0,1));let a=lab.chase;for(let i=0;i<5;i++)a.spawn(['cart','shield','skater','mower','paper'][i],i*1.44-2.88,14+2*i)});
 const perf=await p.evaluate(async()=>{
 const delay=[];let t=performance.now();for(let i=0;i<125;i++){let t2=await new Promise(r=>requestAnimationFrame(r));if(i>4)delay.push(t2-t);t=t2}return {fps:1000*delay.length/delay.reduce((a,b)=>a+b),p95:delay.sort((x,y)=>x-y)[Math.floor(delay.length*.95)],size:[document.querySelector('#view').width,document.querySelector('#view').height]}});
 console.log(perf);report.perf=perf;await shot('liveperf')
 }
 if(process.argv.includes('scenes')){
 for(let i=0;i<6;i++){
 await p.evaluate(i=>{let {play,initial,chase:a}=lab;let data=initial('single',i*3,1);data.kit=[['bell','bow','ice'],['citrus','pomegranate','dandelion'],['bulb','lotus','trap'],['bell','iris','whip'],['citrus','capsule','vine'],['bell','lily','vane']][i];play(data);a.intro=0;a.next=60;
 const types=[['shield','skater','cart','paper'],['bale','stilts','basket','spring'],['fridge','cart','horn','tape'],['hose','ski','float','parasol'],['flag','drum','magic','kite'],['lantern','pots','arrows','wrench']][i];a.s=100+i*20;
 for(let k=0;k<4;k++)a.spawn(types[k],[-2.61,2.7,.14,2.03][k],[7.3,7.9,11.8,17][k]);
 a.attackX=770;a.attackY=376;
 },i);
 await p.waitForTimeout(185);await shot('zone'+i);
 await p.evaluate(i=>{let {play,initial,chase:a}=lab;let data=initial('dash',i*3,1);play(data);a.next=999;a.clock=a.cap;a.intro=0;a.s=147;for(let k=0;k<37;k++)a.tick(.05);a.titleT=0;},i);
 await p.waitForTimeout(170);await shot('boss'+i)
 }
 }
 if(errors.length||req.length)throw Error('error or external request');
}finally{console.log('verified',report.loadMs,report.load,errors.slice(0,6),req.length);writeFileSync(result+'/report.json',JSON.stringify(report,null,2));await browser.close()}
