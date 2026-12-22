import {renderTrack,records} from './score.js';
import {writeFileSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
mkdirSync('ost',{recursive:true});
const stats=[];
for(let i=0;i<records.length;i++){
 const time=performance.now(), [name,style,bpm]=records[i];
 const [l,r]=renderTrack(i,bpm);let buf=new Int16Array(l.length*2),sum=0,peak=0,min=1;
 const rms=[];
 for(let j=0;j<l.length;j++){buf[j*2]=l[j]*32767;buf[j*2+1]=r[j]*32767;peak=Math.max(peak,Math.abs(l[j]),Math.abs(r[j]));sum+=l[j]**2+r[j]**2;if(j%24000===23999){min=Math.min(min,sum/48000);rms.push(10*Math.log10(sum/48000));sum=0}}
 stats.push({name,style,bpm,seconds:l.length/24000,ms:Math.round(performance.now()-time),max:peak,minDb:10*Math.log10(min),db:rms.reduce((a,b)=>a+b)/rms.length,edge:Math.abs(l[0]-l.at(-1))});
 const res=spawnSync('ffmpeg',['-v','error','-y','-f','s16le','-ar','24000','-ac','2','-i','pipe:0','-metadata','title='+name,'-metadata','album=车尾花园 · 兜风电台','-c:a','libmp3lame','-b:a','128k','ost/'+i+'.mp3'],{input:Buffer.from(buf.buffer),windowsHide:true});
 if(res.status)throw Error(res.stderr);console.log(stats.at(-1))
}
writeFileSync('ost/songs.json',JSON.stringify(stats,null,2));
