import {T,v,clamp,rad,TAU,smooth} from './kit.js';
const vert='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
function quad(fragmentShader,values={},blend=false){
 return new T.ShaderMaterial({fragmentShader,vertexShader:vert,depthTest:false,depthWrite:false,toneMapped:false,transparent:blend,blending:blend?T.AdditiveBlending:T.NoBlending,uniforms:Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]))})
}
function target(w,h,depth=false,aa=0){
 const rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:depth,samples:aa});
 if(depth)rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
 return rt
}
const integrate=`
varying vec2 v;
uniform sampler2D colorTex,depthTex,smokeTex;
uniform float smokeOn;
uniform vec2 nearFar,sun,res;
uniform float focal,weight,seed,air,aperture,focus,flare,bounce;
uniform vec3 rayTint;
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float D(vec2 p){
 float z=texture2D(depthTex,p).x;
 return nearFar.x*nearFar.y/(nearFar.y+z*(nearFar.x-nearFar.y));
}
void main(){
 vec3 rgb=texture2D(colorTex,v).rgb;
 float z=D(v);
 vec2 q=(v-.5)*vec2(res.x/res.y,1.);
 float k=noise(floor(gl_FragCoord.xy)+seed*13.61);
 // Account for the finite disk represented by a pupil sample. Reject taps that would bleed
 // a bright, out-of-focus edge over an in-focus actor. Keep the actual subject unfiltered.
 float blurPx=aperture*focal*abs(1./max(z,.05)-1./max(focus,.05));
 if(blurPx>.693){
  vec2 offset=vec2(cos(k*6.2831853),sin(k*6.2831853));
  float radius=min(20.,blurPx);
  float sum=1.33;
  vec3 bokeh=rgb*sum;
  for(int i=0;i<8;i++){
   offset=mat2(-.737369,.67549,-.67549,-.737369)*offset;
   float q=(float(i)+.25+.5*k)/8.;
   vec2 a=v+radius*offset*sqrt(q)/res;
   float depth=D(a);
   float circle=aperture*focal*abs(1./max(depth,.05)-1./max(focus,.05));
   float strength=(1.-.884*q)*smoothstep(.03,.78,circle/radius);
   strength*=smoothstep(-.96,-.21,(depth-z)/z);
   bokeh+=texture2D(colorTex,a).rgb*strength;
   sum+=strength;
  }
  rgb=mix(rgb,bokeh/sum,smoothstep(.673,1.486,blurPx));
 }
 // Horizon occlusion with a short-range contact pass and one wider lobe.
 if(z<82.){
  vec2 d=vec2(cos(k*6.2831853),sin(k*6.2831853));
  float oc=0.;
  float dist=min(.49,.037*z+.025);
  for(int i=0;i<14;i++){
   d=mat2(-.737369,.675490,-.675490,-.737369)*d;
   float j=(float(i)+.5)/14.;float radius=.023+j*j;
   vec2 uv=d*radius*dist*focal/max(z,.06)/res;
   float delta=z-D(v+uv);
   float stepZ=.001*min(z,32.)+.14*radius*dist;
   float a=smoothstep(stepZ,stepZ+radius*.8*dist,delta);
   oc+=a*(1.-smoothstep(.37*dist,dist*1.36,delta));
  }
  rgb*=mix(vec3(1.),vec3(.31,.24,.21),smoothstep(.0,9.6,oc)*bounce);
 }
 // Shafts come from real occluders in the depth buffer, including rolling vehicles.
 if(smokeOn>.5){vec4 fog=texture2D(smokeTex,v);rgb=rgb*(1.-fog.a)+fog.rgb;}
 vec2 dir=(sun-v)*vec2(res.x/res.y,1.);
 float radius=length(dir);
 if(air>.001){
  float lit=0.;
  vec2 ray=(sun-v)*.033;
  for(int i=0;i<18;i++){
   vec2 u=v+ray*(float(i)+k);
   float light=smoothstep(62.,105.,D(clamp(u,vec2(.001),vec2(.999))));
   lit+=light*(1.-float(i)/23.);
  }
  float nearFade=smoothstep(.37,5.,z);
  rgb+=rayTint*nearFade*air*(lit/10.)*exp(-radius*2.7);
  rgb+=rayTint*air*exp(-radius*6.4)*.53;
 }
 if(flare>.001){
  vec2 s=(sun-.5)*vec2(res.x/res.y,1.);
  vec2 ghost=q+s*.41;
  float g=.18*exp(-pow(length(ghost*vec2(.82,1.))*9.,2.));
  g+=.15*(1.-smoothstep(.032,.034,length(q+s*.73)));
  g+=.23*(1.-smoothstep(.007,.012,length(q+s*.8)));
  g+=.036*(1.-smoothstep(.15,.16,length(q+s*1.2)));
  rgb+=vec3(.31,.65,.52)*flare*g;
  rgb+=rayTint*flare*exp(-abs(dir.y)*97.-abs(dir.x)*2.5)*.36;
 }
 gl_FragColor=vec4(min(rgb,vec3(48.))*weight,1.);
}`;
// Cut highlights gently before downsampling to keep tiny, moving speculars stable.
const down=`varying vec2 v;uniform sampler2D img;uniform vec2 stepUV;uniform float extract;
vec3 tap(vec2 p){vec3 q=texture2D(img,p).rgb;if(extract>.5){
 float y=max(max(q.r,q.g),q.b);
 float gain=smoothstep(.64,2.4,y);
 q*=gain*min(1.,13./max(.01,y));
}return q;}
void main(){
 vec2 r=stepUV;
 vec3 q=tap(v)*4.;
 q+=tap(v+r)+tap(v-r)+tap(v+vec2(r.x,-r.y))+tap(v-vec2(r.x,-r.y));
 q+=(tap(v+vec2(0,r.y))+tap(v-vec2(0,r.y))+tap(v+vec2(r.x,0))+tap(v-vec2(r.x,0)))*2.;
 gl_FragColor=vec4(q/16.,1.);
}`;
const blur=`varying vec2 v;uniform sampler2D img;uniform vec2 d;
void main(){vec3 q=texture2D(img,v).rgb*.227027;
 q+=(texture2D(img,v+d*1.384615).rgb+texture2D(img,v-d*1.384615).rgb)*.316216;
 q+=(texture2D(img,v+d*3.230769).rgb+texture2D(img,v-d*3.230769).rgb)*.070270;
 gl_FragColor=vec4(q,1.);
}`;
const finish=`
varying vec2 v;uniform sampler2D clean,lo,mid,hi,farGlow,streak;
uniform float time,exposure,halation,streakEV,amount,blackout,grain,flash,chroma,contrast,crisp;
uniform vec2 texel;uniform vec3 lift,gain;
vec3 film(vec3 x){
 // Mild shoulder desaturation only for very bright highlights.
 float y=max(max(x.r,x.g),x.b);
 x=mix(x,vec3(dot(x,vec3(.25,.62,.13))),.17*smoothstep(2.0,11.,y));
 const float a=2.10,b=.042,c=2.05,d=.69,e=.15;
 return (x*(a*x+b))/(x*(c*x+d)+e);
}
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec2 q=v-.5,px=texel;
 vec2 uv=v+q*dot(q,q)*.004-.001*q;
 vec3 light=texture2D(lo,uv).rgb*.19+texture2D(mid,uv).rgb*.31+texture2D(hi,uv).rgb*.36+texture2D(farGlow,uv).rgb*.45;
 vec3 s=texture2D(streak,uv).rgb;
 vec3 x=texture2D(clean,uv).rgb;
 vec2 fringe=q*dot(q,q)*chroma;
 x.r=texture2D(clean,uv+fringe).r;
 x.b=texture2D(clean,uv-fringe).b;
 vec3 sharp=x-.25*(texture2D(clean,uv+vec2(px.x,0.)).rgb+texture2D(clean,uv-vec2(px.x,0.)).rgb+texture2D(clean,uv+vec2(0.,px.y)).rgb+texture2D(clean,uv-vec2(0.,px.y)).rgb);
 x+=clamp(sharp,vec3(-.14),vec3(.14))*crisp;
 x+=light*halation;
 x+=s*vec3(.64,.78,1.17)*streakEV;
 x*=exposure*(1.-dot(q*vec2(.87,1.),q*vec2(.87,1.))*.87);
 x+=vec3(1.,.8,.47)*flash;
 float l=dot(x,vec3(.2126,.7152,.0722));
 x*=mix(lift,gain,smoothstep(.015,.85,l));
 x=max(vec3(0.),x-.0025);x=film(x);
 l=dot(x,vec3(.2126,.7152,.0722));
 x=mix(vec3(l),x,amount);
 x=.208+(x-.208)*contrast;
 x+=vec3(.002,.003,.005);
 x=max(x,vec3(.0));
 gl_FragColor=vec4(x,1.);
 #include <colorspace_fragment>
 float n=noise(floor(gl_FragCoord.xy)+vec2(time*47.8,1.))-noise(floor(gl_FragCoord.yx)+vec2(11.,time*91.3));
 gl_FragColor.rgb=clamp(gl_FragColor.rgb+n*grain,0.,1.)*blackout;
}
`;
function radical(i,base){let x=0,f=1;while(i>0){f/=base;x+=f*(i%base);i=Math.floor(i/base)}return x}
function sequence(n){
 let offsets=[];for(let i=0;i<n;i++){
  const a=i*2.39996323,r=Math.sqrt((i+.5)/n);
  offsets.push([r*Math.cos(a),r*Math.sin(a),radical(i+1,2)-.5,radical(i+1,3)-.5])
 }
 for(let k=0;k<4;k++){const x=offsets.reduce((s,q)=>s+q[k],0)/n;for(let q of offsets)q[k]-=x}
 return offsets.map((o,i)=>({o,at:radical(i+1,5)})).sort((x,y)=>x.at-y.at).map(p=>p.o)
}
export function createRenderer(w,h){
 T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replaceAll('bool frustumTest = inFrustum && shadowCoord.z <= 1.0;',`
  vec2 uvEdge=abs(shadowCoord.xy-.5);
  shadowIntensity*=1.-smoothstep(.382,.5,max(uvEdge.x,uvEdge.y));
  bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
 `);
 const r=new T.WebGLRenderer({alpha:false,stencil:false,depth:true,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
 if(!r.extensions.has('EXT_color_buffer_float'))throw Error('Need float render targets');
 r.autoClear=false;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.setSize(w,h);r.setPixelRatio(1);
 r.outputColorSpace=T.SRGBColorSpace;
 const gl=r.getContext(),gpu=gl.getExtension('WEBGL_debug_renderer_info');
 console.log('Renderer:',gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL));
 document.body.appendChild(r.domElement);
 return r
}
export function lens(r,opts){
 const {w,h}=opts,full=target(w,h,true,opts.aa||0),acc=target(w,h);
 const glows=Array.from({length:4},(_,i)=>[0,1].map(()=>target(Math.ceil(w/(2**(i+1))),Math.ceil(h/(2**(i+1))))));
 const line=target(Math.ceil(w/8),Math.ceil(h/8)),line2=target(line.width,line.height);
 const stage=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2),screen=meshQuad();stage.add(screen);
 function meshQuad(){let o=new T.Mesh(new T.PlaneGeometry(2,2));o.frustumCulled=false;return o}
 const xy=(a=0,b=0)=>new T.Vector2(a,b);
 const int=quad(integrate,{colorTex:full.texture,depthTex:full.depthTexture,smokeTex:null,smokeOn:0,nearFar:xy(.05,320),sun:xy(),res:xy(w,h),seed:0,weight:1,air:0,aperture:0,focus:0,bounce:1,flare:0,rayTint:v(1,.71,.45),focal:1},true);
 const ds=quad(down,{img:null,stepUV:xy(),extract:0}),bs=quad(blur,{img:null,d:xy()});
 const out=quad(finish,{clean:acc.texture,lo:glows[0][0].texture,mid:glows[1][0].texture,hi:glows[2][0].texture,farGlow:glows[3][0].texture,streak:line2.texture,texel:xy(1/w,1/h),time:0,exposure:1,halation:.18,streakEV:.15,amount:1.05,blackout:1,grain:.009,flash:0,chroma:.0015,contrast:1,crisp:.21,lift:v(.89,.98,1.13),gain:v(1.055,1.,.96)});
 function use(pass,to){screen.material=pass;r.setRenderTarget(to);r.render(stage,ortho)}
 function smear(from,to,x,y){bs.uniforms.img.value=from.texture;bs.uniforms.d.value.set(x/from.width,y/from.height);use(bs,to)}
 function grade(look,t){
  let src=acc;
  for(let i=0;i<glows.length;i++){
   const [a,b]=glows[i];
   ds.uniforms.img.value=src.texture;ds.uniforms.extract.value=i===0?1:0;ds.uniforms.stepUV.value.set(.94/src.width,.94/src.height);use(ds,a);
   smear(a,b,1.42,0);smear(b,a,0,1.04);src=a
  }
  smear(glows[1][0],line,6,.0);smear(line,line2,7.,.0);
  const o=out.uniforms;
  o.time.value=t;o.exposure.value=look.exposure??1;o.halation.value=look.bloom??.19;o.streakEV.value=look.streak??.18;
  o.amount.value=look.sat??1.065;o.blackout.value=look.fade??1;o.flash.value=look.flash||0;
  o.lift.value.set(...look.lift||[.862,.958,1.124]);o.gain.value.set(...look.gain||[1.056,1,.927]);
  o.contrast.value=look.contrast??1.025;o.crisp.value=look.crisp??.26;o.chroma.value=look.chroma??.00155;o.grain.value=look.grain??.011;
  use(out,null)
 }
 let offsets=[],accumulated=0;
 function begin(n){
  if(offsets.length!==n)offsets=sequence(n);
  accumulated=0;r.setRenderTarget(acc);r.setClearColor(0,0);r.clear()
 }
 function frame(scene,cam,look,reflect){
  const [x,y,j,k]=offsets[accumulated];
  const sun=look.sun||v(.42,.49,-.8).normalize();
  const focus=look.focus||12,iris=look.iris||0;
  const focal=h/(2*Math.tan(cam.fov*Math.PI/360));
  const right=iris*x,up=iris*y*1.09;
  cam.translateX(right);cam.translateY(up);
  cam.setViewOffset(w,h,j-focal*right/focus,k+focal*up/focus,w,h);cam.updateMatrixWorld();
  const s=cam.position.clone().addScaledVector(sun,100).project(cam),u=int.uniforms;
  u.nearFar.value.set(cam.near,cam.far);u.focal.value=focal;u.focus.value=focus;u.aperture.value=iris*1.774/Math.sqrt(offsets.length);
  u.sun.value.set(.5+.5*s.x,.5+.5*s.y);
  const dot=cam.getWorldDirection(v()).dot(sun);
  u.air.value=(look.shaft??.25)*smooth(.2,.8,dot);
  u.rayTint.value.set(...look.rayTint||[1,.74,.45]);
  u.flare.value=(look.flare||0)*smooth(.51,.94,dot);
  u.seed.value=43.42*accumulated;u.weight.value=1/offsets.length;u.bounce.value=look.ao??1;
  if(reflect)reflect(r,cam,accumulated,offsets.length);
  r.setRenderTarget(full);r.setClearColor(0,1);r.clear();r.render(scene,cam);
  u.smokeTex.value=look.aerosol?.render(r,cam,full.depthTexture,accumulated)||null;
  u.smokeOn.value=u.smokeTex.value?1:0;
  use(int,acc);
  cam.clearViewOffset();cam.translateX(-right);cam.translateY(-up);cam.updateMatrixWorld();
  accumulated++
 }
 return {begin,frame,grade,target:full,acc}
}
