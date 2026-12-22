import * as T from 'three';
import {halo,rng} from './world.js';

// A rough, porous surface on painted clay. Much smoother ends to petals
// and specular catchlights in the yellow-white eyes. Avoid unlit cutouts.
export function character(mat,botanical=false){
 mat.customProgramCacheKey=()=>botanical?'garden-organic':'garden-fabric';
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 localXYZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   localXYZ=position;
   `);
   shader.fragmentShader='varying vec3 localXYZ;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    vec3 pigment=diffuseColor.rgb;
    float lime=smoothstep(.04,.29,pigment.g-pigment.r*.71-pigment.b*.26);
    float whiteArea=smoothstep(.34,.63,min(pigment.g,pigment.r));
    float moist=${botanical?'max(.48*whiteArea,lime)':'whiteArea'};
    vec3 q=fract(localXYZ*vec3(621.5,740.13,542.1));
    q+=dot(q,q.yxz+19.56);
    float pore=fract((q.x+q.z)*q.y)-.5;
    float detail=1.-smoothstep(.002,.012,length(fwidth(localXYZ)));
    diffuseColor.rgb*=1.+pore*.09*detail*(1.-moist);
    roughnessFactor=mix(roughnessFactor, .27,moist*.86);
    roughnessFactor=clamp(roughnessFactor+.18*pore*detail,.23,.84);
    `).replace('#include <opaque_fragment>',`
    float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.6);
    float facing=clamp(dot(normal,normalize(vec3(.76,.83,.18))),.0,1.);
    float rim=edge*(.085+facing*.69);
    outgoingLight+=rim*(pigment+vec3(.16,.095,.061))*vec3(1.04,.82,.64);
    ${botanical?`
    float sss=pow(clamp(dot(normal,normalize(vec3(-.2,.9,.23))),.0,1.),2.1);
    outgoingLight+=pigment*sss*(lime*.32+.08)*vec3(1.,.74,.49);
    `:''}
    #include <opaque_fragment>
   `);
 }
}

// Narrow lawn strips follow the same curve as the sidewalk in world space.
export function verge(scene,lane){
 const rand=rng(2571),pos=[],col=[],indices=[],normals=[];
 const v=new T.Vector3(),green=new T.Color();
 let k=0;
 for(let i=0;i<4800;i++){
  let x=(rand()>.5?1:-1)*(6.91+rand()**1.7*2.31),z=rand()*16;
  const broad=rand()>.91,l=.061+rand()**2*(broad?.47:.205);
  green.setHSL(.205+rand()*.061,.44+rand()*.3,.13+rand()*.25);
  for(let j=0;j<(broad?4:2);j++){
   const a=rand()*6.28,w=broad?.058:.021,dx=Math.cos(a),dz=Math.sin(a),tilt=rand()*.88+.2;
   v.set(dz*.7,.7,dx*.7).normalize();
   for(let [s,t,y,lum] of [[-1,0,0,.45],[1,0,0,.45],[.61,.2,.69,.9],[-.61,.2,.69,.9],[0,1,1,1.3]]){
    pos.push(x+w*s*dx-t*l*dz*tilt,.105+l*y,z+w*s*dz+t*l*dx*tilt);
    col.push(green.r*lum,green.g*lum,green.b*lum);
    normals.push(v.x,v.y,v.z)
   }indices.push(k,k+1,k+2,k,k+2,k+3,k+2,k+4,k+3);k+=5
  }
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geometry.setIndex(indices);
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const list=Array.from({length:3},()=>{const m=new T.Mesh(geometry.clone(),mat);m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m});
 let old=-1,route=-1;
 return (s,key)=>{
  const a=Math.floor(s/16);
  if(old===a&&key===route)return;old=a;route=key;
  list.forEach((m,j)=>{
   const z=(a-j)*16,p=m.geometry.attributes.position;
   if(z===m.userData.slice&&key===m.userData.route)return;
   m.userData.slice=z;m.userData.route=key;m.position.z=z;
   const lut=Array.from({length:201},(_,i)=>lane(z+i*.1-.7));
   for(let i=0;i<p.count;i++){
    const l=10*(pos[i*3+2]+.7),k=Math.floor(l);
    p.setX(i,pos[i*3]+lut[k]+(lut[k+1]-lut[k])*(l-k))
   }p.needsUpdate=true
  })
 }
}
export function footprint(scene){
 const mat=new T.MeshBasicMaterial({color:0x110917,map:halo,transparent:true,opacity:.72,depthWrite:false});
 const geo=new T.PlaneGeometry(1,1).rotateX(-Math.PI*.5);
 const m=new T.InstancedMesh(geo,mat,240),model=new T.Object3D();
 m.frustumCulled=false;scene.add(m);m.count=0;
 return {clear(){m.count=0;m.instanceMatrix.needsUpdate=true},
  add(x,z,w,d,angle,y=.149){
   if(m.count>=240)return;
   model.position.set(x,y,z);model.scale.set(w,1,d);model.rotation.y=angle;model.updateMatrix();
   m.setMatrixAt(m.count++,model.matrix)
  }}
}
