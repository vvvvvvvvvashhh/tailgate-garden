import * as T from 'three';
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js';
const source=SURFACES;
export const surfaces={};
export async function loadSurfaces(renderer){
 const maker=new T.PMREMGenerator(renderer);
 const load=new T.TextureLoader();
 await Promise.all(Object.keys(source).map(async file=>{
  const data=source[file],id=file.split('.')[0];
  if(/\.(jpg|webp)$/.test(file)){
   const tex=await load.loadAsync('data:image/'+(file.endsWith('webp')?'webp':'jpeg')+';base64,'+data);
   tex.colorSpace=file.includes('Diffuse')?T.SRGBColorSpace:T.NoColorSpace;
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
   surfaces[id]=tex;
  }else{
   let p=new HDRLoader().parse(Uint8Array.from(atob(data),b=>b.charCodeAt(0)).buffer);
   const n=p.width*p.height;
   let mx=0,ix=0,sum=0;
   for(let i=0;i<n;i++){
    let y=T.DataUtils.fromHalfFloat(p.data[4*i+1]);
    if(y>mx){mx=y;ix=i}
    if(i<n*.48)sum+=Math.min(y,10)
   }
   const tex=new T.DataTexture(p.data,p.width,p.height,T.RGBAFormat,p.type);tex.flipY=true;
   tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;tex.colorSpace=T.LinearSRGBColorSpace;
   const u=(ix%p.width)/p.width,v=1-((ix/p.width)|0)/p.height,avg=sum/(n*.48);
   if(LAB)console.log(id,'sky uv, mean',u,v,avg,mx);
   surfaces[id]={texture:tex,env:maker.fromEquirectangular(tex).texture,avg,u,v}
  }
 }));maker.dispose()
}
const quad=`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
function pass(shader,vars){
 return new T.ShaderMaterial({vertexShader:quad,fragmentShader:shader,uniforms:Object.fromEntries(Object.entries(vars).map(([k,v])=>[k,{value:v}])),depthTest:false,depthWrite:false,toneMapped:false})
}
const bloom=`varying vec2 v;uniform sampler2D col;uniform vec2 dv;uniform float extract;
void main(){vec3 a=vec3(0.);float weight=0.;
 for(int i=-4;i<=4;i++){
 float w=exp(-float(i*i)*.127);
 vec3 b=texture2D(col,v+dv*float(i)).rgb;
 if(extract>.5){float t=max(b.r,max(b.g,b.b));b*=smoothstep(.64,2.9,t);}
 a+=w*min(vec3(7.),b);weight+=w;
 }
 gl_FragColor=vec4(a/weight,1.);
}`;
const finish=`
varying vec2 v;uniform sampler2D col,glow,zmap;uniform vec2 unit,sun;uniform float grade,travel,mode,pulse;
float D(vec2 p){float z=texture2D(zmap,p).x;return 20.8/(260.-z*259.92);}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 curve(vec3 x){return (x*(2.51*x+0.03))/(x*(2.43*x+0.59)+.14);}
void main(){
 vec2 q=v-.5;
 float z=D(v);
 vec3 base=texture2D(col,v).rgb;
 float fore=1.-smoothstep(2.45,3.3,z);
 float farD=smoothstep(12.,65.,z);
 float vignette=dot(q,q);
 vec2 shrink=unit*vec2(1.,1.)*(.5+farD*4.2+fore*.03);
 vec3 f=base;float total=1.;
 float occ=0.;float shadow=0.;
 float angle=6.2832*hash(gl_FragCoord.xy);
 vec2 ray=vec2(cos(angle),sin(angle));
 float r=clamp(.28/z,.009,.092);
 if(mode>.5){
 for(int i=0;i<12;i++){
   ray=mat2(-.737369,.675490,-.675490,-.737369)*ray;
   float k=(float(i)+.55)/12.;
   vec2 uv=v+ray*shrink*sqrt(k);
   f+=texture2D(col,uv).rgb;
   total+=1.;
   vec2 ps=ray*vec2(.5625,1.)*r*k;
   float neighbor=D(v+ps);
   float delta=z-neighbor;
   occ+=smoothstep(.012,.11,delta)*(1.-smoothstep(.16,1.36,delta));
 }
 f/=total;
 f=mix(base,f,farD*.82);
 vec2 delta=(sun-v)*.061;
 for(int i=0;i<12;i++){vec2 p=v+delta*(float(i)+hash(gl_FragCoord.yx));
 shadow+=smoothstep(42.,135.,D(p))*(1.-float(i)/13.);}
 }else{f=base;}
 if(pulse>.001){
  vec2 ray=q*clamp(dot(q,q)*.29,0.,.105)*pulse;
  vec3 radial=texture2D(col,v-ray*.28).rgb+texture2D(col,v-ray*.59).rgb+texture2D(col,v-ray).rgb;
  f=mix(f,radial/3.,pulse*smoothstep(.021,.34,dot(q,q))*.72);
  f+=vec3(.055,.25,.12)*dot(q,q)*pulse;
 }
 float dark=step(4.5,grade);
 float back=step(3.5,grade);
 vec3 haze=mix(vec3(1.,.69,.33),vec3(.31,.49,.93),dark);
 float flare=exp(-length((sun-v)*vec2(1.78,1.))*4.2);
 vec3 light=texture2D(glow,v).rgb;
 float contact=clamp(1.-.036*occ,.61,1.);
 vec3 c=f*contact;
 c+=haze*flare*(shadow*.095+.175)*(1.-fore);
 c+=light*mix(.13,.24,back);
 // Film print shoulder, cooler shaded areas, weak halation at the sun only.
 c*=mix(1.05,1.16,dark)*(1.-.68*vignette);
 c*=mix(vec3(.84,.925,1.07),vec3(1.08,.996,.925),smoothstep(.004,.67,dot(c,vec3(.299,.587,.114))));
 c=curve(max(c-.009,0.));
 c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.08);
 c+=vec3(.003,.003,.007);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(hash(gl_FragCoord.xy+vec2(travel*.3,0.))-.5)*.009;
}`;
export function pipeline(renderer){
 const hdr=!!renderer.extensions.has('EXT_color_buffer_float');
 const step=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,.01,5);
 const part=new T.Mesh(new T.PlaneGeometry(2,2));part.frustumCulled=false;step.add(part);
 const rt=new T.WebGLRenderTarget(2,2,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)});
 const small=()=>new T.WebGLRenderTarget(2,2,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false});
 const a=small(),b=small(),blur=pass(bloom,{dv:new T.Vector2(),col:null,extract:0}),color=pass(finish,{col:rt.texture,zmap:rt.depthTexture,glow:b.texture,unit:new T.Vector2(),sun:new T.Vector2(),grade:0,travel:0,mode:1,pulse:0});
 const size=new T.Vector2(),sunV=new T.Vector3();
 const render=(target,m)=>{renderer.setRenderTarget(target);part.material=m;renderer.render(step,ortho)};
 function init(quality){
  renderer.getDrawingBufferSize(size);const {x,y}=size;
  rt.samples=quality&&hdr?2:0;rt.setSize(x,y);a.setSize(Math.floor(x/5),Math.floor(y/5));b.setSize(a.width,a.height);
  color.uniforms.unit.value.set(1/x,1/y);color.uniforms.mode.value=quality?1:0;
 }
 function draw(world,dock,t,aimX,aimY,kick,passive,bob,shock=0){
  color.uniforms.pulse.value=shock;
  world.mirror(renderer,color.uniforms.mode.value);
  renderer.setRenderTarget(rt);renderer.clear();renderer.render(world.scene,world.camera);
  dock.draw(renderer,t,aimX,aimY,kick,passive,bob,world.chapter,world.camera.position.z);
  let u=blur.uniforms;
  u.dv.value.set(1.3/a.width,0);u.extract.value=1;u.col.value=rt.texture;render(a,blur);
  u.dv.value.set(0,1.2/b.height);u.extract.value=0;u.col.value=a.texture;render(b,blur);
  color.uniforms.grade.value=world.chapter; color.uniforms.travel.value=t;
  sunV.copy(world.sunlight.position).sub(world.sunlight.target.position).add(world.camera.position).project(world.camera);
  color.uniforms.sun.value.set(.5+.5*sunV.x,.5+.5*sunV.y);render(null,color);
 }
 return {init,draw}
}
