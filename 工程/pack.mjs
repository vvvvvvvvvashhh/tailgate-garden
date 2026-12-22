// Re-encode only embedded JPEG textures. Keep every meshopt stream, rig and animation byte.
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const ids=JSON.parse(readFileSync('release-assets.json','utf8'));
const dir='compact';mkdirSync(dir,{recursive:true});
const report=[];
function webp(input,quality,size){
 return new Promise((resolve,reject)=>{
  const ff=spawn('ffmpeg',['-loglevel','error','-threads','1','-i','pipe:0','-filter_threads','1','-vf','scale=w=min(iw\\,'+size+'):h=-2:flags=lanczos,format=yuv420p','-threads','1','-frames:v','1','-c:v','libwebp','-quality',String(quality),'-compression_level','5','-f','webp','pipe:1'],{windowsHide:true});
  const out=[];ff.stdout.on('data',data=>out.push(data));ff.stderr.on('data',e=>console.error(String(e).slice(0,160)));
  ff.on('error',reject);ff.stdin.on('error',reject);ff.on('close',r=>r?reject(new Error('webp '+r)):resolve(Buffer.concat(out)));ff.stdin.end(input)
 })
}
const pad=(b,v=0)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,v)]);
const header=(a,b)=>{const u=Buffer.alloc(8);u.writeUInt32LE(a);u.writeUInt32LE(b,4);return u};
async function glb(id){
 const data=readFileSync('models/'+id+'.glb'),n=data.readUInt32LE(12),j=JSON.parse(data.subarray(20,20+n)),bin=data.subarray(n+28);
 const hero=/pro$|^dewbell$|^sunbow$|^frost$|hd$/.test(id);
 const boss=id.startsWith('boss'), close=hero||boss||id.endsWith('rig')||id==='gardener'||id==='kite'||id==='parasol'||id==='spring'||id==='stilts';
 const blocks=[];let last=0,delta=0;
 const maps=j.images.map(im=>[im,j.bufferViews[im.bufferView]]).sort((a,b)=>(a[1].byteOffset||0)-(b[1].byteOffset||0));
 for(const [im,b] of maps){
  assert.equal(b.buffer,0);
  const base=b.byteOffset||0,old=bin.subarray(base,base+b.byteLength);
  const kind=im.name?.endsWith('_normal')?1:im.name?.endsWith('_rm')?2:0;
  const size=(hero?[1024,1024,640]:boss?[1024,768,512]:close?[896,640,448]:[640,448,352])[kind];
  const quality=(hero?[89,85,78]:close?[83,79,73]:[79,76,71])[kind];
  let enc=await webp(old,quality,size);
  if(enc.length<old.length){im.mimeType='image/webp'}else enc=old;
  blocks.push(bin.subarray(last,base),pad(enc));b.byteOffset=base+delta;last=base+pad(old).length;
  delta+=pad(enc).length-pad(old).length;b.byteLength=enc.length;
 }
 blocks.push(bin.subarray(last));const bb=Buffer.concat(blocks);
 assert.equal(bb.length,bin.length+delta);
 for(const [i,b] of j.bufferViews.entries()){
  const ref=b.extensions?.EXT_meshopt_compression;
  if(ref&&ref.buffer===0){assert(ref.byteOffset>=last);ref.byteOffset+=delta}
  if(b.buffer===0&&!j.images.some(im=>im.bufferView===i)){assert(b.byteOffset>=last);b.byteOffset+=delta}
 }
 j.buffers[0].byteLength+=delta;
 const js=pad(Buffer.from(JSON.stringify(j)),32),body=Buffer.concat([header(js.length,0x4e4f534a),js,header(bb.length,0x004e4942),bb]);
 const head=Buffer.alloc(12);head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(body.length+12,8);
 writeFileSync(dir+'/'+id+'.glb',Buffer.concat([head,body]));
 report.push({id,old:data.length,size:body.length+12});if(report.length%20===0)console.log(report.length,id)
}
const tasks=ids.filter(id=>!ids.includes(id+'rig'));
await Promise.all(Array.from({length:4},async()=>{while(tasks.length)await glb(tasks.shift())}));
for(const name of readdirSync('surfaces').filter(f=>f.endsWith('.jpg'))){
 const old=readFileSync('surfaces/'+name),b=await webp(old,/wood|road/.test(name)?86:80,2048);
 writeFileSync(dir+'/'+name.replace('.jpg','.webp'),b);report.push({id:name,old:old.length,size:b.length})
}
writeFileSync(dir+'/pack.json',JSON.stringify(report,null,2));const {refresh}=await import('./source-cache.mjs');refresh();
console.log('packed',report.reduce((s,n)=>s+n.size,0));
