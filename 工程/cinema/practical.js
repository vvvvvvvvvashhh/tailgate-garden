import {T,c,v,V,group,hot,mat,mesh,orb,block,cylinder,wire,ring,bucket,mix,sin,cos,PI,TAU,smooth,rand} from './kit.js';
import {halo} from '../world.js';
import {glint} from './weather.js';
const zero=[0,0,0],shadowPlane=new T.PlaneGeometry(1,1).rotateX(-PI*.5);
export function underneath(root,at,width,length,opacity=.9){
 const mat=new T.MeshBasicMaterial({color:0x0e0711,map:halo,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-4,polygonOffsetFactor:-2});
 const obj=mesh(root,shadowPlane,mat,...at,false);obj.scale.set(width,1,length);obj.renderOrder=-4;return obj
}
export function lampshade(root,at,radius,color,gain=4,beam=0,forward=[0,0,1]){
 const body=group(root,...at);body.quaternion.setFromUnitVectors(v(0,0,1),V(forward).normalize());
 const lens=hot(color,gain),chrome=mat(0xe1dfc9,.18,.87);
 const cap=orb(body,lens,radius,0,0,0,36);cap.scale.z=.39;cap.castShadow=cap.receiveShadow=false;
 ring(body,chrome,radius*1.04,radius*.1);
 const front=glint(body,v(0,0,radius*.51),color,radius*8.7,.66);
 const hotdot=glint(body,v(0,0,radius*.64),color,radius*3.94,.91);
 let mist;
 if(beam){
  const g=new T.CylinderGeometry(radius*6.4,radius,beam,33,1,true);g.rotateX(PI*.5);g.translate(0,0,beam*.5);
  const m=new T.ShaderMaterial({side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
   uniforms:{tint:{value:c(color)},amount:{value:.15}},
   vertexShader:`
   varying vec2 puv;varying vec3 toEye;varying vec3 n;
   void main(){puv=uv;vec4 wp=modelViewMatrix*vec4(position,1.);toEye=-wp.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*wp;}
   `,
   fragmentShader:`varying vec2 puv;varying vec3 toEye;varying vec3 n;uniform float amount;uniform vec3 tint;
   void main(){float a=abs(dot(normalize(n),normalize(toEye)));a=smoothstep(.01,.82,a);float z=puv.y;
   gl_FragColor=vec4(tint,a*exp(-4.22*z)*(1.-smoothstep(.71,1.,z))*amount);}`});
  mist=mesh(body,g,m,0,0,0,false)
 }
 const adjust=(b=1)=>{
  lens.color.copy(c(color,gain*b));front.material.opacity=b*.62;hotdot.material.opacity=b*.95;
  if(mist)mist.material.uniforms.amount.value=.247*b
 };
 return {body,adjust,front,cap,hotdot}
}
// Short streaks in the clear coat of the cast vehicles, with fine rain beading on the storm set.
export function finishCar(source,wet=false){
 const m=source.clone();m.roughness=wet?.71:.827;m.metalness=.74;
 m.customProgramCacheKey=()=>wet?'car:wax-rain':'car:wax';
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 paintV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n paintV=position;');
  shader.fragmentShader=`
  varying vec3 paintV;
  float paintHash(vec3 v){v=fract(v*vec3(.1173,.1031,.0973));v+=dot(v,v.yzx+21.33);return fract((v.x+v.y)*v.z);}
  `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   float paintDetail=1.-smoothstep(.00055,.004,length(fwidth(paintV)));
   float grit=paintHash(floor(paintV*2662.))-.5;
   float wax=smoothstep(.055,.37,max(diffuseColor.g,diffuseColor.r));
   float beads=0.;
   ${wet?`
    vec3 pt=paintV*326.;
    vec3 id=floor(pt);float rate=paintHash(id);
    beads=step(.81,rate)*(1.-smoothstep(.19,.31,length((fract(pt)-.5)*vec3(1.,.78,1.))))*paintDetail;
   `:''}
   diffuseColor.rgb*=1.+grit*.098*paintDetail;
   roughnessFactor=clamp(roughnessFactor+grit*.114*paintDetail-wax*.045-beads*.22,.1,.78);
  `).replace('#include <opaque_fragment>',`
   float rim=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),.0,1.),3.);
   outgoingLight+=rim*vec3(.033,.047,.066)*(.55+.6*wax);
   outgoingLight+=beads*vec3(.44,.68,1.)*(rim+.36);
   #include <opaque_fragment>
  `)
 };
 return m
}
export function softMotion(g,center,radii,weight=()=>1){
 const p=g.attributes.position,a=p.array;const list=[];
 const n=g.attributes.normal,normals=n.array.slice();n.setUsage(T.DynamicDrawUsage);
 for(let i=0;i<a.length;i+=3){
  const x=a[i]-center[0],y=a[i+1]-center[1],z=a[i+2]-center[2];
  const len=Math.hypot(x/radii[0],y/radii[1],z/radii[2]);
  const w=smooth(1,.57,len)*weight(...a.subarray(i,i+3));if(w>.00001)list.push([i,x,y,z,w])
 }
 p.setUsage(T.DynamicDrawUsage);
 return (pitch,yaw,roll,dy=0,dz=0)=>{
  const e=new T.Euler(pitch,yaw,roll,'YXZ'),d=v();
  for(const [i,x,y,z,w] of list){
   d.set(x,y,z).applyEuler(e);a[i]=center[0]+mix(x,d.x,w);a[i+1]=center[1]+mix(y,d.y+dy,w);a[i+2]=center[2]+mix(z,d.z+dz,w);
   d.fromArray(normals,i).applyEuler(e);
   for(let j=0;j<3;j++)n.array[i+j]=mix(normals[i+j],d.getComponent(j),w)
  }p.needsUpdate=n.needsUpdate=true
 }
}
