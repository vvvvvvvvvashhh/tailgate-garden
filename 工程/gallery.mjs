import {build} from 'esbuild';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const files={};for(let n of readdirSync('models'))if(n.endsWith('.glb')&&(!process.argv[2]||process.argv.slice(2).includes(n.slice(0,-4))))files[n.slice(0,-4)]=readFileSync('models/'+n).toString('base64');
const code=await build({bundle:true,write:false,stdin:{contents:`
import * as T from 'three';
import {preload,names,models,copy} from './assets.js';
let r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(230,198);
const s=new T.Scene();s.background=new T.Color(0xfff2d4);let c=new T.OrthographicCamera(-.72,.72,.62,-.62,.1,20);
s.add(new T.HemisphereLight(0xfff8ed,0xc2c8ff,2.2));const d=new T.DirectionalLight(0xffedcd,2.3);d.position.set(4,7,4);s.add(d);
await preload();
for(let name of names){let m=copy(name);if(!m)continue;
let size=models[name].s;let ratio=1/Math.max(1,size.x*.86,size.z*.86);
m.scale.setScalar(ratio); m.position.y=.5-.5*ratio;s.add(m);
let pane=document.createElement('div');pane.style='display:inline-block;border:1px solid #ccc';pane.innerHTML='<b>'+name+' '+size.x.toFixed(2)+' / '+size.z.toFixed(2)+'</b><br>';
for(let a of [0,1.57]){
 c.position.set(5*Math.sin(a),1.4,5*Math.cos(a));c.lookAt(0,.5,0);r.render(s,c);let cv=document.createElement('canvas');cv.width=230;cv.height=198;cv.getContext('2d').drawImage(r.domElement,0,0);pane.append(cv)
}document.body.append(pane);s.remove(m)}
window.done=true`,resolveDir:process.cwd()},format:'esm',define:{GLB_CONTENT:JSON.stringify(files)}});
writeFileSync('_gallery.html','<body style="margin:0;font:17px Arial;text-align:center"><script type=module>'+code.outputFiles[0].text+'</script>');
let browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{let page=await browser.newPage({viewport:{width:1390,height:226}});page.on('console',e=>{if(e.type()==='warning')console.log(e.text().slice(0,120))});page.on('pageerror',e=>console.log(e.message));await page.goto(pathToFileURL(path.resolve('_gallery.html')).href);await page.waitForFunction(()=>window.done);await page.screenshot({path:'gallery.png',fullPage:true});}finally{await browser.close()}
