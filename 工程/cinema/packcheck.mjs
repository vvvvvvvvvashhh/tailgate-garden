import {studio,frame} from './studio.mjs';
import {crew,cast} from './files.mjs';
const [mode='sea',area='lawn',boss='-',width=1200,n=7]=process.argv.slice(2);
const cfg={mode,area,boss:boss==='-'?null:boss,w:+width,h:width/2.4,shadow:2048,n:+n,mirrors:1,range:[-111,106]};
console.time('init');
const d=await studio('film.js',cfg,{selected:cast(cfg.boss?[boss]:[],crew),onFrame:frame('review')});
console.timeEnd('init');
try{
 for(let f=0;f<(mode==='gallery'?4:cfg.boss?5:6);f++){
 console.log(f,await d.p.evaluate(o=>window.render(o),{id:'mob-'+mode+f,f}));
 if(d.err.length)break;
 }
}finally{await d.close()}
