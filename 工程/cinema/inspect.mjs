import {studio,frame} from './studio.mjs';
import {writeFileSync,readFileSync,existsSync} from 'node:fs';
const names=process.argv.slice(2);const opts={w:+process.env.W||600,h:+process.env.W||600,views:[[0,7],[-50,12],[-90,0],[180,10],[0,89.9]],angle:-Math.PI/2};
const d=await studio('inspect.js',opts,{selected:names,onFrame:frame('review/cast')});
try{
 const data=await d.p.evaluate(n=>window.analyze(n),names);
 const f='review/cast.json';writeFileSync(f,JSON.stringify({...existsSync(f)?JSON.parse(readFileSync(f,'utf8')):{},...data},null,2));
 for(const [id,a] of Object.entries(data))console.log(id,a.size.map(k=>+k.toFixed(3)),a.faces,a.meshCount,a.skin?.length,a.duration)
}finally{await d.close()}
