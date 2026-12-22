import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {surfaces} from './lighting.js';

// Tripo crowns supply the botanical volumes. Scatter 3-D leaves at the branch
// surfaces to avoid the solid distant silhouette becoming a blob at eye level.
export function foliage(mesh,id,random){
 const evergreen=id==='pine',bronze=id==='birch';
 const positions=[],normals=[],colors=[],indices=[];
 const p=mesh.geometry.attributes.position,n=mesh.geometry.attributes.normal;
 const center=new T.Vector3(),normal=new T.Vector3(),dir=new T.Vector3(),across=new T.Vector3(),q=new T.Vector3();
 const tint=new T.Color();
 const count=evergreen?740:1610;let k=0;
 for(let i=0;i<count;i++){
  let v=Math.floor(random()*p.count);
  center.fromBufferAttribute(p,v);normal.fromBufferAttribute(n,v).normalize();
  if(center.y<(evergreen?.1:.283)||center.length()<.22)continue;
  const size=.013+random()*.021;
  const base=center.clone().addScaledVector(normal,.004+.014*random());
  for(let leaf=0;leaf<5;leaf++){
   const hue=(evergreen?.275:bronze?.195:.227)+.025*random();
   tint.setHSL(hue,.43+random()*.23,(evergreen?.087:.129)+random()*.176+.079*base.y);
   dir.set(random()-.5,.52-random(),random()-.5).normalize().multiplyScalar(.88).addScaledVector(normal,.45).normalize();
   across.set(random()-.5,.5-random(),random()-.5).cross(dir).normalize();
   const start=base.clone().addScaledVector(dir,.014*random());
   let sn=dir.clone().cross(across).normalize();if(sn.dot(normal)<0)sn.negate();sn.addScaledVector(normal,.72).normalize();
   for(const [along,w,lum] of [[0,0,.75],[.62,-.43,.95],[1.28,0,1.15],[.57,.46,.92]]){
    q.copy(start).addScaledVector(dir,along*size).addScaledVector(across,w*size);
    positions.push(q.x,q.y,q.z);normals.push(sn.x,sn.y,sn.z);colors.push(tint.r*lum,tint.g*lum,tint.b*lum)
   }
   indices.push(k,k+1,k+2,k,k+2,k+3);k+=4
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);
 let mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x1c2708});
 return new T.InstancedMesh(geo,mat,180)
}
export function tailgate(scene){
 const wood=surfaces.wood_Diffuse,normal=surfaces.wood_nor_gl;
 const paint=new T.MeshStandardMaterial({map:wood,normalMap:normal,normalScale:new T.Vector2(.44,.44),color:0xbd7953,roughness:.69});
 const enamel=new T.MeshStandardMaterial({color:0x147d78,roughness:.36,metalness:.34});
 const steel=new T.MeshStandardMaterial({color:0xabbaaf,roughness:.28,metalness:.69});
 const aged=new T.MeshStandardMaterial({color:0x764839,roughness:.62,metalness:.27});
 const add=(w,h,d,x,y,z,mat,r=.004)=>{
  const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,1,r),mat);m.position.set(x,y,z);scene.add(m);return m
 };
 const top=.637,z=-.811;
 for(let i=0;i<4;i++)add(.86,.073,.029,0,top-i*.074-.037,z,paint);
 add(.907,.022,.05,0,top,z,enamel);
 add(.90,.003,.048,0,top-.013,z+.004,steel);
 for(let x of [-.425,-.23,.23,.425]){
  add(.026,.244,.018,x,top-.107,z+.016,enamel);
  for(let y of [top-.023,top-.099,top-.17]){
   let m=new T.Mesh(new T.CylinderGeometry(.0059,.0059,.006,6),steel);m.rotation.x=Math.PI/2;
   m.position.set(x,y,z+.026);scene.add(m)
  }
 }
 for(let side of [-1,1]){
  add(.063,.34,.72,side*.433,top-.18,-.496,enamel);
  add(.078,.038,.72,side*.434,top-.009,-.496,enamel);
  add(.015,.015,.696,side*.40,top-.024,-.496,steel);
 }
 const seeds=new T.InstancedMesh(new T.BoxGeometry(1,1,1),aged,142),dummy=new T.Object3D();
 let s=25;const r=()=>(s=Math.imul(s,48271)>>>0)/4294967296;
 for(let i=0;i<142;i++){
  dummy.position.set(r()*.88-.44,top+.0111,z+r()*.043-.023);dummy.scale.set(.0006+r()**3*.012,.0002,.0004+r()*.0019);dummy.rotation.y=(r()-.5)*.68;dummy.updateMatrix();seeds.setMatrixAt(i,dummy.matrix)
 }scene.add(seeds)
}
export function skyDome(tex){
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{env:{value:tex},skyEV:{value:.84},angle:{value:0},night:{value:0},sun:{value:new T.Vector3()},mist:{value:new T.Color()}},
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;uniform vec3 sun,mist;uniform float skyEV,angle,night;uniform sampler2D env;
 float hash(vec2 p){return fract(sin(dot(p,vec2(14.83,78.43)))*8347.14);}
 void main(){
 vec3 r=normalize(dir);float u=fract(.5+angle+atan(r.z,r.x)/6.2831853);
 float y=clamp(.51+asin(max(.001,r.y))*.64,.503,.95);
 vec3 c=min(vec3(3.),texture2D(env,vec2(u,y)).rgb*skyEV);
 c*=mix(vec3(.64,.96,1.16),vec3(.31,.34,.94),night);
 c=mix(mist,c,smoothstep(-.048,.162,r.y));
 float rad=length(r-sun);
 vec3 h=mix(vec3(1.,.68,.27),vec3(.46,.63,.98),night);
 c+=h*(exp(-rad*12.)*.8+exp(-rad*86.)*4.);
 c+=vec3(1.,.94,.77)*(1.-smoothstep(.031,.035,rad))*mix(9.,2.,night);
 float hills=.034+sin(u*121.)*.022+.011*sin(u*286.)+.005*cos(u*551.)+.003*sin(u*873.);
 c=mix(mist*vec3(.62,.71,.8),c,smoothstep(hills-.007,hills+.002,r.y));
 vec2 grid=vec2(u*1130.,r.y*180.);
 c+=exp(-52.*dot(fract(grid)-.5,fract(grid)-.5))*step(.989,hash(floor(grid)))*night*smoothstep(.1,.3,r.y);
 gl_FragColor=vec4(c,1.);
 }`});
 const obj=new T.Mesh(new T.SphereGeometry(175,44,28),mat);obj.renderOrder=-200;obj.frustumCulled=false;
 return obj
}
export function scatter(scene,lane,rand){
 const geo=new T.BufferGeometry();
 const pts=[],color=[];
 for(let i=0;i<330;i++){
  let x=(rand()>.5?1:-1)*(5.069-2.46*rand()**4),z=rand()*16,l=.04+rand()*.17;
  if(i<55)x*=.86;
  let a=rand()*6.28,c=new T.Color([0xce8a1d,0x85442d,0xb6883c,0xa29953,0x7b7339][i%5]);
  for(let [p,s,h] of [[0,-.08,0],[.45,-.38,0],[1,0,.064],[.1,0,0],[1,0,.064],[.36,.4,0]]){
   pts.push(x+(p*Math.cos(a)+s*Math.sin(a))*l,.011+h*l,z+(p*Math.sin(a)-s*Math.cos(a))*l);color.push(c.r,c.g,c.b)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.computeVertexNormals();
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const list=[];
 for(let j=0;j<4;j++){
  const m=new T.Mesh(geo.clone(),material);m.receiveShadow=true;m.frustumCulled=false;scene.add(m);list.push(m)
 }
 let old=NaN;
 return s=>{let k=Math.floor(s/16);
 if(old===k)return;old=k;list.forEach((m,j)=>{
 const z=16*(k-j),p=m.geometry.attributes.position;
 for(let i=0;i<p.count;i++)p.setX(i,pts[3*i]+lane(z+pts[3*i+2]));p.needsUpdate=true;m.position.z=z
 })}
}
