// Depth-aware participating media in world space. Each puff has its own affine basis,
// optical thickness and velocity field. It is integrated up to the actual opaque surface.
import {T,v,V,c,rand,PI,sin,cos,exp,smooth,clamp,mesh} from './kit.js';
let density;
function lattice(){
 if(density)return density;
 const n=64,r=rand(861),data=new Uint8Array(n**3*4);
 for(let i=0;i<data.length;i++)data[i]=Math.floor(r()*256);
 const tex=new T.Data3DTexture(data,n,n,n);tex.format=T.RGBAFormat;
 tex.minFilter=tex.magFilter=T.LinearFilter;
 tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping;
 tex.needsUpdate=true;tex.unpackAlignment=1;density=tex;return tex
}
const vert=`
 varying vec3 p,origin,mvZ,keyLocal;
 uniform vec3 toSun;
 void main(){
  mat4 inv=inverse(modelViewMatrix);
  origin=inv[3].xyz;p=position;
  keyLocal=normalize(mat3(inverse(modelMatrix))*toSun);
  mvZ=-vec3(modelViewMatrix[0][2],modelViewMatrix[1][2],modelViewMatrix[2][2]);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const frag=`
 precision highp sampler3D;
 varying vec3 p,origin,mvZ,keyLocal;
 uniform vec3 darkSide,brightSide,stir,shift,heat;
 uniform vec2 planes,px;
 uniform sampler2D worldDepth;
 uniform sampler3D turb;
 uniform float weight,jitter,temp,detail,swirl,amount;
 float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 vec4 grain(vec3 v){return texture(turb,v*(1./64.))-.5;}
 float vapor(vec3 loc){
   vec3 q=loc*detail+shift;
   vec4 f=grain(q+stir*.43);
   q+=f.yzw*swirl;
   vec4 g=grain(q*2.13-stir);
   float k=f.x*.91+g.w*.5+grain(q*4.29+stir).r*.264;
   k+=grain(q*9.07+stir*1.31).z*.13;
   return k;
 }
 void main(){
  vec3 d=normalize(p-origin);
  float b=dot(origin,d);float c=dot(origin,origin)-1.;
  float h=b*b-c;if(h<=0.)discard;
  float zt=texture2D(worldDepth,gl_FragCoord.xy*px).x;
  float z=planes.x*planes.y/(planes.y+zt*(planes.x-planes.y));
  float begin=max(planes.x,-b-sqrt(h)),end=min(z/max(.0001,dot(d,mvZ)),-b+sqrt(h));
  if(end<begin)discard;
  float seed=rand(floor(gl_FragCoord.xy)+jitter);
  float stepSize=max(.021,(end-begin)/23.65);
  float t=begin+stepSize*seed;
  vec3 sum=vec3(0.);float through=1.;
  vec3 key=keyLocal;
  vec3 L=heat;float hot=temp;
  for(int i=0;i<25;i++){
   if(t>end||through<.014)break;
   vec3 x=origin+t*d;
   float sphere=1.-dot(x,x);
   float turbulent=vapor(x);
   float q=clamp((sphere-.331+turbulent*amount)*1.54,0.,1.);
   if(q>.007){
    float st=clamp((sphere-.28+turbulent*amount)*.95,0.,1.08);
    float extinction=1.-exp(-weight*q*q*stepSize);
    vec3 f=x+key*.27;
    float lightProbe=(1.-dot(f,f)-.31+grain(f*detail+shift+stir*.43).x*amount*.83);
    float lit=clamp(.72-lightProbe*.745+st*.138,.04,1.);
    vec3 color=mix(darkSide,brightSide,pow(lit,1.53));
    if(hot>0.){
      float flame=clamp(st+.18*turbulent+.27*hot-.431,0.,1.);
      float glow=flame*flame*(hot*1.37+.053);
      color+=glow*mix(L,vec3(1.,.78,.45)*max(max(L.r,L.g),L.b),smoothstep(.5,1.12,glow));
      color+=L*st*hot*.023;
    }
    sum+=through*extinction*color;through*=1.-extinction;
   }
   t+=stepSize;
  }
  gl_FragColor=vec4(sum,1.-through);
 }`;
const palettes={
 dust:[0x775444,.39,0xffd496,1.04],trail:[0x93584a,.48,0xffdbac,1.49],
 amber:[0xd17943,.234,0xffb766,1.77],blush:[0x8a353d,.44,0xffbba4,1.36],
 steam:[0x998da2,.549,0xffe6ce,1.51],foam:[0x6eb3d3,.46,0xfaffff,1.52],
 mist:[0x345785,.148,0x8ebfff,.54],spray:[0x254873,.33,0x9ef7ff,.962],
 ash:[0x332337,.18,0xc3999f,.489],smoke:[0x281c2e,.12,0xb9b0bf,.38],
 brass:[0x643135,.534,0xff9c45,1.551],char:[0x171124,.11,0x8d7679,.29],
 plum:[0x642d5e,.27,0xfa5893,1.21],snow:[0x2060c7,.61,0x8cffff,1.85],
 spark:[0x633728,.48,0xffd143,1.1]
};
export function aerosol(set,cfg){
 const vol=new T.Scene(),volumes=[],g=new T.SphereGeometry(1.04,15,11);
 const res=cfg.puffScale||.604;
 const w=Math.ceil(cfg.w*res),h=Math.ceil(cfg.h*res);
 const plume=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});
 const global={worldDepth:{value:null},turb:{value:lattice()},px:{value:new T.Vector2(1/w,1/h)},planes:{value:new T.Vector2()},jitter:{value:0},toSun:{value:set.lighting.vector}};
 let cursor=0;
 function create(){
  const uniforms={...global};
  for(const [n,val] of Object.entries({
   darkSide:c(0x251a2d),brightSide:c(0xffd6a2),stir:v(),shift:v(),heat:c(0xff4814,21),
   weight:2.,temp:0,detail:1.77,amount:.86,swirl:.714
  }))uniforms[n]={value:val};
  const m=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,transparent:true,side:T.BackSide,depthWrite:false,depthTest:false,premultipliedAlpha:true});
  const sphere=mesh(vol,g,m,0,0,0,false);return sphere
 }
 function reset(){cursor=0}
 function cloud(pos,scale,pattern='dust',w=.67,t=0,seed=0,style={}){
  if(w<.0001)return;
  if(cursor>=volumes.length)volumes.push(create());
  const o=volumes[cursor++];o.visible=true;
  if(pos.isVector3)o.position.copy(pos);else o.position.set(...pos);
  if(typeof scale==='number')o.scale.setScalar(Math.max(.001,scale));else if(scale.isVector3)o.scale.copy(scale);else o.scale.set(...scale);
  if(style.q)o.quaternion.copy(style.q);else o.rotation.set(style.pitch||0,style.yaw||0,style.roll||0,'YXZ');
  const a=o.material.uniforms;
  const p=Array.isArray(pattern)?pattern:palettes[pattern];
  if(!p)throw Error(pattern);
  const l=style.lux??1;
  a.darkSide.value.set(p[0]).multiplyScalar(p[1]*l);a.brightSide.value.set(p[2]).multiplyScalar(p[3]*l);
  a.stir.value.set(t*.37,-t*.83,t*.12);
  a.shift.value.set(2.34+seed*47,-seed*26.48-t*.25,seed*3.1416);
  a.weight.value=w;a.temp.value=style.temp||0;
  a.heat.value.set(style.color??0xff4608).multiplyScalar(style.heat??15.);
  a.detail.value=style.detail||1.61;a.swirl.value=style.swirl??.849;
  a.amount.value=style.noise??.91;return o
 }
 function render(r,cam,depth,index){
  if(!cursor)return null;
  for(let i=cursor;i<volumes.length;i++)volumes[i].visible=false;
  global.worldDepth.value=depth;global.planes.value.set(cam.near,cam.far);
  global.jitter.value=index*14.87;
  r.setRenderTarget(plume);r.setClearColor(0,0);r.clear();r.render(vol,cam);
  return plume.texture
 }
 return {reset,cloud,render,volumes,get count(){return cursor}}
}
