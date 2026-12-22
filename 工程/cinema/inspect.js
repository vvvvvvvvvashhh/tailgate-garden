import * as T from 'three';
import {preload,models,issues,names,copy} from '../assets.js';
import {surfaces,loadSurfaces} from '../lighting.js';
import {sockets} from '../bed.js';
async function run(){
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 const c=r.getContext(),info=c.getExtension('WEBGL_debug_renderer_info');console.log('GPU',c.getParameter(info.UNMASKED_RENDERER_WEBGL),c.getParameter(c.MAX_TEXTURE_SIZE));
 const W=CINE.w,H=CINE.h;r.setSize(W,H);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.89;
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
 await preload();await loadSurfaces(r);if(issues.length)throw Error(issues.join(','));
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,32);
 scene.background=new T.Color(0x536570);scene.environment=surfaces.day_hdri.env;scene.environmentIntensity=.39/surfaces.day_hdri.avg;
 const main=new T.DirectionalLight(0xffedcf,3.1);main.position.set(4,5,3);main.castShadow=true;main.shadow.mapSize.set(1024,1024);main.shadow.normalBias=.003;main.shadow.bias=-.00021;
 Object.assign(main.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.5,far:16});main.shadow.camera.updateProjectionMatrix();
 const edge=new T.DirectionalLight(0x9bd6ff,2.3);edge.position.set(-2,3,-4);
 const floor=new T.Mesh(new T.PlaneGeometry(21,21),new T.MeshStandardMaterial({color:0x526779}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
 scene.add(floor,main,edge,new T.HemisphereLight(0xfffafa,0xb7ac95,.44));
 const data={};window.analyze=async(list)=>{
  for(const id of list){
   const a=models[id];const m=copy(id,1,CINE.angle);if(!a)throw Error(id);
   scene.add(m);m.updateMatrixWorld(true);
   const bb=new T.Box3().setFromObject(m,true),d=bb.getSize(new T.Vector3()),ma=Math.max(...d.toArray());
   let skin=null,faces=0,meshCount=0;
   m.traverse(o=>{if(o.isSkinnedMesh)skin=o.skeleton.bones.map(b=>b.name);if(o.isMesh){faces+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;meshCount++}});
   const clip=a.clips[0];
   data[id]={min:bb.min.toArray(),max:bb.max.toArray(),size:d.toArray(),faces,meshCount,skin,duration:clip?.duration,tracks:clip?.tracks.map(t=>t.name)};
   const span=ma*.64;cam.top=span;cam.bottom=-span;cam.left=-span*W/H;cam.right=span*W/H;cam.updateProjectionMatrix();
   for(let i=0;i<CINE.views.length;i++){
    const [az,el]=CINE.views[i].map(a=>a*Math.PI/180);
    cam.position.set(5*Math.sin(az)*Math.cos(el),d.y*.5+5*Math.sin(el),5*Math.cos(az)*Math.cos(el));cam.lookAt(0,d.y*.5,0);r.render(scene,cam);
    const blob=await new Promise(resolve=>r.domElement.toBlob(resolve,'image/jpeg',.971));await fetch('/frame/'+id+'-'+i,{method:'POST',body:blob})
   }
   scene.remove(m)
  }return data
 };
 window.ready=true
}
run().catch(e=>window.failure=e.stack)
