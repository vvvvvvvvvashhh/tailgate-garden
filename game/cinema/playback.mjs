// Measure the browser compositor separately from frame-by-frame decoding.
// One local clip at a time, under default playback conditions and at normal speed.
import {chromium} from 'playwright-core';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const directory=fileURLToPath(new URL('.',import.meta.url));process.chdir(directory);
mkdirSync('build',{recursive:true});
const edge=process.argv.includes('edge');
const browser=await chromium.launch({...(edge?{channel:'msedge'}:{executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'}),
 headless:true,args:['--mute-audio','--force-color-profile=srgb','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const page=await browser.newPage({viewport:{width:1520,height:900}});
const log={version:browser.version(),runs:{}};
const url=f=>pathToFileURL(path.resolve('../../trailer',f)).href;
try{
 const trials=process.argv.slice(2).filter(i=>i!=='edge');
 for(const mode of trials.length?trials:['master','lite','storm']){
  console.log(new Date().toISOString(),mode);
  const storm=mode==='storm';
  await page.goto(url(storm?'Tailgate_Garden_Storm_30s.mp4':'放映厅.html'));
  if(mode==='lite')await page.click('#lite');
  await page.waitForFunction(mode=>{const v=document.querySelector('video');return v.readyState>=1&&(mode!=='lite'||v.currentSrc.includes('Lite'))},mode);
  const supported=await page.evaluate(async ({rate,bitrate})=>{
   const {supported,smooth,powerEfficient}=await navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="avc1.64002A"',width:1920,height:1080,bitrate,framerate:rate}});
   return {supported,smooth,powerEfficient}
  },{rate:mode==='lite'?30:60,bitrate:{lite:4600000,storm:16500000,master:25800000}[mode]});
  await page.evaluate(()=>{
   const v=document.querySelector('video');window.meter=[];const base=performance.now();let last=-1;
   window.record=()=>{
    const p=v.getVideoPlaybackQuality(),seconds=v.currentTime;
    if(Math.floor(seconds)===last&&!v.ended)return;last=Math.floor(seconds);
    window.meter.push([+seconds.toFixed(3),p.totalVideoFrames,p.droppedVideoFrames,p.corruptedVideoFrames,+((performance.now()-base)/1000).toFixed(3)])
   };
   v.addEventListener('timeupdate',window.record);v.addEventListener('ended',window.record);
  });
  if(storm)await page.evaluate(()=>document.querySelector('video').play());else await page.click('#start');
  await page.waitForFunction(()=>document.querySelector('video').ended,null,{timeout:105000});
  const lines=await page.evaluate(()=>window.meter);
  const [seconds,total,dropped,corrupted,elapsed]=lines.at(-1);
  const records={seconds,total,dropped,corrupted,elapsed,supported};
  console.log(mode,JSON.stringify(records));
  log.runs[mode]={...records,lines};
  writeFileSync('build/playback-'+(edge?'edge':'chrome')+'-'+(trials.join('-')||'all')+'.json',JSON.stringify(log,null,1));
  assert.equal(corrupted,0);assert.ok(total>={master:4999,lite:2499,storm:1799}[mode]);
 }
}finally{await browser.close()}
