import {T,group,v,V,c,hot,mat,mesh,orb,PI,TAU,sin,cos,smooth,clamp} from './kit.js';
import {glint} from './weather.js';
// The opening and closing droplet sample a real 360-degree render of the pick-up bed at that instant.
export function lensDrop(set,plant,cfg){
 const size=cfg.w>1690?448:192;
 const env=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true});
 const eye=new T.CubeCamera(.032,183,env),root=group(set.scene);
 const unis={localWorld:{value:env.texture},sun:{value:set.lighting.vector},honey:{value:0},life:{value:0}};
 const material=new T.ShaderMaterial({uniforms:unis,vertexShader:`
  varying vec3 pos,norm;
  void main(){
   pos=(modelMatrix*vec4(position,1.)).xyz;norm=(vec4(normalMatrix*normal,0.)*viewMatrix).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }`,fragmentShader:`
  uniform samplerCube localWorld;uniform vec3 sun;uniform float honey,life;varying vec3 pos,norm;
  void main(){
   vec3 i=normalize(pos-cameraPosition),n=normalize(norm);
   vec3 rv=reflect(i,n);
   vec3 r0=refract(i,n,1./1.331),r1=refract(i,n,1./1.362);
   vec3 r=normalize(r0*2.51-i*1.51);
   vec3 k=normalize(r1*2.51-i*1.51);
   vec3 trans=textureCube(localWorld,r).rgb;
   trans.b=textureCube(localWorld,k).b;
   vec3 reflectCol=textureCube(localWorld,rv).rgb;
   float dotv=1.-abs(dot(i,n));
   float fres=.068+.891*pow(dotv,3.);
   vec3 tint=mix(vec3(.88,1.,1.),vec3(1.26,.716,.216),honey);
   vec3 result=mix(trans*tint,reflectCol,fres);
   float hl=pow(max(0.,dot(rv,sun)),66.);
   result+=hl*vec3(4.,3.3,2.6)+pow(hl,5.)*5.;
   result+=vec3(1.,.61,.076)*life*(.236+dotv*1.871+pow(max(0.,dot(-n,normalize(vec3(.19,.826,.269)))),8.));
   result+=vec3(.22,.587,.65)*fres*.416;
   gl_FragColor=vec4(result,1.);
  }`});
 const g=new T.SphereGeometry(1,56,40),p=g.attributes.position;
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j),k=.971-y*.286-.194*y*y;
  p.setXYZ(j,x*k,y*1.147+.671*Math.max(0,y)**3,z*k)
 }
 g.computeVertexNormals();
 const sphere=mesh(root,g,material);
 const spark=glint(root,v(0,0,.012),0xffa03d,.153,.124);
 const pts=plant.group.children[0].geometry.attributes.position;
 const seeds=[];
 for(let i=0;i<pts.count;i++){
  const x=pts.getX(i),y=pts.getY(i),z=pts.getZ(i);
  if(x>.128&&x<.235&&y>.339&&y<.372&&z>-.048&&z<.139)seeds.push(i)
 }
 const capture=(renderer)=>{
  if(!root.visible)return;
  const last=renderer.getRenderTarget();eye.position.copy(sphere.getWorldPosition(v()));
  root.visible=false;
  renderer.setClearColor(0x62504a,1);renderer.autoClear=true;
  eye.update(renderer,set.scene);
  renderer.autoClear=false;root.visible=true;renderer.setRenderTarget(last)
 };
 const bud=plant.group.children.find(o=>o.isMesh&&!o.isInstancedMesh&&o.geometry!==plant.group.children[0].geometry);
 function show(y){root.visible=y;if(bud)bud.visible=!y}
 show(false);
 function move(t,radius=.036,charge=0,fall=0){
  show(true);const top=v();
  if(!seeds.length)top.set(.189,.348,.049);
  else{for(const i of seeds){top.x+=pts.getX(i);top.y+=pts.getY(i);top.z+=pts.getZ(i)}top.multiplyScalar(1/seeds.length)}
  const at=plant.group.localToWorld(top);root.position.copy(at);root.rotation.z=.133*sin(3.131*t);
  sphere.position.set(.014*fall,-radius*1.43-.212*fall*fall,.018*fall);
  sphere.scale.set(radius,radius*(1+.054*sin(t*8.73)),radius);
  unis.honey.value=.398+charge*.462;unis.life.value=charge;
  spark.position.copy(sphere.position);spark.scale.setScalar(radius*5.73);spark.material.opacity=.122+.393*charge;
  return sphere.getWorldPosition(v())
 }
 return {root,move,show,capture}
}
