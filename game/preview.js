import * as T from 'three';import {preload,copy,models} from './assets.js';import {patio,cockpit} from './world.js';
(async()=>{
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#view'),antialias:true,preserveDrawingBuffer:true});
renderer.setSize(1440,810,false);renderer.autoClear=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
await preload();const w=patio(renderer),c=cockpit();
c.equip(['bell','bow','ice']);let s=100;
const crew=[['skater',-2.6,5.8,2.52],['shield',2.7,6.4,2.8],['cart',.12,10,2.46],['paper',-2,15,2.5],['mower',2.7,17,2.3]];
for(let [n,x,z,h] of crew){let m=copy(n,h,-Math.PI/2);m.position.set(w.lane(s-z)+x,0,s-z);w.scene.add(m)}
document.getElementById('load').hidden=true;
window.go=(zone=0,cy=.79,cx=-.15,spec=35)=>{w.setZone(zone);w.update(s,0);c.c1.position.y=cy;c.c1.rotation.x=cx;c.c1.fov=spec;c.c1.updateProjectionMatrix();renderer.clear();renderer.render(w.scene,w.camera);c.draw(renderer,0,0,0,0,0,0);window.done=true;return renderer.info.render.calls};window.go();
})();
