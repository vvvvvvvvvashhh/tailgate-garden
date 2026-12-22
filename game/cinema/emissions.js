import {T,PI,TAU,rad,sin,cos,abs,exp,v,V,c,clamp,mix,smooth,lin,rand,hash,fract,bell,pulse,group,mat,hot,mesh,orb,ring,wire,cylinder,block,bucket,flat,peel,bake} from './kit.js';
import {aerosol} from './aerosol.js';
const UP=v(0,1,0),Z=v(0,0,1),X=v(1,0,0);
export const fireGold=0xffb417,iceBlue=0x49f7ff;
const pigment=(x,k=1)=>x.isColor?x.clone().multiplyScalar(k):c(x,k);
const vec=(p)=>p.isVector3?p:v(...p);
export function rise(from,to,s,h=0,bend=0){
 const p=V(from).lerp(vec(to),s);
 const f=4*s*(1-s);p.y+=f*h;p.x+=bend*f;return p
}
export function launch(from,direction,t,gravity=9.81){
 return V(from).addScaledVector(vec(direction),t).addScaledVector(UP,-.5*gravity*t*t)
}
function flowerShape(leaf){
 const w=8,h=14,g=new T.PlaneGeometry(1,1,w,h),p=g.attributes.position;
 for(let j=0;j<p.count;j++){
  const u=2*p.getX(j),t=p.getY(j)+.5;
  const s=sin(t*PI),wide=(.031+Math.pow(Math.max(s,0),leaf?.78:.463))*(leaf?.56:.29+.461*t);
  const curve=leaf?.127+.13*sin(t*3):.22+.174*sin(t*3);
  p.setXYZ(j,u*wide,(t-.5)*1.657+.022*u*u*s,(.281*cos(PI*t-1.42)-.24*t+.064*u*sin(8*t))*1.08+curve*u*u*s*.94)
 }
 g.computeVertexNormals();return g
}
function flakes(){
 const g=new T.IcosahedronGeometry(1,0),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  p.setXYZ(i,x*(1-.45*y),y,z*(1-.44*y))
 }g.computeVertexNormals();return g
}
function petalMaterial(silk){
 const m=mat(0xffffff,silk?.395:.525,.055,{side:T.DoubleSide});
 m.customProgramCacheKey=()=>silk?'velvet-leaf':'leaf';
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 panelUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n panelUV=uv;');
  shader.fragmentShader='varying vec2 panelUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float u=panelUV.x-.5;
    float veins=pow(max(.0,sin((abs(u)-panelUV.y*.159)*137.)),5.);
    float j=abs(u*2.);
    float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    vec3 pig=diffuseColor.rgb;
    outgoingLight*=.92+.13*veins;
    outgoingLight+=pig*(.11+.29*edge+.076*veins+.12*panelUV.y);
    outgoingLight+=vec3(1.,.48,.095)*pow(1.-panelUV.y,4.)*.517;
    outgoingLight+=vec3(.5,.31,.106)*exp(-55.*j)*.33;
    #include <opaque_fragment>
  `)
 };return m
}
function crystalline(){
 const m=new T.MeshStandardMaterial({color:0xd1ffff,roughness:.137,metalness:.39,side:T.DoubleSide,transparent:true,opacity:.867,depthWrite:true,emissive:0x074269,emissiveIntensity:.23});
 m.customProgramCacheKey=()=>'quartz';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 phaseIce; varying vec2 facet;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   phaseIce=position;
   facet=uv;
  `);
  s.fragmentShader=`
   varying vec3 phaseIce;varying vec2 facet;
   vec2 rx(vec2 q){vec3 p=fract(vec3(q.xyx)*vec3(.1031,.10169,.13787));p+=dot(p,p.yzx+31.87);return fract((p.xx+p.yz)*p.zy);}
   vec3 iceRift(vec2 uv){
    vec2 base=floor(uv),unit=fract(uv);
    float d0=9.,d1=10.,shade=0.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 k=vec2(float(i),float(j)),r=rx(base+k);
      vec2 d=k-unit+r;
      float dd=dot(d,d);
      if(dd<d0){d1=d0;d0=dd;shade=r.x;}else if(dd<d1)d1=dd;
    }
    return vec3(d1-d0,d0,shade);
   }
  `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec3 h=phaseIce;
   float m=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
   vec2 xy=vec2(h.x+h.z*.73,h.y*4.8+h.x*.379);
   vec3 a=iceRift(xy*1.773+.173*sin(xy*3.12));
   vec3 b=iceRift(xy*5.426+vec2(.075*cos(h.x*16.),.12*sin(h.y*23.)));
   float fine=1.-smoothstep(.0013,.047,b.x);
   float fracture=1.-smoothstep(.001,.034,a.x);
   float bar=smoothstep(.67,.89,.5+.5*sin(h.x*12.+h.y*8.+h.z*24.));
   diffuseColor.rgb*=mix(vec3(.095,.144,.287),vec3(.78,.99,1.),smoothstep(-.9,1.,h.y))*(.25+.63*a.z+.25*b.z);
   roughnessFactor=.11+b.z*.122;
   diffuseColor.a=clamp(.47+.36*a.z+pow(m,2.)*.42+fracture*.22,.0,1.);
  `).replace('#include <opaque_fragment>',`
   float edges=1.-smoothstep(.013,.047,min(facet.x,1.-facet.x));
   float fleck=pow(a.z,6.)+pow(b.z,9.);
   outgoingLight*=.48+bar*.49;
   outgoingLight+=vec3(.08,.57,1.)*(.153+.047*bar+.111*fleck+edges*.882+.13*a.z+1.35*m*m);
   outgoingLight+=vec3(.39,.84,1.)*(fracture*.673+fine*.264)*(fleck+.062+max(0.,-.38-h.y)*.3);
   outgoingLight+=vec3(.47,.83,1.)*pow(max(0.,h.y),6.)*.863;
   #include <opaque_fragment>
  `)
 };
 return m
}
function shards(){
 const p=[],idx=[],uv=[];
 for(let i=0;i<6;i++){
  const a=i/6*TAU,h=.42+.072*sin(i*8);
  p.push(.53*cos(a),-1,.53*sin(a),cos(a),h,sin(a),.18,1.0,.28);
  uv.push(i%2,0,i%2,.58,.5,1);
  const j=i*3,k=(i+1)%6*3;
  idx.push(j,j+1,k,k,j+1,k+1,j+1,j+2,k+1)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const s=g.toNonIndexed();s.computeVertexNormals();return s
}
// Tapered circular or elliptical cross-sections following the actual velocity in three axes.
function filament(to,style='glow',limit=60160){
 const bright=style==='glow',water=style==='water',plasma=style==='halo';
 const g=new T.BufferGeometry(),stride=3;
 const attrib=name=>{
  const a=new T.BufferAttribute(new Float32Array(limit*stride),stride);a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a
 };
 const p=attrib('position'),norm=attrib('normal'),colors=attrib('color');
 const ixs=new T.BufferAttribute(new Uint32Array(limit*6),1);ixs.setUsage(T.DynamicDrawUsage);g.setIndex(ixs);
 const m=bright||plasma?hot(0xffffff,1,{vertexColors:true,transparent:plasma,opacity:plasma?.474:1,blending:plasma?T.AdditiveBlending:T.NormalBlending,depthWrite:!plasma}):mat(0xffffff,water?.133:.35,.19,{vertexColors:true});
 if(water){
  m.customProgramCacheKey=()=>style;
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float r=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
   outgoingLight+=diffuseColor.rgb*(.52+1.81*r)+vec3(.37,.79,1.)*r*r;
   #include <opaque_fragment>
  `)}
 }
 const a=mesh(to,g,m,0,0,0,false);a.frustumCulled=false;
 let head=0,nd=0;
 const forward=v(),perp=v(),bitan=v(),next=v(),normal=v(),ref=v(),pt=v();
 function tube(ps,w,color,ns=6,twist=0,squeeze=1){
  if(ps.length<2)return;
  if(head+ns*ps.length>limit)throw Error('Filament limit '+style);
  const sample=typeof w==='function'?w:null,col=typeof color==='function'?color:null,constant=col?null:pigment(color);
  for(let i=0;i<ps.length;i++){
   const t=i/(ps.length-1),at=vec(ps[i]);
   forward.copy(vec(ps[Math.min(i+1,ps.length-1)])).sub(vec(ps[Math.max(i-1,0)]));
   if(forward.lengthSq()<1e-9)forward.set(0,1,0);else forward.normalize();
   if(i===0)ref.copy(abs(forward.y)>.944?X:UP);
   {
    perp.crossVectors(forward,ref);
    if(perp.lengthSq()<.0001)perp.crossVectors(forward,abs(forward.y)>.85?X:UP);
    perp.normalize();bitan.crossVectors(perp,forward).normalize();ref.copy(bitan)
   }
   const rgb=col?col(t,i):constant,r=Math.max(.00005,sample?sample(t,i):w);
   for(let k=0;k<ns;k++){
    const phi=k/ns*TAU+t*twist;
    normal.copy(perp).multiplyScalar(cos(phi)).addScaledVector(bitan,sin(phi)*squeeze);
    pt.copy(at).addScaledVector(normal,r);normal.normalize();
    p.setXYZ(head,pt.x,pt.y,pt.z);norm.setXYZ(head,normal.x,normal.y,normal.z);
    colors.setXYZ(head,rgb.r,rgb.g,rgb.b);
    if(i>0){
     const j=head,jn=k===ns-1?head-ns+1:head+1;
     ixs.setXYZ(nd,j-ns,j,jn-ns);ixs.setXYZ(nd+3,jn-ns,j,jn);
     nd+=6
    }
    head++
   }
  }
 }
 function finish(){
  a.visible=!!head;if(!head)return;
  g.setDrawRange(0,nd);
  for(const b of [p,norm,colors,ixs]){b.clearUpdateRanges();b.addUpdateRange(0,b===ixs?nd:head*3);b.needsUpdate=true}
 }
 return {reset(){head=0;nd=0},finish,tube,object:a}
}
const hues=[0xff3446,0xff5462,0xff9e0c,0xffde62,0xff89a0,0xff3554,0xff613b];
export function effects(set,cfg){
 const {scene,cam,lighting,at,lane,angle,area}=set;
 const night=!!lighting.p.night,evening=!!lighting.p.eve,coast=area==='coast';
 const air=aerosol(set,cfg),cloud=air.cloud;
 const root=group(scene);root.name='Atmosphere and broken objects';
 const all=[],inst=(g,m,n,shadow=false)=>{const p=bucket(root,g,m,n,shadow);all.push(p);return p};
 const shard=inst(shards(),crystalline(),1550,true);
 const ice=inst(flakes(),mat(0xffffff,.24,.55,{emissive:0x063d6c,emissiveIntensity:.958}),2780,true);
 const metal=inst(new T.BoxGeometry(1,1,1),mat(0xffffff,.47,.71),1536,true);
 const chunk=inst(new T.DodecahedronGeometry(1,0),mat(0xffffff,.51,.22),2140,true);
 const ember=inst(new T.IcosahedronGeometry(1,0),hot(0xffffff,1),4136);
 const star=inst(new T.OctahedronGeometry(1),hot(0xffffff),3340);
 const dust=inst(new T.IcosahedronGeometry(1,0),hot(0xffffff,1,{transparent:true,opacity:.759,depthWrite:false,blending:T.AdditiveBlending}),3640);
 const rain=inst(new T.OctahedronGeometry(1),hot(0xffffff,1,{transparent:true,opacity:.41,depthWrite:false,blending:T.AdditiveBlending}),9806);
 const circle=inst(new T.TorusGeometry(1,.011,5,70),hot(0xffffff,1,{transparent:true,opacity:.413,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),646);
 const ringed=inst(new T.TorusGeometry(1,.022,8,82),hot(0xffffff),124);
 const small=inst(new T.SphereGeometry(1,10,7),mat(0xffffff,.158,.417,{emissive:0x113960,emissiveIntensity:.62}),4284);
 const bead=inst(new T.SphereGeometry(1,24,14),new T.MeshPhysicalMaterial({color:0xffffff,roughness:.058,metalness:.43,clearcoat:1,clearcoatRoughness:.08,ior:1.34}),1176,true);
 const leaf=inst(flowerShape(true),petalMaterial(false),1256,true);
 const petal=inst(flowerShape(false),petalMaterial(true),2028,true);
 const confetti=inst(new T.BoxGeometry(1,1,.127),mat(0xffffff,.32,.46),2012,true);
 const line=filament(root,'glow'),aura=filament(root,'halo'),fluid=filament(root,'water'),vine=filament(root,'silk');
 all.push(line,aura,fluid,vine);
 const q=new T.Quaternion(),dir=v(),pos=v(),next=v();
 let now=0;
 function begin(t){
  now=t;air.reset();for(const a of all)a.reset()
 }
 function finish(){for(const a of all)a.finish()}
 function streak(p,d,length,width,color,obj=ember){
  if(length<.0001||width<.000001)return;
  const n=dir.copy(vec(d)).normalize();q.setFromUnitVectors(UP,n);
  obj.push(p,[width,length*.519,width],q,color)
 }
 function glimmer(p,r,col,tilt=.1){
  const point=vec(p);
  ember.push(point,r*.106,null,pigment(col,4));
  streak(point,[1,tilt,.14],r*2.45,r*.026,pigment(col,5),star);
  streak(point,[-tilt,1,-.11],r*1.57,r*.035,pigment(col,4),star)
 }

 function ripple(p,rad,normal=UP,col=0x9dedff,amount=1,tall=1,obj=circle){
  if(rad<.003||amount<.003)return;
  q.setFromUnitVectors(Z,dir.copy(vec(normal)).normalize());
  obj.push(p,[rad,rad*tall,rad],q,pigment(col,amount))
 }
 // The seed is fixed per road segment. A cut or a focus pull cannot change the cloud of pollen.
 function weather(t,options={}){
  const {rainfall=night?1:0,density=1,petals=0,fireflies=0,wind=1,drift=0}=options;
  const eye=cam.position,z0=eye.z,d=cam.getWorldDirection(v());
  const near=Math.floor((z0-35+15*d.z)/12),far=Math.ceil((z0+35+15*d.z)/12);
  if(rainfall>0){
   const speed=24.6;
   for(let k=near;k<=far;k++){
    const r=rand(13857+1729*k);
    for(let j=0;j<928;j++){
     const depth=k*12+r()*12;
     const u=fract(r()-t*(speed+3.37*r())/15),y=u*15,x=-12+24*r()+.127*y,z=depth+.132*y;
     const p=at(x,y,z),distance=p.distanceTo(eye);
     const visible=smooth(.262,2.55,distance)*smooth(56,16,distance)*rainfall;
     const len=.11+r()*.244,a=.00296+.0048*r(),light=.212+.741*r()**3;
     if(visible>.013){
      const gain=light*visible;
      streak(p,[-.127,-1,-.132],len,a,c(0xaddfff,gain),rain)
     }
     if(y<1.36&&abs(x)<6.21){
      const age=1.-y/1.36;
      const ground=at(x,.018,depth);
      ripple(ground,.017+.163*age,UP,0x9bcdfb,visible*.31*(1.-age));
      if(j%3===0){
       for(let b=0;b<4;b++){
        const a=b*1.571+z,pt=ground.clone().add(v(cos(a)*.064*age,.057*sin(PI*age),sin(a)*.064*age));
        small.push(pt,[.005,.013,.005],[sin(a),0,cos(a)],0x94d9ff)
       }
      }
     }
    }
   }
  }
  for(let k=near;k<=far;k++){
   const r=rand(89186+k*829);
   for(let j=0;j<186;j++){
    let z=k*12+r()*12+sin(t*.64+j)*.79-t*wind*.14;
    const y=fract(r()-t*(.033+.005*r()))*8.6,x=(r()-.5)*22.6+sin(j+t*1.59)*.492;
    const p=at(x,y,z),dist=p.distanceTo(eye);
    const a=.003+r()**4*.019,b=r()*.92+.18;
    const light=smooth(.27,2.14,dist)*smooth(37,15,dist);
    if(j<density*138&&light>.001&&a>.002){
     dust.push(p,a*(.7+.36*clamp(dist/20)),[j,t*.41,0],c(fireflies&&j%2?0xff9b31:night?0x82c3ea:0xffdb8e,(.47+.36*cos(1.03*t+j))*light*b*(night?.43:.99)*(fireflies&&j%2?4.7:1)));
     if(j%44===7&&fireflies)glimmer(p,.124*light,0xffbc28,j*.009)
    }
   }
   for(let j=0;j<116;j++){
    const z=k*12+r()*12,cross=(r()-.5)*23.2,speed=.61+.7*r();
    const y=fract(r()-t*.137*speed)*12.43;
    const p=at(cross+sin(t*1.46*wind+j)*1.233,y,z+.493*cos(t*wind+j));
    const size=(.032+r()**2*.124)*(.87+.16*wind);
    const a=r()*TAU,b=r()*TAU,shade=r();
    const use=petals?j<petals*99:j<10*density;
    if(!use||p.distanceTo(eye)<.38)continue;
    const obj=petals?petal:leaf;
    obj.push(p,size,[a+t*2.31*speed,b-t*1.561,a+sin(j+t)],petals?hues[Math.floor(shade*hues.length)]:[0xa8c42f,0xd39911,0xf4c435,0x95c03c][j%4])
   }
  }
 }
 function burst(at,t,options={}){
  const {n=144,seed=19,speed=9,life=.67,gravity=14,axis=UP,spread=1,lift=0,drag=1.23,rate=1,material='ember',col=0xff8329,gain=6,size=1,trail=.071,ground=0}=options;
  if(t<0||t>life*1.36)return;
  const r=rand(seed),source=vec(at);
  for(let j=0;j<n;j++){
   const a=TAU*r(),b=2*r()-1,rr=Math.sqrt(1-b*b);
   const vel=v(rr*sin(a),b,rr*cos(a)).multiplyScalar(spread).addScaledVector(vec(axis),1-spread);
   vel.normalize().multiplyScalar(speed*(.327+.84*r()));vel.y+=lift;
   const g=gravity*(.79+r()*.43);
   const lifetime=life*(.42+.86*r()),delay=.063*life*r(),s=t-delay;
   const fraction=s/lifetime,o=clamp(1-fraction),power=.4+.82*r();
   const radius=size*(.005+.012*r()),u=j*1.1+r(),l=.67*r()+.56;
   if(fraction<0||fraction>=1)continue;
   const point=source.clone().addScaledVector(vel,drag?(1-exp(-drag*s))/drag:s);point.y-=g*s*s*.5;
   const vector=vel.clone().multiplyScalar(exp(-drag*s));vector.y-=g*s;
   if(point.y<ground+.01){
    point.y=ground+.01+(ground+.01-point.y)*.184;vector.y=abs(vector.y)*.192
   }
   const color=Array.isArray(col)?col[j%col.length]:col;
   const shade=pigment(color,gain*power*smooth(.006,.365,o)),angle=[t*19.1+l,u+t*9.36,u-t*16.7*l];
   const radiusNow=radius*(.21+.79*Math.sqrt(o));
   if(material==='ember'||material==='spark'){
    const len=trail*vector.length()*l*o;
    streak(point,vector,Math.max(radiusNow*1.7,len),radiusNow,shade,material==='spark'?star:ember);
    if(!(j%6))ember.push(point,radiusNow*1.31,null,shade)
   }else if(material==='water'){
    const f=1+vector.length()*.075*o;
    streak(point,vector,radiusNow*(1+f),radiusNow,shade,j%15?small:bead);
    if(j%17===0)streak(point,vector,radiusNow*(1+f)*.747,radiusNow*.624,pigment(0xc9ffff,2.54*o),ember)
   }else if(material==='ice'){
    ice.push(point,[radiusNow*1.79,radiusNow*(2+l*3),radiusNow*1.27],angle,shade)
   }else if(material==='petal'||material==='leaf'){
    const rot=[s*7.2+u,u-t*4.63,l*5+s*3.9];
    (material==='leaf'?leaf:petal).push(point,[radiusNow*5.7,radiusNow*5.72*l,radiusNow*6.648],rot,shade)
   }else if(material==='confetti'){
    confetti.push(point,[radiusNow*2.82,radiusNow*5*l,radiusNow*3.4],angle,shade)
   }else if(material==='metal'){
    (j%2?metal:chunk).push(point,[radiusNow*2.69,radiusNow*4.7*l,radiusNow*2.56],angle,shade)
   }else{
    chunk.push(point,radiusNow*2.61,angle,shade)
   }
  }
 }
 return {air,cloud,begin,finish,weather,burst,streak,glimmer,ripple,chunk,ember,leaf,petal,ice,dust,metal,bead,small,ringed,circle,shard,confetti,star,line:line.tube,aura:aura.tube,vine:vine.tube,fluid:fluid.tube,root}
}
