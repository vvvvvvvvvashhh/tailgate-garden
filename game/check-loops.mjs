import {records,renderTrack} from './score.js';
import {soundBuffer,shots} from './foley.js';
import {strict as assert} from 'node:assert';
import {writeFileSync,mkdirSync} from 'node:fs';
mkdirSync('ost',{recursive:true});
const data={tracks:[],voices:[]};
for(const [i,[title,style,bpm]] of records.entries()){
 const pair=renderTrack(i,bpm),seconds=pair[0].length/24000;
 assert(Math.abs(seconds-7680/bpm)<.0001);
 const channels=pair.map(samples=>{
  let peak=0,power=0,diffPeak=0;
  for(let i=0;i<samples.length;i++){
   const v=samples[i];peak=Math.max(peak,Math.abs(v));power+=v*v;
   if(i<100||i>samples.length-100)diffPeak=Math.max(diffPeak,Math.abs(samples[(i+1)%samples.length]-v))
  }
  const jump=Math.abs(samples[0]-samples.at(-1)),rms=Math.sqrt(power/samples.length);
  assert(rms>.06&&peak<.99&&jump<1e-5);
  return {peak,rms,jump,diffPeak}
 });
 data.tracks.push({title,style,seconds,channels})
}
const stub={createBuffer(n,len,sr){const a=new Float32Array(len);return {getChannelData(){return a}}}};
for(const id of [...shots,...'click hover dial hit weak break chain counter combo ice vine dew alarm hurt wave armor boss victory repair power go win lose bump engine road'.split(' ')]){
 const a=soundBuffer(stub,id).getChannelData(0);let peak=0,power=0;
 for(const v of a){power+=v*v;peak=Math.max(peak,Math.abs(v))}
 assert(peak>.01&&peak<1&&power>0);data.voices.push({id,peak,rms:Math.sqrt(power/a.length)})
}
writeFileSync('ost/mix-report.json',JSON.stringify(data,null,2));
console.log(data.tracks.length,data.tracks.reduce((s,v)=>s+v.seconds,0),data.voices.length)
