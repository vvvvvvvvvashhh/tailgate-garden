import {T,v,V,c,mix,rad,group,flat,mesh} from './kit.js';
import {preload,issues} from '../assets.js';
import {loadSurfaces} from '../lighting.js';
import {createRenderer,lens} from './lens.js';
import {street} from './set.js';
import {direct} from './direct.js';
async function run(){
 const cfg=CINE;const r=createRenderer(cfg.w,cfg.h);
 await Promise.all([preload(),loadSurfaces(r)]);if(issues.length)throw Error(issues.join(','));
 const optic=lens(r,cfg);const set=street(cfg.area,cfg);
 const {scene,cam,at}=set;const take=direct(set,cfg);
 let drawn=0,lost=false;
 r.domElement.addEventListener('webglcontextlost',e=>{console.error('CONTEXT LOSS');lost=true});
 r.info.autoReset=false;
 window.render=async({id,f=0,key,n=cfg.n,format=cfg.format||'jpg',inspect=false})=>{
  const time=performance.now();
  optic.begin(n);let look;
  const shutter=(take.shutter(key)??.49)*(cfg.shutterScale||1);
  let stat;
  for(let i=0;i<n;i++){
   const sample=(i+.5)/n-.5;const frame=f+shutter*sample,t=frame/(cfg.fps||30);
   r.info.reset();look=take.update(key,frame,t,sample);
   cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   if(!i&&look.capture)look.capture(r);
   optic.frame(scene,cam,look,cfg.nomirror?null:(r,c,j,count)=>set.reflection(r,c,j,count,t));
   if(!i)stat={...r.info.render}
  }
  optic.grade(look,f/(cfg.fps||30));
  if(lost)throw Error('LOST');
  if(!drawn||inspect)console.log('setup',JSON.stringify(stat),JSON.stringify(r.info.memory),r.info.programs.length);
  drawn++;
  if(id){
   let b;if(format==='raw'){
    const gl=r.getContext();
    const data=new Uint8Array(cfg.w*cfg.h*4);gl.readPixels(0,0,cfg.w,cfg.h,gl.RGBA,gl.UNSIGNED_BYTE,data);b=data
   }else b=await new Promise(res=>r.domElement.toBlob(res,format==='png'?'image/png':'image/jpeg',cfg.quality||.97));
   if(!b)throw Error('Failed encoding '+id);
   const response=await fetch('/frame/'+id,{method:'POST',body:b});if(!response.ok)throw Error('Frame not saved '+id)
  }
  return Math.round(performance.now()-time)
 };
 window.ready=true
}
run().catch(e=>window.failure=e.stack);
