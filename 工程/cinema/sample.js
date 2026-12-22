import {preload,models,names} from '../assets.js';
import {flat} from './kit.js';
async function sample(){
 await preload();
 window.go=async ids=>{
  for(const id of ids){
   const {g}=flat(id);const p=g.attributes.position.array;
   await fetch('/frame/'+id,{method:'POST',body:p});
   await fetch('/frame/'+id+'-uv',{method:'POST',body:g.attributes.uv.array});
   const idx=Uint32Array.from(g.index.array);await fetch('/frame/'+id+'-idx',{method:'POST',body:idx})
  }
 };window.ready=true
}sample().catch(e=>window.failure=e.stack)
