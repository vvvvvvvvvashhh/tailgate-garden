import {T,v,PI,TAU,cos,sin,mesh,mat,hot,rand,group,block,ring,flat,bucket,c,mix} from './kit.js';
import {surfaces} from '../lighting.js';
const noise=`
float rnd(vec2 p){vec3 v=fract(vec3(p.xyx)*vec3(.1041,.11369,.13787));v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);}
float n(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(rnd(q),rnd(q+vec2(1.,0.)),f.x),mix(rnd(q+vec2(0.,1.)),rnd(q+vec2(1.,1.)),f.x),f.y);}
float cloud(vec2 p){return n(p)*.62+n(p*2.11)*.27+n(p*6.13)*.11;}
`;
export function avenue(scene,route,look,cfg,range){
 const floor=group(scene);floor.name='asphalt, curbs, sidewalks';
 const dark=look.night,wet=look.wet,half=6.32;
 const w=cfg.w<1500?640:cfg.w<2800?1080:1600,h=Math.round(w*cfg.h/cfg.w);
 const ref=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true});
 ref.texture.generateMipmaps=true;
 const mirCam=new T.PerspectiveCamera(),matP=new T.Matrix4();
 const reflectParams={asphaltReflection:{value:ref.texture},wet:{value:wet},reflMat:{value:matP},movieTime:{value:0},storm:{value:+dark}};
 const base=mat(dark?0x878997:0x9c9a96,.86,.032,{map:surfaces.road_Diffuse,roughnessMap:surfaces.road_arm,normalMap:surfaces.road_nor_gl,normalScale:new T.Vector2(.57,.57)});
 base.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,reflectParams);
  shader.vertexShader='varying vec3 roadP; varying vec2 roadUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   roadP=(modelMatrix*vec4(position,1.)).xyz;
   roadUV=uv;
  `);
  shader.fragmentShader=`
  varying vec3 roadP;varying vec2 roadUV;uniform float wet,movieTime,storm;
  uniform mat4 reflMat;uniform sampler2D asphaltReflection;
  ${noise}
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float edge=abs(roadUV.x-.5)*12.64;
   float u=roadP.z;
   float rainMask=cloud(roadP.xz*vec2(.52,.86));
   float paintNoise=clamp((diffuseColor.g*6.+.64*rainMask),0.,1.);
   float scaleDiff=fwidth(edge)+.003;
   float dash=1.-smoothstep(.075,.075+scaleDiff,abs(edge-.119));
   float stripe=1.-smoothstep(.063,.063+scaleDiff,abs(edge-5.91));
   float mark=dash*(1.-smoothstep(.425,.45,fract(u*.124)));
   float crossing=(1.-smoothstep(.124,.14,abs(fract(u/64.)-.5)*3.35))*(1.-smoothstep(.25,.3,abs(fract(edge*.892)-.5)))*smoothstep(.38,1.22,edge);
   float maskFilm=smoothstep(.1,.65,paintNoise)*.86;
   diffuseColor.rgb*=.87+cloud(roadP.xz*.27)*.38;
   diffuseColor.rgb*=1.-.49*smoothstep(4.8,6.38,edge);
   float track=abs(edge-2.79);
   diffuseColor.rgb*=1.-.21*exp(-abs(track-.89)*5.);
   diffuseColor.rgb+=maskFilm*(vec3(.93,.48,.043)*mark+vec3(.62,.59,.5)*(stripe+crossing*.71));
   float pooled=wet*(.22+.78*smoothstep(.38,.76,rainMask+.08*n(roadP.xz*7.)+diffuseColor.g*.51));
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.46,.48,.51),pooled);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=mix(max(.58,roughnessFactor),.176,pooled);
  `).replace('#include <opaque_fragment>',`
   vec4 screen=reflMat*vec4(roadP,1.);
   vec2 uv=.5+.5*screen.xy/screen.w;
   vec2 norm=texture2D(normalMap,vNormalMapUv).xy*2.-1.;
   vec2 d=norm*vec2(.063,.116)*(1.05-pooled*.72);
   d+=vec2(.005,.016)*(n(roadP.xz*6.48+vec2(movieTime*.7,0.))-.5)*storm;
   vec2 wind=vec2(.0004,.008)*(1.18-pooled);
   float fogLOD=.68+(1.-pooled)*1.43;
   vec3 ref=texture2D(asphaltReflection,clamp(uv+d,.002,.998),fogLOD).rgb*.6;
   ref+=texture2D(asphaltReflection,clamp(uv+d-wind,.002,.998),fogLOD).rgb*.2;
   ref+=texture2D(asphaltReflection,clamp(uv+d+wind,.002,.998),fogLOD).rgb*.2;
   float fresnel=pow(1.-clamp(normalize(cameraPosition-roadP).y,0.,1.),3.);
   float fade=1.-smoothstep(.43,.504,abs(uv.y-.5));
   outgoingLight=mix(outgoingLight,ref,fade*pooled*(.32+.5*fresnel));
   #include <opaque_fragment>
  `);
 };
 const pave=mat(0xd7c1a3,.89,.012,{map:surfaces.tile_Diffuse,normalMap:surfaces.tile_nor_gl,normalScale:new T.Vector2(.63,.63)});
 const curb=mat(0xc2b8a2,.8,.04,{map:surfaces.tile_Diffuse,normalMap:surfaces.tile_nor_gl});
 const curbEdge=mat(0x433c33,.78),grass=mat(0x9ec578,.96,0,{map:surfaces.grass_Diffuse});
 const [zMin,zMax]=range;
 function slab(left,right,h1,h2,rep,material){
  const arr=[],normal=[],st=[],faces=[];
  const N=Math.ceil((zMax-zMin)*1.5);
  for(let i=0;i<=N;i++){
   const z=mix(zMin,zMax,i/N),x=route(z);
   arr.push(x+left,h1,z,x+right,h2,z);
   const norm=v(h1-h2,right-left,0).normalize();
   normal.push(...norm.toArray(),...norm.toArray());st.push(0,z/rep,(right-left)/rep,z/rep);
   const j=i*2;if(i)faces.push(j-2,j,j-1,j-1,j,j+1)
  }
  const g=new T.BufferGeometry();g.setIndex(faces);
  for(const [k,a,n] of [['position',arr,3],['normal',normal,3],['uv',st,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));
  const o=mesh(floor,g,material,0,0,0,false);o.receiveShadow=true
 }
 slab(-half,half,0,0,2*half,base);
 for(const side of [-1,1]){
  function strip(a,b,ya,yb,rep,m){if(side<0)slab(-b,-a,yb,ya,rep,m);else slab(a,b,ya,yb,rep,m)}
  strip(6.32,6.35,0,.01,2,curbEdge);strip(6.35,6.395,0,.172,1.3,curb);
  strip(6.395,6.443,.172,.203,1.6,curb);strip(6.443,6.78,.203,.203,1.6,curb);
  strip(6.78,6.81,.2,.2,2,curbEdge);strip(6.81,8.61,.2,.19,2.74,pave);
  strip(8.61,52,.192,.106,5.2,grass);strip(52,138,.106,.026,8,grass)
 }
 // Index of refraction is approximated by the roughness-dependent reflection above.
 function reflection(r,cam,sample,samples,t=0){
  reflectParams.movieTime.value=t;
  const count=cfg.mirrors||2;
  if(sample!==0&&sample%Math.ceil(samples/count)!==0)return;
  mirCam.position.copy(cam.position);mirCam.position.y=-cam.position.y;
  const f=cam.getWorldDirection(v());f.y*=-1;
  mirCam.up.set(0,1,0).applyQuaternion(cam.quaternion);mirCam.up.y*=-1;
  mirCam.lookAt(f.add(mirCam.position));
  mirCam.near=cam.near;mirCam.far=cam.far;
  mirCam.projectionMatrix.copy(cam.projectionMatrix);mirCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  mirCam.updateMatrixWorld(true);matP.multiplyMatrices(mirCam.projectionMatrix,mirCam.matrixWorldInverse);
  floor.visible=false;
  const last=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=!scene.children.find(o=>o.isDirectionalLight&&o.castShadow)?.shadow.map;
  r.setRenderTarget(ref);r.setClearColor(0x132542);r.clear();r.render(scene,mirCam);
  r.shadowMap.autoUpdate=last;floor.visible=true
 }
 return {floor,reflection,ref}
}
