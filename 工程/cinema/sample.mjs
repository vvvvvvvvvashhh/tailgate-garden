import {studio,frame} from './studio.mjs';
const ids=process.argv.slice(2);const d=await studio('sample.js',{},{selected:ids,onFrame:frame('temp','bin')});
try{await d.p.evaluate(ids=>window.go(ids),ids)}finally{await d.close()}
