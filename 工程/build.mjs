import {build} from 'esbuild';
import {mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
mkdirSync('models',{recursive:true});
if(process.argv.includes('--original'))mkdirSync('arcade',{recursive:true});
const read=p=>readFileSync(p,'utf8');
import {cacheMatches} from './source-cache.mjs';
const packed=!process.argv.includes('--original') && cacheMatches();
if(!packed&&!process.argv.includes('--original'))console.info('Using original assets. Run npm run optimize to refresh compact textures.');
const maps={};for(const name of readdirSync('surfaces')){if(/\.(?:hdr|jpg)$/.test(name))if(packed&&name.endsWith('.jpg')){const f=name.replace('.jpg','.webp');maps[f]=readFileSync('compact/'+f).toString('base64')}else maps[name]=readFileSync('surfaces/'+name).toString('base64')}
const models={};
for(const f of readdirSync('models').sort()){
  if(!/^[a-z][a-z0-9_-]*\.glb$/i.test(f))continue;
  const b=readFileSync('models/'+f);
  if(b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(8)!==b.length)throw Error(f+' is not a complete GLB');
  models[f.slice(0,-4)]=true;
}
// Retain downloaded originals in models/, embed only selected assets at runtime.
const unused='barn bedliner bush fence home house light mail oak palm parked plank slide tower truck wheel tree gardenerrig'.split(' ');
for(const id of unused)delete models[id];
const upgrades={skater:'coach',shield:'collector',paper:'journal',mower:'gardener',cart:'courier',boss1:'bossdeluxe',ice:'frost',bell:'dewbell',bow:'sunbow',lotus:'lotushd',pomegranate:'fruithd'};
for(const id of Object.keys(models))if(id.endsWith('pro'))upgrades[id.slice(0,-3)]=id;
for(const [old,hd] of Object.entries(upgrades))if(models[hd]){
 delete models[old];
 if(models[hd+'rig']||old==='mower'||old==='skater')delete models[old+'rig'];
 if(old==='skater'&&models.coachrig)delete models.run
}
if(!process.argv.includes('--dev'))writeFileSync('release-assets.json',JSON.stringify(Object.keys(models),null,2));
for(const id of Object.keys(models)){
 if(packed&&models[id+'rig']){delete models[id];continue}
 const b=readFileSync((packed?'compact/':'models/')+id+'.glb');
 if(b.readUInt32LE(8)!==b.length)throw Error(id+' GLB length');
 models[id]=b.toString('base64')
}
const preview=process.argv.includes('--preview'),dev=process.argv.includes('--dev');const compile=async()=>{
 const result=await build({entryPoints:[preview?'preview.js':'game.js'],write:false,minify:true,bundle:true,format:'iife',platform:'browser',target:'es2021',legalComments:'inline',define:{SURFACES:JSON.stringify(maps),LAB:String(dev),HAS_GLB:String(Object.keys(models).length>0),GLB_CONTENT:JSON.stringify(models)}});
 const src=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
 const proto=read('../车尾花园_设计/02_车尾界面.html');
 const icons=proto.slice(proto.indexOf('<svg id="truck"'),proto.indexOf('<div id="hit"'))+proto.slice(proto.indexOf('<button id="menu"'),proto.indexOf('<aside id="cover"'));
 const html=read('stage.html').replace('<!--HUD-->',()=>icons).replace('/*HUDSTYLE*/',()=>proto.slice(proto.indexOf('svg{overflow'),proto.indexOf('#aim{'))+proto.slice(proto.indexOf('#menu{'),proto.indexOf('#cover{'))).replace('/*STYLE*/',()=>read('style.css')+read('menu.css')+read('arcade.css')).replace('/*BUNDLE*/',()=>src).replace('<!--LICENSE-->',()=>'<!--\n'+['../LICENSE','../ASSETS-LICENSE.md','../THIRD_PARTY-LICENSES.txt'].map(read).join('\n\n')+'\n-->');
 const file=preview?'_preview.html':dev?'_test.html':process.argv.includes('--original')?'arcade/原图版.html':'../开始游戏.html';
 writeFileSync(file,html);
 console.log('HTML',Buffer.byteLength(html),'bytes. GLBs:',Object.keys(models).length);
};
await compile();
