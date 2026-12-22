import * as T from 'three';
import {foliage,tailgate,skyDome,scatter} from './detail.js';
import {character,verge,footprint} from './finish.js';
import {wetRoad} from './reflections.js';
import {atmosphere} from './atmosphere.js';
import {surfaces} from './lighting.js';
import {models,copy} from './assets.js';
export const PI=Math.PI, clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x)),lerp=(x,y,t)=>x+(y-x)*t;
export function rng(n){return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}}
export function painted(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');fn(ctx,w,h);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.wrapS=map.wrapT=T.RepeatWrapping;return map
}
function asphalt(){
 return painted(1024,1536,(g,w,h)=>{
 const rand=rng(901),im=g.createImageData(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let x=i/w,u=Math.min(x,1-x),q=(rand()+rand()+rand()-1.5)*38+5*Math.cos(i*.113)*Math.cos(j*.033)+5*Math.sin(i*.055+j*.018)-Math.exp(-u*14)*39;
 for(let p of [.137,.335,.415])q-=Math.exp(-(((u-p)/.036)**2))*12;
 if(rand()<.009)q-=40;
 const k=4*(j*w+i);im.data[k]=130+q;im.data[k+1]=126+q;im.data[k+2]=133+q;im.data[k+3]=255
 }g.putImageData(im,0,0);
 for(let i=0;i<450;i++){let x=rand()*w,y=rand()*h;g.fillStyle=rand()>.5?'#dfdbcf32':'#2f293112';g.fillRect(x,y,rand()*4,rand()*20)}
 for(let i=0;i<8;i++){let x=rand()*w,y=rand()*h;g.beginPath();g.moveTo(x,y);for(let j=0;j<10;j++){x+=rand()*35-17;y+=rand()*25;g.lineTo(x,y)}g.strokeStyle='#574b5235';g.lineWidth=1+rand()*3;g.stroke()}
 for(let x of [38,975]){g.fillStyle='#fff9d7bf';g.fillRect(x,0,11,h)}
 for(let y=0;y<h;y+=512){g.fillStyle='#ffe290ec';g.fillRect(505,y+60,15,295)}
 for(let i=0;i<2000;i++){g.fillStyle='#574b522e';g.fillRect(496+rand()*32,rand()*h,rand()*3,rand()*5)}
 })
}
function brick(){
 return painted(128,512,(g,w,h)=>{g.fillStyle='#e6d0a2';g.fillRect(0,0,w,h);let r=rng(618);for(let i=0;i<4;i++){g.fillStyle=i%2?'#ebd9c0':'#e6d7c1';g.fillRect(0,i*128,w,127);g.fillStyle='#b1a395';g.fillRect(0,i*128,w,3);g.fillStyle='#fff4d5';g.fillRect(0,i*128+3,w,2)}
 for(let i=0;i<5000;i++){g.fillStyle='#45201316';g.fillRect(r()*w,r()*h,1,2)}})
}
export const halo=painted(128,128,g=>{let d=g.createRadialGradient(64,64,0,64,64,64);d.addColorStop(0,'#fff');d.addColorStop(.36,'#ffffff80');d.addColorStop(.75,'#ffffff19');d.addColorStop(1,'#fff0');g.fillStyle=d;g.fillRect(0,0,128,128)});
const skies=[
 [0x319cde,0xfff0cf,0xffefcb,0xfff8eb,0xa5badf,0x92bc49,2.15,2.45],
 [0x388cdf,0xffe8a6,0xffdf9a,0xffefd5,0xd5b383,0xb1c84a,2.12,2.6],
 [0x218dda,0xf3f7fa,0xffefd6,0xfff7eb,0xb7c5dc,0x7eb755,1.9,2.75],
 [0x3a91cb,0x90ecee,0xe4f6ff,0xdaedff,0x7ccce4,0x54cba9,2.13,2.24],
 [0xbe659b,0xffc78f,0xffab69,0xffbc9d,0xae8bdc,0x91a057,1.86,2.85],
 [0x141948,0x987fc6,0xadc6ff,0x91bfff,0x6c79b4,0x38607c,1.36,1.78]
];
const noise=painted(256,256,g=>{const r=rng(191),d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){d.data[i]=r()*255;d.data[i+3]=255}g.putImageData(d,0,0)});noise.colorSpace=T.NoColorSpace;
function sky(){
 const mat=new T.ShaderMaterial({depthWrite:false,side:T.BackSide,fog:false,uniforms:{north:{value:new T.Color},south:{value:new T.Color},clock:{value:0},weather:{value:0},noiseMap:{value:noise}},
 vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;uniform vec3 north,south; uniform sampler2D noiseMap; uniform float clock,weather;
 float n(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return texture2D(noiseMap,(i+f+.5)/256.).r;}
 float field(vec2 p){return n(p)*.57+n(p*2.1)*.25+n(p*4.2)*.13+n(p*8.1)*.05;}
 void main(){
 vec3 d=normalize(dir);float t=max(0.,d.y);
 vec3 col=mix(south,north,smoothstep(-.15,.55,pow(t,.67)));
 float night=step(4.5,weather);
 vec2 p=(d.xz/(.25+t))*4.+vec2(clock*.01,0.);
 vec3 sun=normalize(vec3(weather<3.5?-0.42:.45,weather>3.5?.253:.42,-1.));
 float radius=length(d-sun);float halo=pow(max(0.,dot(d,sun)),26.);
 col+=mix(vec3(1.,.76,.42),vec3(.35,.43,.70),night)*halo*.45;
 col+=vec3(1.,.98,.85)*smoothstep(.053,.05,radius);
 float s=n(floor(vec2(atan(d.x,-d.z),d.y)*280.));
 col+=vec3(1.)*step(.993,s)*night*smoothstep(.03,.25,t);
 float f=field(p);
 float clouds=smoothstep(.48,.61,f)*smoothstep(.01,.08,t);
 vec3 light=mix(vec3(1.,.97,.92),vec3(.20,.18,.45),night);
 col=mix(col,mix(col*.85,light,smoothstep(.39,.63,field(p+vec2(.02,.19)))),clouds*.93);
 float hills=.06+n(vec2(d.x*7.,17.))*.07+sin(d.x*28.)*.013;
 col=mix(mix(south*.62,north,.39),col,smoothstep(hills-.005,hills,t));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
 const m=new T.Mesh(new T.SphereGeometry(190,48,32),mat);m.frustumCulled=false;m.renderOrder=-100;return m
}
const route=[
 ['cedarhouse','maplehouse','boardwalk','cedarhouse','maplehouse'],['redbarn','orchard','maplehouse','mill','orchard'],['market','store','billboard','cartstand','shop'],['pool','palmtree','waterslide','parasolstand','boardwalk'],['tentreal','stall','funwheel','tent','stall'],['boardwalk','cedarhouse','redtower','maplehouse','boardwalk']
];
const alternates={boardwalk:'cedarhouse',redbarn:'barn',palmtree:'palm',waterslide:'slide',funwheel:'wheel',tentreal:'tent',billboard:'market',redtower:'tower',sycamore:'mapletree',roses:'leafhedge',beetle:'parked'};
const farIds=['cedarhouse','mill','store','waterslide','funwheel','redtower'];
const prefabs=['tree','oak','home','house','truck','light','pump','mail','fence','bush'];
export function patio(renderer){
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(50,16/9,.08,260);
 const sunlight=new T.DirectionalLight(0xffefd9,2.2),fill=new T.HemisphereLight(0xfff8ee,0xc9c5e1,1.9);
 sunlight.castShadow=true;sunlight.shadow.mapSize.set(2048,2048);sunlight.shadow.normalBias=.028;sunlight.shadow.bias=-.00032;sunlight.shadow.radius=2;
 Object.assign(sunlight.shadow.camera,{near:2,far:98,left:-28,right:28,top:28,bottom:-28});sunlight.shadow.camera.updateProjectionMatrix();
 const rim=new T.DirectionalLight(0xffcb88,1.05);rim.position.set(2,4,-6);
 let sk=sky();scene.add(sunlight,sunlight.target,fill,rim,sk);
 const root=new T.Group();scene.add(root);
 const chunks=new Map(),ribbons=[],road=new T.MeshStandardMaterial({map:asphalt(),roughness:.87}),lawn=new T.MeshStandardMaterial({roughness:1}),pave=new T.MeshStandardMaterial({map:brick()}),edge=new T.MeshStandardMaterial({color:0xe6cfb2}),stripe=new T.MeshStandardMaterial({color:0x967445});
 const bed=new T.Group();root.add(bed);
 const fog=scene.fog=new T.FogExp2(0xffebcc,.014);
 let chapter=0,variant=0,pass=0,layouts=[],focal=null,lastSlice=-9999;
 let lighting=surfaces.day_hdri;
 if(lighting){
  sk.visible=false;
  scene.background=lighting.texture;
  const base=surfaces.road_Diffuse,detail=surfaces.road_nor_gl,arm=surfaces.road_arm;
  road.map=base;road.normalMap=detail;road.normalScale.set(.74,.74);road.roughnessMap=arm;
  road.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float stripe=abs(vMapUv.x-.5);
    float f=fract(vMapUv.y*2.0);
    float w=smoothstep(.441,.449,stripe)*(1.-smoothstep(.46,.463,stripe));
    float m=smoothstep(.009,.008,stripe)*smoothstep(.0,.02,f)*(1.-smoothstep(.51,.52,f));
    float wear=smoothstep(.067,.159,diffuseColor.g);
    diffuseColor.rgb+=mix(.38,.67,wear)*(vec3(.98,.89,.79)*w+vec3(1.,.56,.105)*m);
    diffuseColor.rgb*=1.-smoothstep(.36,.5,stripe)*.42;
    diffuseColor.rgb*=1.-.11*exp(-abs(stripe-.227)*49.);
    `);
  };
  pave.map=surfaces.tile_Diffuse;pave.normalMap=surfaces.tile_nor_gl;pave.normalScale.set(.55,.55);
  lawn.map=surfaces.grass_Diffuse;
 }
 const reflect=wetRoad(scene,camera,bed,road);
 const lane=s=>Math.sin(s*.038+variant*3)*(5.4+chapter*.45+variant*.8)+Math.sin(s*.078+variant)*(1.5+.19*variant)+Math.sin(s*.018+variant*8)*4;
 const slope=s=>(lane(s+.5)-lane(s-.5));
 function strip(left,right,h1,h2,rep,m){
  const buf=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(142*3),3),uv=new T.BufferAttribute(new Float32Array(142*2),2),idx=[];
  for(let i=0;i<70;i++){let a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}
  buf.setIndex(idx);buf.setAttribute('position',pos);buf.setAttribute('uv',uv);buf.setAttribute('normal',new T.BufferAttribute(new Float32Array(Array.from({length:142},()=>[0,1,0]).flat()),3));const g=new T.Mesh(buf,m);
  g.receiveShadow=true;g.frustumCulled=false;bed.add(g);
  ribbons.push((s)=>{for(let i=0;i<=70;i++){
   let z=s-126+2*i,x=lane(z),u=i*2;
   pos.setXYZ(u,x+left,h1,z);pos.setXYZ(u+1,x+right,h2,z);uv.setXY(u,0,z/rep);uv.setXY(u+1,1,z/rep);
  }pos.needsUpdate=uv.needsUpdate=true});
 }
 strip(-5.1,5.1,0,0,10,road);for(const side of [-1,1]){
   function piece(a,b,y,z,mat,tex=6){if(side<0)strip(-b,-a,z,y,tex,mat);else strip(a,b,y,z,tex,mat)}
   piece(5.1,5.24,.001,.14,edge);piece(5.24,5.53,.14,.14,edge);piece(5.53,6.9,.14,.14,pave,2);piece(6.9,8,.13,.13,lawn);piece(8,53,.13,-.01,lawn);piece(5.49,5.53,.142,.142,stripe)
 }
 const air=surfaces.day_hdri?skyDome(surfaces.day_hdri.texture):null; if(air)scene.add(air);
 const grassBlades=verge(root,lane),ao=footprint(root);
 const animateAir=atmosphere(scene,lane,slope);
 const debris=scatter(root,lane,rng(548));
 const matrix=new T.Matrix4(),tmp=new T.Object3D();
 function updateZone(index){
  if(index===lastSlice)return;lastSlice=index;
  ao.clear();for(const [,b] of chunks)b.count=0;
  function place(id,x,z,h,rot,scaleX=1,scaleY=1,scaleZ=1,y=.08,shade=0xffffff){
   if(!models[id])id=alternates[id]||id;
   const model=models[id];if(!model)return;
   let b=chunks.get(id);
   if(!b){
    let mesh;model.outer.traverse(o=>{if(o.isMesh)mesh=o});if(!mesh)return;
    model.outer.updateMatrixWorld(true);
    const inst=new T.InstancedMesh(mesh.geometry,mesh.material,180);inst.frustumCulled=false;inst.receiveShadow=true;inst.castShadow=!['hydrant','leafhedge','roses'].includes(id);inst.count=0;
    root.add(inst);b={mesh:inst,base:mesh.matrixWorld.clone(),count:0};if(['mapletree','birch','sycamore','pine','orchard'].includes(id)){b.leaves=foliage(mesh,id,rng(3542+id.length));b.leaves.frustumCulled=false;b.leaves.receiveShadow=true;b.leaves.instanceMatrix=inst.instanceMatrix;root.add(b.leaves)}chunks.set(id,b)
   }
   if(b.count>=180)return;
   tmp.position.set(lane(z)+x,y,z);tmp.rotation.set(0,rot+Math.atan(slope(z)),0);
   tmp.scale.set(scaleX*h,scaleY*h,scaleZ*h);tmp.updateMatrix();matrix.multiplyMatrices(tmp.matrix,b.base);
   if(id==='beetle'||id==='parked'||id==='gardenwall'||id==='picket'||id==='leafhedge'||id==='roses'||id==='pipe'||id==='bluebox'||id==='pump'||id==='cartstand'||id==='market'||h>6){
   const factor=(id==='pipe'?.49:h>6?1.45:1.92);
   ao.add(tmp.position.x,z,Math.max(.95,model.s.x*tmp.scale.x*factor),Math.max(1.2,model.s.z*tmp.scale.z*factor),tmp.rotation.y)
   }
   b.mesh.setMatrixAt(b.count,matrix);b.mesh.setColorAt(b.count,new T.Color(shade));b.count++
  }
  for(let a=index-6;a<=index+1;a++){
   const rand=rng(a*7183+chapter*43585+variant*73),i=Math.abs(a);

   for(const side of [-1,1]){
    let z=a*14+side*2,rot=side<0?0:PI;
    let j=(i+(side===1?3:0)+variant)%layouts.length;
    let id=layouts[j];
    if(['funwheel','redtower','mill','waterslide'].includes(id)){
     if((Math.floor(i/layouts.length)%2===0)!==(side===1))id=['cedarhouse','redbarn','shop','boardwalk','tentreal','maplehouse'][chapter]
    }
    if(id==='stall'&&i%2===0)id='tentreal';
    if(chapter===3&&id==='pool')id='palmtree';
    if(chapter===2&&id==='shop'&&i%2===0)id='signboard';
    if(!models[id])id=alternates[id]||'cedarhouse';
    let h=({redbarn:8.5,barn:8,orchard:4.5,mill:12,billboard:7,market:7,signboard:5,shop:6,store:9,cartstand:4,pool:6,palmtree:10,palm:9,slide:10,waterslide:12,parasolstand:4,tent:8,tentreal:8,stall:5,wheel:16,funwheel:17,tower:17,redtower:17})[id]||7.6+rand()*2.4;
    const spread=Math.max(h*models[id].s.x/2+9.1,13.5);
    const key=['wheel','funwheel','tower','redtower','mill','store','slide','waterslide'].includes(id);
    place(id,side*(spread+rand()*1.1),z,h,rot+(key?side*.57:0)+(rand()-.5)*.23,1,1,1,.125,[0xffffff,0xfff4de,0xe7f2ff,0xffeff1][i%4]);
    let family=chapter===3?['palmtree','pine','palmtree']:chapter===1?['mapletree','birch','sycamore']:['mapletree','sycamore','birch'];
    let leaf=family[(i+(side===1?1:0))%3];
    if(!key&&i%4!==2)place(leaf,side*(8.37+rand()*1.3),z+4.9,4.1+rand()*2.3,rand()*6,1,1,1,.04);
    if(a>=index-4)place(leaf==='mapletree'?'pine':'mapletree',side*(19.3+rand()*3),z-6.4,8+rand()*4,rand()*6,1.12,1,1,.025,0xe1edcd);
    if(chapter===0||chapter===5||chapter===1){
     if(i%4===1&&models.gardenwall){for(let k=-1;k<2;k++)place('gardenwall',side*8.16,z+k*3.06,.94,rot,1,1,3.1/models.gardenwall.s.z,.11)}
     else for(let k=-1;k<2;k++)place('picket',side*8.2,z+k*3.22,1.22,rot+PI*.5,1.07,1,1,.1);
    }
    if((i+(side===1?0:2))%4===1)place('beetle',side*(chapter===2?8.36:9.9),z-3.4,1.72,rot+PI*.5,1,1,1,.065);
    if(a>=index-4){
     for(let k=0;k<3;k++){
      place(k===1?'roses':'leafhedge',side*(7.86+rand()*.25),z-5.5+k*3.8,1.04+rand()*.34,rot+rand()*.35,1.04,.83,1.38,.02,k===1?0xffeacd:0xeafaef);
      if(a>=index-2)place('hydrant',side*7.27,z-4.7+k*3.76,.49,rot+rand(),1.1,.84,1.5,.12);
     }
    }
    if((i+(side>0?1:0))%2===0||chapter===5)place('pipe',side*6.53,z-4.8,4.72,-side*1.571,.51,.9,.54,.13);
    if(chapter===3&&i%2===0)place('sprinkler',side*6.59,z+2.6,.7,rot,.95,1,.95,.12);
    else if(i%3===0)place('pump',side*6.62,z+1.4,.78,rot,.92,1,.89,.13);
    else if(chapter!==3&&i%2===1)place('bluebox',side*6.52,z+.6,1.09,rot,.62,1,.65,.14);
   }
  }
  for(const [,b] of chunks){b.mesh.count=b.count;if(b.leaves)b.leaves.count=b.count;b.mesh.instanceMatrix.needsUpdate=true;if(b.mesh.instanceColor)b.mesh.instanceColor.needsUpdate=true}
 }
 const arch=copy('arch',8.6,-PI/2);arch.visible=false;scene.add(arch);
 function gate(s){
  const z=s+8;arch.position.set(lane(z),0,z);arch.rotation.y=Math.atan(slope(z));arch.scale.set(1.28,.89,.68);arch.visible=true
 }
 function setZone(zone,part=0){
  arch.visible=false;
  chapter=zone;variant=part;const [top,bottom,sun,hemi,bounce,grass,intensity,direct]=skies[zone];
  layouts=route[zone];sk.material.uniforms.north.value.setHex(top);sk.material.uniforms.south.value.setHex(bottom);sk.material.uniforms.weather.value=zone;
  sunlight.color.setHex(sun);sunlight.intensity=direct;fill.color.setHex(hemi);fill.groundColor.setHex(bounce);fill.intensity=intensity;
  fog.color.setHex(bottom);fog.density=zone===5?.019:.0148;rim.intensity=zone===5?1.95:1.15;rim.color.setHex(zone===5?0xffc886:0xffeabd);
  lawn.color.setHex(grass);road.roughness=zone===3||zone===5?.34:.87;road.color.setHex(zone===5?0x8c92c4:zone===3?0xb5cede:0xffffff);lastSlice=-9999;
  if(lighting){
   const l=zone===4?surfaces.eve_hdri:lighting;
   scene.environment=l.env;scene.background=null;scene.backgroundRotation.y=-.3;scene.environmentRotation.y=-.3;
   scene.backgroundIntensity=(zone===5?.014:zone===4?.76:.65)/l.avg;
   scene.environmentIntensity=(zone===5?.065:.32)/l.avg;
   fill.intensity=zone===5?.22:.39;sunlight.intensity=zone===5?1.73:zone===4?5.7:4.45;
   rim.intensity=zone===5?.93:.28;
   fog.density=zone===5?.020:.0124;fog.color.setHex([0xcad7dd,0xe0b786,0xbec8ce,0x85bfd8,0xe29c76,0x675b97][zone]);
   let u=air.material.uniforms;u.env.value=l.texture;u.skyEV.value=(zone===5?.069:zone===4?.95:.92)/l.avg;u.night.value=+(zone===5);u.mist.value.copy(fog.color);u.angle.value=.17+zone*.072+part*.135;
   u.sun.value.set(zone===4?-.36:.43,zone===4?.16:.31,-1).normalize();
   lawn.color.setHex(0xb6d68a);road.roughness=zone===3?.47:zone===5?.38:.88;
   road.color.setHex(0xffffff)
  }
 }
 function update(s,t,shake=0,tilt=0){
  if(air){
   const sunspot=.5+.5*Math.sin(.123*t+.015*s+chapter*.8);
   const tint=chapter===5?.069:chapter===4?.95:.92;
   const sky=chapter===4?surfaces.eve_hdri:surfaces.day_hdri;
   air.material.uniforms.skyEV.value=tint*(1.-.078*variant+.112*sunspot)/sky.avg;
   const bright=chapter===5?1.73:chapter===4?5.7:4.45;
   sunlight.intensity=bright*(.81+.23*sunspot+.066*variant);
  }
  const x=lane(s),y=2.18+.018*Math.sin(s*2.9)+Math.sin(s*.55)*.024;
  camera.position.set(x+shake*(Math.random()-.5),y+shake*(Math.random()-.5),s);
  camera.lookAt(lane(s-11),1.08,s-11);camera.rotateZ(tilt+Math.sin(s*.038+variant*3)*.018+(slope(s)-slope(s-11))*.035);camera.updateMatrixWorld();
  if(air)air.position.copy(camera.position);debris(s);grassBlades(s,chapter*3+variant);animateAir(s,t,chapter,variant);
  sk.position.copy(camera.position);sk.material.uniforms.clock.value=t;
  const z=s-14,tx=lane(z);if(arch.visible&&s-arch.position.z>84)arch.visible=false;sunlight.position.set(tx+(chapter===4?-12:15),chapter===4?13:chapter===5?24:18,z-33);sunlight.target.position.set(tx,0,z);
  updateZone(Math.floor(s/14));for(let fn of ribbons)fn(Math.floor(s))
 }
 setZone(0);return {scene,camera,root,gate,mirror:(r,q)=>reflect(r,chapter,variant,q),get chapter(){return chapter},lane,slope,setZone,update,sunlight}
}
export {cockpit} from './cockpit.js';
