import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {writeFileSync,mkdirSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const release=process.argv.includes('release'),dir=release?'radioRelease':'radioTest';mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const r={songs:[],errors:[],requests:[],release};let p;
try{
 p=await browser.newPage({viewport:{width:1440,height:810}});
 p.on('pageerror',e=>r.errors.push(e.message.slice(0,160)));p.on('console',m=>{if(m.type()==='error')r.errors.push(m.text().slice(0,200))});p.on('request',x=>{if(x.url().startsWith('http'))r.requests.push(x.url().slice(0,95))});
 await p.addInitScript(()=>{
  window.stats=[];
  const act=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){if(this.loop&&this.buffer?.numberOfChannels===2){const b=this.buffer;window.stats.push([b.duration,this.context.state,Math.abs(b.getChannelData(0)[0]-b.getChannelData(0).at(-1)),Math.abs(b.getChannelData(1)[0]-b.getChannelData(1).at(-1))])}return act.apply(this,args)};
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dest,...opt){if(dest instanceof AudioDestinationNode){
   window.meter=dest.context.createAnalyser();meter.fftSize=8192;connect.call(this,meter)
  }return connect.call(this,dest,...opt)}
 });
 await p.goto(pathToFileURL(process.cwd()+(release?'/../开始游戏.html':'/_test.html')).href);
 await p.waitForFunction(()=>window.done,null,{timeout:50000});
 const click=s=>p.locator('[data-act="'+s+'"]').click({timeout:5000}),shot=name=>p.screenshot({path:dir+'/'+name+'.png'});
 const wait=async n=>await p.waitForFunction(n=>stats.length>=n,n,{timeout:7000});
 const rms=async()=>await p.evaluate(()=>{let arr=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(arr);return +Math.sqrt(arr.reduce((s,x)=>s+x*x,0)/arr.length).toFixed(4)});
 await click('radio');await wait(1);await shot('garage');
 let n=1;
 for(const i of [0,1,2,3,4,5,6,7]){
  await click('song'+i);await wait(++n);await p.waitForTimeout(586);
  const title=await p.locator('.tuner h3').innerText();
  const info=await p.evaluate(()=>stats.at(-1)),level=await rms();assert(level>.012,JSON.stringify([i,info,level]));
  assert(info[0]>49&&info[0]<=80&&info[2]<.001&&info[3]<.001);r.songs.push({title,info,level});
  if(i===3)await shot('waves');
 }
 await click('mute');await p.waitForTimeout(403);assert((await rms())<.001);await click('mute');
 for(const [k,value] of [['music',61],['fx',76]])await p.locator('[data-level="'+k+'"]').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},value);
 await click('auto');await click('back');await click('dash');await click('drive');await wait(++n);
 await p.keyboard.press('n');await wait(++n);await p.keyboard.press('Shift+n');await wait(++n);
 await p.keyboard.press('p');await click('radio');await click('song5');await wait(++n);await p.keyboard.press('Escape');await click('resume');
 await p.keyboard.press('Shift+n');await wait(++n);
 if(!release){
  await p.evaluate(()=>{const a=lab.chase;a.clock=a.cap;a.next=999;a.nextRound=999;a.pending.length=0;for(const e of a.enemies)e.dead=true});
  await p.waitForFunction(()=>lab.audio.cur===6,null,{timeout:7000});r.boss=true;
  r.cache=await p.evaluate(()=>lab.audio.cache.size);assert(r.cache<=3);await shot('alert')
 }
 await p.reload();await p.waitForFunction(()=>window.done,null,{timeout:50000});await click('radio');
 assert.equal(await p.locator('[data-level=music]').inputValue(),'61');r.saved=true;
 assert.equal(r.errors.length,0);assert.equal(r.requests.length,0);r.ok=true
}finally{console.log(JSON.stringify(r));writeFileSync(dir+'/report.json',JSON.stringify(r,null,2));await browser.close()}
