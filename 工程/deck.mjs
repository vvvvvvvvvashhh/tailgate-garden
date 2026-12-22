import {build} from 'esbuild';
import {readFileSync,writeFileSync} from 'node:fs';
const code=await build({entryPoints:['deck.js'],format:'iife',minify:true,bundle:true,write:false,platform:'browser'});
const html=readFileSync('deck.html','utf8').replace('<html',()=>'<!--\n'+['../LICENSE','../ASSETS-LICENSE.md'].map(p=>readFileSync(p,'utf8')).join('\n')+'\n-->\n<html').replace('/*DECK*/',()=>code.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
writeFileSync('../兜风电台.html',html);console.log(Buffer.byteLength(html));
