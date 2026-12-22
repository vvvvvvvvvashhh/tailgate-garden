// Browser smoke test for the actual, locally copied premiere folder. No network.
import {chromium} from 'playwright-core';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import {readFileSync,existsSync} from 'node:fs';
import {byId} from './timeline.js';
import assert from 'node:assert/strict';
const here=fileURLToPath(new URL('.',import.meta.url));process.chdir(here);
const trial=process.argv.includes('trial'),edge=process.argv.includes('edge'),playthrough=process.argv.includes('watch');
const tag=(trial?'trial':'premiere')+(edge?'-edge':'');
const file=path.resolve(trial?'temp/tryout':'../../trailer','放映厅.html');
const runner=edge?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await chromium.launch({...(edge?{channel:'msedge'}:{executablePath:process.env.CHROME_PATH||runner}),headless:true,args:['--mute-audio','--force-color-profile=srgb','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const page=await browser.newPage({viewport:{width:1500,height:950}});
page.setDefaultTimeout(12000);
const errors=[],external=[];
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
const check=async(label)=>{
 const d=await page.evaluate(()=>{
  const v=document.querySelector('video'),get=n=>document.getElementById(n),rect=v.getBoundingClientRect();
  return {time:v.currentTime,dur:v.duration,w:v.videoWidth,h:v.videoHeight,err:v.error?.message,paused:v.paused,
   ready:v.readyState,mode:get('lite').getAttribute('aria-pressed')==='true'?'lite':'master',
   audio:!get('score').paused,active:document.querySelector('.still.current b')?.innerText,
   scroll:document.documentElement.scrollWidth-innerWidth,stage:[rect.width,rect.height],visible:!get('issue').hidden}
 });
 console.log(label,JSON.stringify(d));assert.ok(!d.err&&!d.visible);assert.ok(Math.abs(d.stage[0]-d.stage[1]*16/9)<1);assert.equal(d.scroll,0);return d
};
try{
 await page.goto(pathToFileURL(file).href,{waitUntil:'load'});
 await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
 const ready=await check(tag);
 assert.equal(ready.w,1920);assert.equal(ready.h,1080);
 assert.ok(Math.abs(ready.dur-(trial?650:5000)/60)<.002);
 const photos=await page.evaluate(()=>[...document.querySelectorAll('#reel img')].map(im=>[im.naturalWidth,im.naturalHeight]));
 assert.equal(photos.length,12);assert.ok(photos.every(q=>q[0]===1920&&q[1]===1080));console.log('Images',photos.length);
 for(const [w,h] of [[1500,950],[1366,768],[1024,738],[820,1180],[393,852],[320,690]]){
  await page.setViewportSize({width:w,height:h});await check('viewport-'+w);
  if([1500,1366,393].includes(w))await page.screenshot({path:'review/'+tag+'-'+w+'.jpg',quality:94,fullPage:w!==1366,animations:'disabled'})
 }
 await page.setViewportSize({width:1440,height:870});
 await page.click('#start');await page.waitForFunction(()=>document.querySelector('video').currentTime>.25);
 await check('started');
 if(playthrough){
  await page.waitForFunction(()=>document.querySelector('video').ended,null,{timeout:105000});
  const stats=await page.evaluate(()=>{const v=document.querySelector('video'),q=v.getVideoPlaybackQuality();return {total:q.totalVideoFrames,dropped:q.droppedVideoFrames,corrupted:q.corruptedVideoFrames,end:v.currentTime}});
  console.log('Continuous playback',JSON.stringify(stats));assert.equal(stats.corrupted,0);assert.ok(stats.total>=4999);await page.click('#start')
 }
 const n=trial?2.25:54.13;
 await page.evaluate(t=>{let v=document.querySelector('video');v.pause();v.currentTime=t},n);
 await page.waitForFunction(()=>!document.querySelector('video').seeking);
 await page.click('#lite');await page.waitForFunction(t=>{const v=document.querySelector('video');return v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-t)<.045&&v.currentSrc.includes('Lite')},n);
 const lite=await check('kept-paused');assert.equal(lite.mode,'lite');assert.ok(lite.paused);
 async function inspectFrame(rate,act,delta){
  const index=await page.evaluate(r=>Math.floor(document.querySelector('video').currentTime*r+.0002),rate);
  await act();
  await page.waitForFunction(({r,i})=>{const v=document.querySelector('video');return !v.seeking&&v.paused&&v.readyState>=2&&Math.abs(v.currentTime*r-i-.5)<.002},{r:rate,i:index+delta});
  const value=await page.locator('#clock').innerText();const n=index+delta;
  const tc=[Math.floor(n/60/rate),Math.floor(n/rate)%60,n%rate].map(v=>String(v).padStart(2,'0')).join(':');
  assert.equal(value,tc);console.log('Stepped',rate,tc)
 }
 await inspectFrame(30,()=>page.click('#nextFrame'),1);
 await inspectFrame(30,()=>page.click('#prevFrame'),-1);
 await page.evaluate(()=>document.querySelector('video').play());
 await page.waitForFunction(t=>document.querySelector('video').currentTime>t+.13,n);
 const before=await page.evaluate(()=>document.querySelector('video').currentTime);
 await page.click('#master');await page.waitForFunction(t=>{const v=document.querySelector('video');return !v.paused&&v.readyState>=2&&v.currentSrc.includes('1080p60')&&v.currentTime>t},before);
 const linked=await check('kept-playing');assert.ok(linked.time-before<1);
 await page.evaluate(()=>document.querySelector('video').pause());
 await inspectFrame(60,()=>page.keyboard.press('Period'),1);
 await inspectFrame(60,()=>page.keyboard.press('Comma'),-1);
 await page.click('#song');await page.waitForFunction(()=>document.querySelector('audio').currentTime>.11);
 const music=await check('listening');assert.ok(music.paused&&music.audio);
 await page.click('#stills');await page.locator('.still').nth(7).click();
 assert.ok(await page.locator('dialog').isVisible());await page.keyboard.press('ArrowRight');
 assert.ok((await page.locator('#name').innerText()).includes('冰墙'));
 await page.click('#back');assert.ok((await page.locator('#name').innerText()).includes('雨夜'));
 await page.keyboard.press('Escape');assert.ok(!await page.locator('dialog').isVisible());
 await page.click('#chapter');await page.locator('.still').nth(1).click();
 await page.waitForFunction(()=>{let v=document.querySelector('video');return v.currentTime>8.8&&!v.paused});
 const cue=await check('chapter');assert.equal(cue.active,'02');assert.ok(!cue.audio);
 await page.click('#song');
 if(!trial){
  await page.click('#storm');
  await page.waitForFunction(()=>{let v=document.querySelector('video');return v.currentTime>46.72&&v.currentTime<48&&!v.paused});
  const storm=await check('storm');assert.equal(storm.active,'08');
  // Downloaded films ship without the render cache. Chapter starts use 60 fps.
  const chapters='dew swarm bristles kettle boost swell fiesta brake flood charge wish title'.split(' ');
  const data=existsSync('build/photo-index.json') ? JSON.parse(readFileSync('build/photo-index.json','utf8')) : chapters.map(id=>[byId[id].start*2]);
  for(const i of [2,3,4,5,6,8,9,10,11]){
   await page.locator('.still').nth(i).click();
   await page.waitForFunction(when=>{const v=document.querySelector('video');return !v.paused&&!v.seeking&&v.currentTime>=when+.02&&v.currentTime<=when+1},data[i][0]/60);
   const sel=await check('cue '+(i+1)); assert.equal(parseInt(sel.active),i+1)
  }
 }
 await page.click('#start');await page.waitForFunction(()=>document.querySelector('video').currentTime<2);
 const fullscreen=await page.evaluate(async()=>{const v=document.querySelector('video');await v.requestFullscreen();const fs=document.fullscreenElement===v;await document.exitFullscreen();v.pause();return fs});
 assert.ok(fullscreen);console.log('Fullscreen',fullscreen);
 await page.setViewportSize({width:393,height:852});
 await page.click(trial?'#start':'#storm');await page.waitForFunction(t=>{const v=document.querySelector('video');return !v.paused&&!v.seeking&&v.currentTime>t&&v.readyState>=3},trial?.07:46.78);
 const mobile=await check('mobile-play');if(!trial)assert.equal(mobile.active,'08');
 await page.evaluate(()=>document.querySelector('video').pause());
 await page.setViewportSize({width:320,height:678});await check('paused narrow');
 if(!trial){
  const [p]=await Promise.all([page.waitForEvent('popup'),page.click('#spot')]);
  await p.waitForFunction(()=>document.querySelector('video')?.duration===30);
  console.log('Short',await p.evaluate(()=>document.querySelector('video').duration));await p.close()
 }
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 console.log('OK',browser.version(),tag)
}finally{if(errors.length)console.log('Errors',errors);await browser.close()}
