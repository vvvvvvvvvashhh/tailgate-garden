import {studio,frame} from './studio.mjs';
import {cast,crew} from './files.mjs';
import {cuts,byId,byFrame,bosses,track,duration} from './timeline.js';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createWriteStream,readFileSync,writeFileSync,existsSync,mkdirSync,renameSync,statSync,appendFileSync} from 'node:fs';
import path from 'node:path';
const argv=process.argv.slice(2),arg=(n,d)=>argv.find(a=>a.startsWith(n+'='))?.split('=')[1]??d;
const type=argv[0]||'proof',proof=['proof','photo'].includes(type),master=type==='master',fast=type==='animatic';
const names=argv.slice(1).filter(a=>!a.includes('=')).flatMap(s=>s.split(','));
function parseItem(s){
 if(/^\d+-\d+$/.test(s)){const [x,y]=s.split('-').map(Number);return cuts.slice(x,y+1)}
 if(s.startsWith('@'))return track[+s.slice(1)].map(k=>byId[k]);
 if(s==='all')return cuts;
 if(s.startsWith('_'))return cuts.filter(o=>o.area===s.slice(1));
 const key=s.split(':')[0],a=byId[key]||cuts[+key];if(!a)throw Error('Unknown '+s);return [a]
}
const items=names.length?[...new Set(names.flatMap(parseItem))]:cuts;
const reply=+arg('reply',0);if(reply)byId.home.pack=byId.title.pack='friend';
const frameRatio=arg('ratio','16:9')==='scope'?2.4:16/9;
const width=+arg('w',master?1920:type==='photo'?3840:fast?960:1280),height=Math.round(width/frameRatio);
const scale=+arg('scale',master&&width<=1920?.625:1);
const n=+arg('n',proof?type==='photo'?84:6:fast?4:0),fps=+arg('fps',30);
const output=arg('to',proof?type==='photo'?'review/photo':'review/proof':master?'build/fullhd':'build/'+type);
const force=!!Number(arg('force',proof?1:0));
const mirror=+arg('mirror',master||type==='photo'?5:1),shadow=+arg('shadow',master&&width<=1920?3072:master||type==='photo'?4096:width>1100?2048:1536);
const ts=arg('ts','0.06,0.48,0.91').split(',').map(Number),fmt=arg('format',proof?(type==='photo'?'png':'jpg'):'raw');
const dest=s=>path.join(output,s.id+'.mp4');
const progress=path.join(output,'progress.log');
mkdirSync(output,{recursive:true});
const log=(...s)=>{const l=new Date().toISOString().slice(11,19)+' '+s.join(' ');console.log(l);appendFileSync(progress,l+'\n')};
function frames(s){
 const custom=names.find(a=>a.startsWith(s.id+':'))?.split(':').slice(1).map(Number);
 if(proof)return (custom||ts.map(r=>Math.floor(r*s.length))).map(f=>s.start+Math.max(0,Math.min(f,s.length-1)));
 return Array.from({length:s.length*fps/30},(_,i)=>s.start+(i+.5)*(30/fps)-.5);
}
function pipeline(file){
 const raw=['-f','rawvideo','-pix_fmt','rgba','-s:v',width+'x'+height,'-framerate',String(fps),'-i','pipe:0'];
 const crf=arg('crf',master?'10':'15');
 const params=['-hide_banner','-v','error','-y',...raw,'-an','-vf','vflip,scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd,format='+(master?'yuv444p':'yuv420p'),'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset',master?'veryfast':'faster','-crf',crf,'-threads','8','-movflags','+faststart',file];
 const proc=spawn('ffmpeg',params,{stdio:['pipe','ignore','inherit'],windowsHide:true});
 proc.stdin.on('error',e=>log('stdin',e.message));proc.on('error',e=>log('ffmpeg',e.message));
 const closed=new Promise(r=>proc.on('close',x=>r(x)));
 async function push(b){
  if(proc.stdin.destroyed)throw Error('closed');
  if(b.byteLength!==width*height*4)throw Error('short frame '+b.byteLength);
  await new Promise((resolve,reject)=>proc.stdin.write(b,e=>e?reject(e):resolve()))
 }
 async function end(){proc.stdin.end();const code=await closed;if(code)throw Error('Encoder exit '+code)}
 return {push,end,proc}
}
const work=items.filter(s=>proof||force||!existsSync(dest(s)));
const groups=[];
for(const take of work){
 let key=take.area+'-'+(master?Math.floor(take.i/4):0);let list=groups.at(-1);
 if(!list||key!==list.key){list={key,area:take.area,seq:[]};groups.push(list)}
 list.seq.push(take)
}
log('START',type,width,height,fps,'n',n||'auto',work.length,'takes');
async function roll(group){
 const {area,seq}=group;
 const active=s=>seq.some(o=>o.actors.includes(s));
 const selected=cast([...(active('p')?['teal']:[]),...(active('b')?[bosses[area]]:[])],seq.some(o=>o.pack)?crew:[]);
 const cfg={reply,takes:seq.map(s=>s.id),area,w:width,h:height,n,format:fmt,quality:.976,shadow,debug:+arg('debug',0),mirrors:mirror,range:[-148,144],aa:+arg('aa',0),shutterScale:+arg('shutter',fps===60?.61:1),fps:30,puffScale:+arg('v',master||type==='photo'?.836:.522)};
 let encoder,idx;
 const write=frame(output,fmt);
 const onFrame=(id,b)=>proof?write(id,b):encoder.push(b);
 const d=await studio('film.js',cfg,{selected,onFrame});
 log('Ready',group.key,seq.map(s=>s.id).join(' '));
 try{
  for(const cut of seq){
   const id=cut.id,times=frames(cut),path0=path.join(output,id+'.partial.mp4');
   const begin=Date.now(),count=d.count,quality=n||Math.round(cut.samples*scale);
   if(!proof)encoder=pipeline(path0);
   idx=0;
   const batch=proof?1:Math.max(1,Number(arg('batch',5)));
   for(let offset=0;offset<times.length;offset+=batch){
    const work=times.slice(offset,offset+batch).map(f=>({
      id:id+'-'+String(Math.round(f-cut.start)).padStart(3,'0'),f,key:id,n:quality
    }));
    const ms=await d.p.evaluate(async frames=>{
     let total=0;
     for(const frame of frames)total+=await window.render(frame);
     return Math.round(total/frames.length)
    },work);
    if(d.err.length)throw Error(d.err.slice(-1)[0].slice(0,480));
    idx+=work.length;if(!proof&&(offset===0||idx%25===0))log(id,idx+'/'+times.length,ms+'ms',((Date.now()-begin)/1000).toFixed(1)+'s')
   }
   if(!proof){await encoder.end();encoder=null}
   if(d.count-count!==times.length)throw Error('lost frames '+id);
   if(!proof)renameSync(path0,dest(cut));
   log('OK',id,idx,quality+'spp',((Date.now()-begin)*.001).toFixed(2)+'s')
  }
 }finally{
  if(encoder){encoder.proc.kill();encoder=null}
  await d.close()
 }
}
for(let group of groups){
 let attempts=0;
 while(true){
  try{await roll(group);break}
  catch(err){
   log('FAIL',group.key,String(err).slice(0,673));
   if(proof||++attempts>=3)throw err;
   group.seq=group.seq.filter(s=>!existsSync(dest(s))||force);
   if(!group.seq.length)break
  }
 }
}
log('FINISH',type,width,height,work.length,'takes')
