import {T,group,mat,mesh,c,v,rand,PI,TAU,clamp,exp,cos,sin,mix,smooth,rad,bucket,hot} from './kit.js';
import {surfaces} from '../lighting.js';
import {halo} from '../world.js';
export const skies={
 lawn:{light:[.73,.53,-.95],sun:0xffe0a3,mist:0xb8ceda,hemi:.55,env:.348,key:4.7,sky:.98,wet:.41,air:.27,fog:.0093,exposure:.893},
 jam:{light:[-.71,.49,-.84],sun:0xffd491,mist:0xe3b989,hemi:.45,env:.322,key:4.45,sky:.89,wet:.26,air:.48,fog:.011,exposure:.90},
 shop:{light:[.72,.71,-.67],sun:0xffedce,mist:0xacc2d3,hemi:.46,env:.37,key:4.2,sky:1.1,wet:.48,air:.22,fog:.009,exposure:.88},
 coast:{light:[.65,.66,-.9],sun:0xfff6d4,mist:0x83d3df,hemi:.54,env:.335,key:4.24,sky:1.,wet:.91,air:.35,fog:.01,exposure:.917},
 dusk:{light:[-.47,.24,-1],sun:0xffaa59,mist:0xda865d,hemi:.36,env:.32,key:6.8,sky:1.05,wet:.67,air:.61,fog:.0127,exposure:1.04,eve:true},
 storm:{light:[.43,.47,-1],sun:0xaaccff,mist:0x365280,hemi:.197,env:.053,key:1.46,sky:.072,wet:1.,air:.168,fog:.019,exposure:1.24,night:true},
 dawn:{light:[.32,.21,-.89],sun:0xffbc65,mist:0xfab67d,hemi:.427,env:.32,key:5.35,sky:1.22,wet:.542,air:.64,fog:.0123,exposure:.935,eve:true}
};
const skyCode=`
 varying vec3 viewRay; uniform sampler2D world;
 uniform vec3 fog,source,keyTint;uniform float angle,skyBrightness,t,timeShift,night,eve,storm,parade;
 float rand2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noisef(vec2 p){vec2 u=floor(p),k=fract(p);k=k*k*(3.-2.*k);
 return mix(mix(rand2(u),rand2(u+vec2(1.,0.)),k.x),mix(rand2(u+vec2(0.,1.)),rand2(u+vec2(1.,1.)),k.x),k.y);}
 float field(vec2 p){return .52*noisef(p)+.25*noisef(p*2.12)+.137*noisef(p*4.163)+.065*noisef(p*8.21)+.028*noisef(p*16.57);}
 void main(){
  vec3 r=normalize(viewRay);
  float u=fract(.5+atan(r.z,r.x)/6.2831853+angle);
  float y=clamp(.509+asin(max(.001,r.y))*.411,.503,.995);
  vec3 s=min(vec3(2.5),texture2D(world,vec2(u,y)).rgb*skyBrightness);
  s*=mix(vec3(.58,.94,1.11),vec3(.94,.63,.77),eve);
  vec2 p=r.xz/max(.081,r.y+.165)*2.7+vec2(t*.026+timeShift,0.);
  float n=field(p);
  float radius=length(r-source);
  float direct=max(0.,dot(r,source));
  if(night>.5){
   vec3 base=mix(vec3(.082,.135,.38),vec3(.0025,.006,.036),smoothstep(-.1,.64,r.y));
   float maskFilm=smoothstep(.34,.76,n);
   s=base+s*.22+pow(direct,6.)*vec3(.045,.132,.29);
   s=mix(s,vec3(.009,.014,.063)+vec3(.058,.085,.13)*maskFilm+vec3(.18,.215,.341)*pow(direct,16.),maskFilm);
   s+=(.26+.74*maskFilm)*vec3(.5,.64,1.)*storm;
   vec2 st=vec2(u*1390.,r.y*167.);
   s+=.26*exp(-72.*dot(fract(st)-.5,fract(st)-.5))*step(.99,rand2(floor(st)))*smoothstep(.12,.32,r.y)*(1.-maskFilm);
  }else{
   float cloud=smoothstep(.595,.72,n)*smoothstep(.01,.15,r.y);
   s=mix(s,vec3(1.46,1.34,1.19)*skyBrightness*(.44+eve*.116),cloud*.54);
   s+=keyTint*pow(direct,8.)*.46;
  }
  float d=length(r-source);
  s=mix(fog,s,smoothstep(-.03,.17,r.y));
  float hill=.017+.042*field(vec2(u*76.,178.))+.012*field(vec2(u*628.,0.));
  s=mix(fog*vec3(.63,.72,.89),s,smoothstep(hill-.004,hill+.003,r.y));
  s+=keyTint*(exp(-radius*10.)*.62+exp(-radius*44.)*1.52);
  if(parade>.5){
   float late=smoothstep(37.2,45.1,t);
   float high=smoothstep(.044,.56,r.y);
   vec3 dusk=mix(vec3(.694,.142,.052),vec3(.014,.009,.092),high);
   dusk+=n*n*vec3(.17,.038,.095)+vec3(.123,.089,.193)*pow(direct,5.);
   s=mix(s,dusk+s*vec3(.079,.056,.126),(.48+.49*late)*smoothstep(-.08,.197,r.y));
  }
  float orb=1.-smoothstep(mix(.028,.045,night),mix(.031,.047,night),d);
  s+=orb*mix(11.,2.,night)*keyTint;
  gl_FragColor=vec4(s,1.);
 }
`;
export function climate(scene,area,options){
 const p=skies[area],night=!!p.night,eve=!!p.eve;
 const vector=v(...p.light).normalize(),tint=c(p.sun),fogColor=c(p.mist);
 const hdri=eve?surfaces.eve_hdri:surfaces.day_hdri;
 scene.fog=new T.FogExp2(fogColor,p.fog);
 scene.environment=hdri.env;scene.environmentRotation.y=eve?-.87:-.12;scene.environmentIntensity=p.env/hdri.avg;
 const cloud=new T.ShaderMaterial({vertexShader:'varying vec3 viewRay; void main(){viewRay=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:skyCode,side:T.BackSide,depthWrite:false,
  uniforms:{world:{value:hdri.texture},angle:{value:eve?.08:.337},timeShift:{value:night?12:area.length*.12},skyBrightness:{value:p.sky/hdri.avg},t:{value:0},fog:{value:fogColor},source:{value:vector},keyTint:{value:tint},night:{value:+night},eve:{value:+eve},parade:{value:area==='dusk'?1:0},storm:{value:0}}
 });
 const dome=mesh(scene,new T.SphereGeometry(243,72,48),cloud,0,0,0,false);dome.frustumCulled=false;dome.renderOrder=-900;
 const sun=new T.DirectionalLight(p.sun,p.key);
 sun.castShadow=true;const size=options.shadow||3072;sun.shadow.mapSize.set(size,size);
 Object.assign(sun.shadow.camera,{near:.25,far:134,left:-25,right:25,bottom:-25,top:25});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.normalBias=.012;sun.shadow.bias=-.000118;sun.shadow.radius=1.91;
 const sky=new T.HemisphereLight(night?0x89caff:0xfff8e8,night?0x7062b1:eve?0xbd8ebe:0x9c827a,p.hemi);
 const edge=new T.DirectionalLight(night?0xff9463:eve?0x97c6ff:0xfff3d4,night?1.45:eve?.85:.48);
 edge.position.set(-.8,.38,-.48);
 const fill=new T.DirectionalLight(night?0x689dff:eve?0xffcf96:0x8aafff,night?.33:eve?.521:.23);fill.position.set(.25,.46,.83);
 scene.add(sky,sun,sun.target,edge,fill);
 const points=Array.from({length:7},()=>{const o=new T.PointLight(0xffffff,0,12,1.76);scene.add(o);return o});
 function lamp(i,point,color,energy,range,falloff=1.76){
  const o=points[i];o.position.copy(point);o.color.set(color);o.intensity=energy;o.distance=range;o.decay=falloff
 }
 function update(cam,t,target,flash=0,span=24){
  dome.position.copy(cam.position);cloud.uniforms.t.value=t;cloud.uniforms.storm.value=flash;
  // Keep the shadow projection locked to texels across a moving, physical camera.
  const a=v(0,1,0).cross(vector).normalize(),b=vector.clone().cross(a).normalize();
  const grid=2*span/size;
  const p0=a.clone().multiplyScalar(Math.round(a.dot(target)/grid)*grid).addScaledVector(b,Math.round(b.dot(target)/grid)*grid).addScaledVector(vector,Math.round(vector.dot(target)*2.)*.5);
  const sv=sun.shadow.camera;
  if(sv.right!==span){
   Object.assign(sv,{left:-span,right:span,bottom:-span,top:span});sv.updateProjectionMatrix();
   sun.shadow.normalBias=Math.max(.001,span*.00059);sun.shadow.bias=-.000036*span/13
  }
  sun.target.position.copy(p0);sun.position.copy(p0).addScaledVector(vector,62);
  sun.intensity=p.key*(area==='dusk'?1.-.45*smooth(38,45,t):1)+flash*3.7;sky.intensity=p.hemi+flash;
  scene.fog.color.copy(fogColor).multiplyScalar(1+flash*.6);
  for(const o of points)o.intensity=0
 }
 const grade={sun:vector,shaft:p.air,flare:night?.055:eve?.375:.147,exposure:p.exposure,bloom:night?.287:eve?.245:.171,streak:night?.235:eve?.173:.111,
  rayTint:night?[.38,.56,1.12]:eve?[1.04,.52,.259]:[1,.77,.505],lift:night?[.73,.91,1.09]:eve?[.936,.9,1.21]:[.842,.963,1.095],gain:night?[1.095,1,.982]:eve?[1.095,.973,.942]:[1.053,1,.954],sat:night?1.035:eve?1.071:1.09,contrast:night?1.014:1.019};
 return {update,grade,lamp,p,sun,edge,vector,cloud}
}
export function glint(parent,at,col,size,opacity=.7){
 const material=new T.SpriteMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:col,opacity,fog:true});
 const g=new T.Sprite(material);g.position.copy(at);g.scale.setScalar(size);parent.add(g);return g
}
