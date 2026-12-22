import {chromium} from 'playwright-core';
import {build} from 'esbuild';
import {writeFileSync,mkdirSync} from 'node:fs';
mkdirSync('arcade',{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await browser.newPage();p.on('console',m=>console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log(e.message));
 const b=await build({entryPoints:['audio.js'],write:false,bundle:true,minify:true,format:'iife',globalName:'api'});await p.addScriptTag({content:b.outputFiles[0].text});
 for(const k of ['solo','drive','combo','full','cut','shot']){
 let audio=await p.evaluate(async k=>{
  const s=new api.Sound(),duration=6; s.auto=0;s.view='game';if(k==='solo')s.vol.fx=0;if(k==='drive')s.vol.music=0;
  if(k==='cut')s.auto=7;
  s.start(new OfflineAudioContext(2,44100*duration,44100));s.scene('game',0,false);
  for(let i=0;i<350;i++){
   s.demoAt=i/60;
   if(['full','cut','shot'].includes(k)&&i%15===0)s.fx('shot','bow',600);
   if(['combo','full','cut'].includes(k)&&i%64===0)s.fx('combo',8,1000);
   if(['full','cut'].includes(k)&&i%22===0){s.fx('weak',null,580);s.fx('break',null,580)}
   s.music(s.demoAt,false,0,8,110+8*s.demoAt);
   if(k==='cut'&&i===240)s.scene('game',3,false)
  }
  let buf=await s.ctx.startRendering();
  const l=buf.getChannelData(0),r=buf.getChannelData(1),v=new Int16Array(l.length*2);
  for(let i=0;i<l.length;i++){v[i*2]=l[i]*32767;v[i*2+1]=r[i]*32767}
  let pcm='',data=new Uint8Array(v.buffer);for(let i=0;i<data.length;i+=32768)pcm+=String.fromCharCode(...data.subarray(i,i+32768));
  console.log(k,s.cur,s.song.gain.value,s.duck.gain.value,s.fade?.gain.value,s.gain.gain.value,s.motor.gain.value);
  return btoa(pcm)
 },k);
 writeFileSync('arcade/'+k+'.pcm',Buffer.from(audio,'base64'))
 }
}finally{await browser.close()}
