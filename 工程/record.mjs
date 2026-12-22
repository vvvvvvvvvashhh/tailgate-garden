// Scripted input, rendered by the actual Three.js game one frame at a time.
import {chromium} from 'playwright-core';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {writeFileSync,mkdirSync} from 'node:fs';
import {once} from 'node:events';
const width=+(process.env.W||1920),fps=30,preview=!!process.env.PRE;
const mix=!!process.env.MIX;const dir=mix?'film/mix':preview?'film/draft':'film/arcade';
mkdirSync(dir,{recursive:true});
const film='film/arcade/立体声母版.mp4';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const p=await browser.newPage({viewport:{width,height:width*9/16}});
p.on('pageerror',e=>console.log('ERROR',e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))});
const shots=[
 [0,7,100,['bell','bow','ice'],['shield','skater','cart','paper','mower']],
 [1,5,115,['citrus','pomegranate','dandelion'],['stilts','basket','bale','spring']],
 [3,6,157,['bell','lotus','trap'],['ski','hose','float','parasol']],
 [4,5,178,['citrus','capsule','vine'],['flag','drum','magic','kite']],
 [5,7,202,['bell','bow','ice'],['lantern','pots','arrows','wrench']],
 [0,10,95,['bell','bow','ice'],['boss1']]
];
const len=shots.reduce((n,r)=>n+r[1],0);
let encoder;
try{
 await p.goto(pathToFileURL(path.resolve('_test.html')).href+'?record');
 await p.waitForFunction(()=>window.done,null,{timeout:60000});
 await p.evaluate(s=>{
  lab.audio.start(new OfflineAudioContext(2,44100*s,44100));lab.audio.enabled=true;
  lab.film=0;
 },len);
 if(mix)await p.evaluate(()=>lab.onlyAudio=true);
 if(!preview&&!mix)encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-codec:v','mjpeg','-framerate',String(fps),'-i','pipe:0','-c:v','libx264','-threads','5','-crf','16','-pix_fmt','yuv420p','-preset','fast',dir+'/view.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true});
 for(const [index,scene] of shots.entries()){
  const [z,n]=scene;
  await p.evaluate(([z,seconds,d,kit,foes])=>{
   const {chase:a,play,initial}=lab;
   let boss=foes[0]==='boss1';const data=initial('single',z*3+(boss?2:0),1);data.kit=kit;
   play(data);a.intro=z===0&&!boss?2.15:0;a.s=d;a.next=100;a.world.update(a.s,0);a.press=false;
   if(boss){a.clock=a.cap;a.next=999;a.nextRound=999;a.nextBerry=999;for(let i=0;i<71;i++)a.tick(1/60);a.titleT=2.3}
   else{
    const lanes=[-2.64,2.65,.07,1.85,-2.57],ranges=[8.4,9.18,12.88,18,19.4];
    foes.forEach((id,i)=>a.spawn(id,lanes[i],ranges[i]));
    for(let j=0;j<10;j++)a.pending.push({id:foes[(j+2)%foes.length],delay:1.18+.655*j,lane:[.81,-3,2.7,.17][j%4],depth:16+j%4});
   }
   lab.target=null;lab.hold=0;lab.age=0;lab.step(0)
  },scene);
  for(let i=0;i<n*fps;i++){
   await p.evaluate(({index,i})=>{
    const {chase:a,audio}=lab;
    for(let j=0;j<2;j++){
     audio.demoAt=lab.film;lab.film+=1/60;lab.age+=1/60;
     const b=a.projectiles.find(p=>p.progress>.21&&p.progress<1&&!p.gone);
     let e=b||a.enemies.filter(e=>e.visibility&&!e.dead&&e.d<23).sort((m,n)=>m.d-n.d)[0];
     if(lab.target!==e){lab.target=e;lab.hold=lab.age+(b?.18:.32)}
     let f=e?(b?b.x:e.wx):800,g=e?(b?b.y:e.wy):387;
     const rest=index===0?1.34:.68;
     if(lab.age<rest&&!a.bossSpawn){f=800+45*Math.cos(lab.age*3);g=363+25*Math.sin(lab.age*3)}
     a.attackX+=(f-a.attackX)*.257;a.attackY+=(g-a.attackY)*.257;
     a.press=!!e&&lab.age>lab.hold&&lab.age>rest+.19;
     if(i===108&&j===0&&index===4)a.special();
     if(!lab.onlyAudio||i%6===0)lab.step(1/60);else a.tick(1/60)
    }
   },{index,i});
   if((preview||mix)&&![2,23,46,62,79,97,112,138,n*fps-1].includes(i))continue;
   const file=await p.screenshot({type:'jpeg',quality:96,timeout:30000});
   if([2,23,62,97,n*fps-1].includes(i))writeFileSync(dir+'/'+index+'-'+i+'.jpg',file);
   if(encoder&&!encoder.stdin.write(file))await once(encoder.stdin,'drain')
  }
  console.log('shot',index,await p.evaluate(()=>[lab.screen(),lab.chase.p.kills,lab.chase.p.hp]))
 }
 if(encoder){
   encoder.stdin.end();const [exit]=await once(encoder,'close');if(exit)throw Error('encoder error '+exit);
 }
 if(encoder||mix){
   let pcm=await p.evaluate(async()=>{
    const mixed=await lab.audio.ctx.startRendering(),data=mixed.getChannelData(0),right=mixed.getChannelData(1);
    const out=new Int16Array(data.length*2);
    for(let i=0;i<data.length;i++){
     out[2*i]=Math.min(32767,Math.max(-32767,Math.round(32767*data[i])));
     out[2*i+1]=Math.min(32767,Math.max(-32767,Math.round(32767*right[i])))
    }
    let b='',a=new Uint8Array(out.buffer);
    for(let i=0;i<a.length;i+=32768)b+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(b)
   });
   writeFileSync(dir+'/audio.pcm',Buffer.from(pcm,'base64'));
   if(mix){console.log('mix OK');}else{
   const proc=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',dir+'/view.mp4','-f','s16le','-ar','44100','-ac','2','-i',dir+'/audio.pcm','-c:v','libx264','-threads','6','-crf','21','-maxrate','14M','-bufsize','20M','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-af','alimiter=limit=0.90:level=0,afade=t=out:st='+(len-.5)+':d=0.5','-movflags','+faststart',film],{stdio:'inherit',windowsHide:true});
   if((await once(proc,'close'))[0])throw Error('mux failed')
   const share=spawn('ffmpeg',['-v','error','-y','-i',dir+'/view.mp4','-i',film,'-map','0:v:0','-map','1:a:0','-c:a','copy','-c:v','libx264','-crf','24','-maxrate','5200k','-bufsize','9000k','-preset','medium','-threads','6','-pix_fmt','yuv420p','-movflags','+faststart','../车尾花园_实机演示.mp4'],{stdio:'inherit',windowsHide:true});
   if((await once(share,'close'))[0])throw Error('video export failed')
   }
 }
}finally{if(encoder&&!encoder.killed)encoder.kill();await browser.close()}
