import * as T from 'three';

// The truck floor, the lens and the HUD never enter the reflected scene.
// The material projects world positions into a second camera under the road.
export function wetRoad(scene,camera,bed,road){
 const mirror=camera.clone(),target=new T.WebGLRenderTarget(640,360,{type:T.UnsignedByteType,depthBuffer:true,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true});
 target.texture.generateMipmaps=true;
 const matrix=new T.Matrix4(),fwd=new T.Vector3(),look=new T.Vector3();
 const u={mirrorTex:{value:target.texture},projectRoad:{value:matrix},wetness:{value:0}};
 const original=road.onBeforeCompile;
 road.onBeforeCompile=function(shader,...params){
  original.call(road,shader,...params);
  Object.assign(shader.uniforms,u);
  shader.vertexShader='varying vec3 roadXYZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  roadXYZ=(modelMatrix*vec4(position,1.)).xyz;
  `);
  shader.fragmentShader=`
  uniform sampler2D mirrorTex;
  uniform mat4 projectRoad;
  uniform float wetness;
  varying vec3 roadXYZ;
  float randR(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.0973,.1099));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float valueR(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(randR(i),randR(i+vec2(1,0)),f.x),mix(randR(i+vec2(0,1)),randR(i+1.),f.x),f.y);
  }
  `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
  #include <roughnessmap_fragment>
  vec2 wuv=roadXYZ.xz*vec2(.44,.71);
  float pools=0.;
  if(wetness>.01){
   float water=.57*valueR(wuv)+.29*valueR(wuv*2.17)+.14*valueR(wuv*6.);
   pools=smoothstep(.68-wetness*.27,.77-wetness*.24,water+.24*diffuseColor.g);
   pools=wetness*(.126+.874*pools);
   roughnessFactor=mix(roughnessFactor,.26,pools);
   diffuseColor.rgb*=1.-pools*.37;
  }
  `).replace('#include <opaque_fragment>',`
   if(wetness>.01){
    vec4 coord=projectRoad*vec4(roadXYZ,1.);
    vec2 uv=.5+.5*coord.xy/coord.w;
    vec3 perturb=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;
    uv+=vec2(.055,.15)*perturb.xy*(1.29-.79*pools);
    vec3 reflected=texture2D(mirrorTex,clamp(uv,.002,.998),1.6-pools).rgb;
    float fresnel=pow(1.-clamp(normalize(cameraPosition-roadXYZ).y,0.,1.),3.);
    outgoingLight=mix(outgoingLight,reflected,pools*(.26+.45*fresnel));
   }
   #include <opaque_fragment>
  `);
 };
 let n=0,last=-1,prev=-1;
 return (renderer,id,variant,quality)=>{
  const wet=(!quality?0:[.39,.0,.28,.98,.5,.96][id])*(variant===1?.8:1);
  u.wetness.value=wet;
  if(!wet||((n++%2!==0)&&last===id&&prev===variant))return;
  last=id;prev=variant;
  mirror.position.copy(camera.position);mirror.position.y*=-1;
  camera.getWorldDirection(fwd);fwd.y*=-1;look.addVectors(mirror.position,fwd);
  mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y*=-1;
  mirror.lookAt(look);mirror.projectionMatrix.copy(camera.projectionMatrix);mirror.updateMatrixWorld();
  matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  const flag=renderer.shadowMap.autoUpdate;
  bed.visible=false;renderer.shadowMap.autoUpdate=false;
  renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,mirror);
  renderer.shadowMap.autoUpdate=flag;bed.visible=true;
 }
}
