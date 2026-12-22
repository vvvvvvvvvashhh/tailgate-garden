import {cast} from './files.mjs';
import {studio,frame} from './studio.mjs';
const [area='lawn',actor='monsoon',width=960,n=3]=process.argv.slice(2);
const cfg={area,actor,w:+width,h:width/2.4,shadow:2048,n:+n,mirrors:1,range:[-119,94],eyes:[[[3,1.15,16],[0,3.26,0],32,.039,-3],[[-8,1.35,9.47],[0,3.17,.1],42,.026,5],[[2,2.52,31],[0,2.8,0],35,0]]};
const set=cast([actor]);
if(actor==='teal')cfg.eyes=[ [[-3.2,1.246,5.15],[-.18,1.21,.19],30,.025,-2], [[-2.43,1.88,-5.43],[-.05,1.42,-.46],27,.029,3], [[.04,2.28,-.54],[0,1.99,-1.8],42,.009,1], [[0,1.85,3.35],[-.311,1.86,.24],23,.011,-1], [[-4.82,.758,1.49],[0,1.16,.1],32,.022,0] ];
console.time('init');
const d=await studio('film.js',cfg,{selected:set,onFrame:frame('review')});
console.timeEnd('init');
try{for(let f=0;f<cfg.eyes.length;f++){
 console.log(f,await d.p.evaluate(o=>window.render(o),{id:'test-'+area+f,f}));if(d.err.length)break;
}}finally{await d.close()}
