import {chromium} from 'playwright-core';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import http from 'node:http';
const here=fileURLToPath(new URL('.',import.meta.url));
process.chdir(here);
const read=p=>readFileSync(p,'utf8');
export async function studio(entry,params={},opts={}){
 const selected=opts.selected||JSON.parse(read('../release-assets.json'));
 const files={};
 for(const id of [...selected,...readdirSync('cast').filter(s=>s.endsWith('.glb')).map(s=>s.slice(0,-4))]){
  const fp=(existsSync('cast/'+id+'.glb')?'cast/':'../models/')+id+'.glb';
  if(!existsSync(fp))throw Error('Missing '+fp);if(!opts.selected||selected.includes(id))files[id]=fp;
 }
 const maps={};for(const id of readdirSync('../surfaces').filter(s=>/\.(hdr|jpg)$/.test(s)))maps[id]='../surfaces/'+id;
 const bio={name:'external-gltf',setup(b){
  b.onLoad({filter:/[\\/]assets\.js$/},({path})=>({contents:read(path)
   .replace(/const b=Uint8Array.fromBase64[^\n]+/,'const b=new Uint8Array(await (await fetch("/model/"+name)).arrayBuffer());')
   .replace('console.warn(name,e.message)','console.error(name,e.message)')}));
  b.onLoad({filter:/[\\/]lighting\.js$/},({path})=>({contents:read(path)
   .replace(/const tex=await load.loadAsync[^\n]+/,'const tex=await load.loadAsync("/surface/"+file);')
   .replace('Uint8Array.from(atob(data),b=>b.charCodeAt(0)).buffer','await (await fetch("/surface/"+file)).arrayBuffer()')}));
  b.onLoad({filter:/[\\/]cockpit\.js$/},({path})=>({contents:read(path).replace('function plant(id,slot)','export function plant(id,slot)')}));
 }};
 const result=await build({absWorkingDir:here,entryPoints:[entry],bundle:true,write:false,target:'es2022',platform:'browser',format:'iife',plugins:[bio],define:{LAB:'false',HAS_GLB:'true',GLB_CONTENT:JSON.stringify(files),SURFACES:JSON.stringify(maps),CINE:JSON.stringify(params)}});
 const code=result.outputFiles[0].contents;
 const page='<!doctype html><html><meta charset="utf-8"><title>车尾花园 · 片场</title><style>body{margin:0;background:#101622}canvas{display:block}</style><body><script src="/stage.js"></script></body></html>';
 let writes=0;
 const server=http.createServer((req,res)=>{
  const [base,kind,id]=req.url.split('/');
  const send=(type,b)=>{res.setHeader('Content-Type',type);res.end(b)};
  if(req.method==='POST'&&kind==='frame'&&/^[a-zA-Z0-9_-]{1,32}$/.test(id)&&opts.onFrame){
   const chunks=[];req.on('data',data=>chunks.push(data));req.on('end',async()=>{try{await opts.onFrame(id,Buffer.concat(chunks));writes++;send('text/plain','ok')}catch(e){console.error(e);res.statusCode=500;res.end()}});return
  }
  if(kind==='stage.js')send('text/javascript',code);
  else if(kind==='model'&&Object.hasOwn(files,id))send('application/octet-stream',readFileSync(files[id]));
  else if(kind==='surface'&&Object.hasOwn(maps,id))send(id.endsWith('jpg')?'image/jpeg':'application/octet-stream',readFileSync(maps[id]));
  else if(req.url==='/')send('text/html',page);
  else if(req.url==='/favicon.ico'){res.statusCode=204;res.end()}
  else{res.statusCode=404;res.end()}
 });
 await new Promise((resolve,reject)=>server.on('error',reject).listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 let browser,err=[];
 try{
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--force-color-profile=srgb']});
  const p=await browser.newPage({viewport:{width:1280,height:720}});
  p.on('pageerror',e=>{err.push(e.message);console.log('SCRIPT',e.stack?.slice(0,800))});p.on('console',m=>{let s=m.text();if(m.type()==='error')err.push(s);if(m.type()!=='warning'||!/stall|[Dd]eprecated|texture.*colorSpace|cannot be represented accurately/.test(s))console.log(m.type(),s.slice(0,3000))});
  p.on('crash',()=>console.error('PAGE CRASH'));
  p.setDefaultTimeout(120000);await p.goto(base);
  await p.waitForFunction(()=>window.ready||window.failure,null,{timeout:100000});
  const failure=await p.evaluate(()=>window.failure);if(failure)throw Error(failure);
  const close=async()=>{await browser.close();server.close();if(err.length)throw Error(err[0].slice(0,700))};
  return {p,err,close,get count(){return writes}}
 }catch(e){if(browser)await browser.close();server.close();throw e}
}
export const frame=(folder='review',ext='jpg')=>{mkdirSync(folder,{recursive:true});return (id,b)=>writeFileSync(path.join(folder,id+'.'+ext),b)};
