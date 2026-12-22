import {T,v,V,c,mix,rad,group,mat,mesh,PI,TAU,sin,cos,abs,exp,clamp,lin,smooth,smooth5,bell,pulse,rand,hash,block,flat,peel,orb,ring,wire,hot,bake,cylinder,bucket} from './kit.js';
import outlines from './title-letters.js';
import {glint} from './weather.js';
function paths(ch,weight=0){
 const raw=outlines[ch][weight],areas=[];
 const includes=(pts,p)=>{let cross=0;
  for(let i=0,n=pts.length;i<n;i++){
   const a=pts[i],b=pts[(i+1)%n];
   if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)cross++;
  }return (cross&1)===1};
 for(const loop of raw){
  const pts=[];
  for(const [x,y] of loop){
   const q=new T.Vector2(x*.0001,y*.0001);if(!pts.length||q.distanceTo(pts.at(-1))>.00036)pts.push(q)
  }
  if(pts[0].distanceTo(pts.at(-1))<.00044)pts.pop();
  if(pts.length<3)continue;
  const area=T.ShapeUtils.area(pts);
  if(abs(area)>.000016)areas.push({pts,area})
 }
 const shapes=areas.filter(p=>p.area>0).sort((a,b)=>a.area-b.area);
 for(const s of shapes)s.shape=new T.Shape(s.pts);
 for(const contour of areas.filter(p=>p.area<0)){
  const s=shapes.find(s=>s.area>-contour.area&&includes(s.pts,contour.pts[0]));
  if(s)s.shape.holes.push(new T.Path(contour.pts))
 }
 if(!shapes.length)throw Error('Empty glyph '+ch);
 return shapes.map(s=>s.shape)
}
function enamel(a,b,gain,id){
 const m=mat(0xffffff,.275,.224);
 m.customProgramCacheKey=()=>id;
 m.onBeforeCompile=s=>{
  const tint=hex=>new T.Color(hex).toArray().map(x=>x.toFixed(5)).join(',');
  s.vertexShader='varying vec3 capLocation;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n capLocation=position;');
  s.fragmentShader='varying vec3 capLocation;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 bodyColor=mix(vec3(${tint(a)}),vec3(${tint(b)}),smoothstep(-.481,.353,capLocation.y));
   bodyColor+=vec3(.21,.18,.1)*smoothstep(.062,.065,capLocation.y-.159*capLocation.x);
   diffuseColor.rgb*=bodyColor;
  `).replace('#include <opaque_fragment>',`
   outgoingLight+=bodyColor*${gain.toFixed(5)};
   outgoingLight+=vec3(.37,.241,.17)*pow(1.-abs(dot(normal,normalize(vViewPosition))),1.8);
   #include <opaque_fragment>
  `)
 };
 return m
}
function extrusion(to,g,m,z,depth,r=0){
 const shape=new T.ExtrudeGeometry(g,{depth,curveSegments:9,bevelEnabled:r>0,bevelThickness:r,bevelSize:r,bevelSegments:3});
 const o=mesh(to,shape,m,0,0,z);return o
}
function placard(w,h,s=.1){
 const p=new T.Shape();p.moveTo(-w*.5,-h*.39);p.lineTo(0,-h*.565);p.lineTo(w*.5,-h*.39);
 p.lineTo(w*.486,-h*.06);p.lineTo(w*.517,h*.417);p.lineTo(0,h*.596);p.lineTo(-w*.517,h*.417);p.lineTo(-w*.486,-h*.06);p.closePath();return p
}
export function roadside(set){
 const g=group(set.scene),root=group(g),sign=group(root,0,5.984,0);
 const s0=2.412;
 const shade=mat(0x112b29,.49,.31),deep=mat(0x014f4a,.45,.42),mint=mat(0x39a47e,.4,.28),yellow=mat(0xffb832,.24,.52),sugar=mat(0xfff1b2,.297,.42),red=mat(0xdd3123,.34,.28),coral=mat(0xff6224,.35,.19),brown=mat(0x6d2712,.5,.24),green=mat(0x8cc739,.393,.21);
 const heroFace=enamel(0xffad0a,0xfff599,.456,'marquee:gilt'),face0=enamel(0xfad442,0xfff8db,.472,'marquee:cream'),face1=enamel(0xffedba,0xfffefe,.547,'marquee:frost');
 const beams=group(root),stripes=group(sign);
 g.position.copy(set.at(0,0,s0));g.rotation.y=set.angle(s0);
 function cap(pos,r,col=yellow){
  const q=orb(beams,col,r,...pos,16);q.scale.z=.63;return q
 }
 for(let s of [-1,1]){
  const x=s*6.674,y=3.25;
  cylinder(beams,deep,[x,0,-.533],[x,6.327,-.537],.196,.167,21);
  cylinder(beams,mint,[x,.253,-.533],[x,2.992,-.536],.284,.207,21);
  cylinder(beams,shade,[x,.132,-.533],[x,1.1,-.534],.34,.317,21);
  for(let h of [1.11,1.437,2.866,3.21,5.437,6.274])ring(beams,yellow,h<3?.273:.183,.041,[x,h,-.534],[0,1,0],28);
  cap([x,6.534,-.476],.278);
  cylinder(beams,deep,[x,3.4,-.545],[x*.687,5.681,-.545],.125,.126);
  cylinder(beams,mint,[x,4.45,-.49],[s*5.61,5.67,-.49],.114,.098);
  block(beams,deep,[1.56,.729,.34],[s*5.945,5.783,-.467],.084);
  cap([s*6.477,5.759,-.181],.112,sugar);
  for(let i=0;i<3;i++){
   const leaf=orb(beams,i===1?green:mint,.512,s*(5.83+.431*i),6.572+.248*(1-i),-.349,24);
   leaf.scale.set(.543,1.434,.43);leaf.rotation.z=-s*(.399+i*.389);
   const a=leaf.rotation.z;
   cylinder(beams,deep,[leaf.position.x,leaf.position.y-.19,-.119],[leaf.position.x-.488*sin(a),leaf.position.y+.481*cos(a),-.168],.019,.006)
  }
  for(let j=0;j<3;j++){
   const pt=[s*(5.65+j*.28),5.383-j*.224,-.13];cap(pt,.237,red)
  }
 }
 bake(beams);
 extrusion(stripes,placard(11.14,3.46),shade,-.498,.314,.188);
 extrusion(stripes,placard(10.94,3.327),mint,-.194,.161,.176);
 extrusion(stripes,placard(10.871,3.28),yellow,-.06,.135,.092);
 extrusion(stripes,placard(10.71,3.166),deep,.056,.141,.095);
 stripes.scale.y=1.354;
 const marquee=group(sign,0,-2.117,.376);
 const band=group(marquee);
 extrusion(band,placard(6.827,1.344),brown,-.076,.204,.107);
 extrusion(band,placard(6.764,1.269),yellow,.109,.092,.078);
 extrusion(band,placard(6.557,1.186),red,.179,.146,.049);
 for(const s of [-1,1]){
  const pennant=new T.Shape();
  pennant.moveTo(s*2.89,-.419);pennant.lineTo(s*4.495,-.686);pennant.lineTo(s*4.241,-.17);pennant.lineTo(s*4.616,.382);pennant.lineTo(s*2.87,.267);pennant.closePath();
  extrusion(band,pennant,brown,-.233,.157,.056);
  extrusion(band,pennant,red,-.094,.128,.033);
  const rivet=orb(band,sugar,.113,s*2.958,-.009,.398);rivet.scale.z=.42;
  for(let j=0;j<3;j++){
   const led=orb(stripes,hot(0xffd759,3.91),.059,s*5.306,-.49+.491*j,.266,12);
   led.castShadow=false
  }
 }
 const glyphs=[];
 function row(to,words,centerY,width,size,tint,offset){
  let length=0;
  const parts=[];
  for(const ch of words){
   if(ch===' '){length+=.334;continue}
   const xx=outlines[ch][0].flat().map(([x])=>x*.0001);
   const advance=Math.max(...xx)-Math.min(...xx);
   parts.push({ch,x:length+.5*advance});length+=advance+.088
  }
  length-=.088;
  for(const [i,obj] of parts.entries()){
   const pos=(obj.x/length-.5)*2;
   const x=pos*width*.5,y=centerY+(to===sign?.176:.044)*(1.-pos*pos);
   const rz=rad(-pos*(to===sign?4.38:2.2)+.86*sin(i*2.89));
   const o=group(to,x,y,.28),ch=obj.ch;
   if(to===sign)extrusion(o,paths(ch,56),shade,-.074,.135,.0073);
   extrusion(o,paths(ch,19),brown,.029,.114,.008);
   extrusion(o,paths(ch),tint,.117,.094,.0093);
   glyphs.push({o,x,y,rz,s:size,stretch:width/length,band:to!==sign,delay:offset+i*.034})
  }
 }
 row(sign,'TAILGATE',1.04,9.44,1.631,face0,.025);
 row(sign,'GARDEN',-.608,9.079,1.978,heroFace,.157);
 row(marquee,'THE LAST DROP',-.04,5.345,.854,face1,.313);
 // Seed medallion and two leaves bolted to the top rim.
 const finial=group(sign,-.061,2.81,-.05);
 const berry=orb(finial,coral,.301,0,.112,.289);berry.scale.set(.96,1.18,.76);
 for(let s of [-1,1]){
  const le=orb(finial,s<0?green:mint,.467,.468*s,.324,.008);le.scale.set(.527,1.341,.437);le.rotation.z=-s*1.083;
  wire(finial,green,[[.034*s,.129,.226],[.433*s,.297,.224],[.789*s,.441,.092]],.033,14,7)
 }
 const shine=orb(finial,sugar,.066,-.076,.239,.508);
 g.visible=false;
 function play(t,fx){
  g.visible=true;
  for(let i=0;i<glyphs.length;i++){
   const {o,x,y,rz,s,stretch,band,delay}=glyphs[i];
   const u=Math.max(0,t+.26-delay);
   const kick=Math.cos(u*16)*exp(-u*7.64),settle=smooth(.04,.33,u);
   o.rotation.set(-.345*kick,.317*kick,rz+.047*kick);
   o.position.set(x,y+.216*kick,.328+.068*band+kick*.39);
   o.scale.set(stretch,s,s).multiplyScalar(.79+.21*settle-.064*kick)
  }
  const reach=clamp((t-.773)/1.617);
  const p=sign.localToWorld(v(-4.923+9.85*reach,-.12+.33*cos(PI*reach*6),.971));
  fx.lamp(p,0xffe597,2.44*bell(t-1.49,.92),4.29,5);
  const flare=bell(t-2.281,.13);
  if(flare>.003)fx.e.glimmer(sign.localToWorld(v(4.447,.991,.806)),.684*flare,0xfff9be,.082);
 }
 return {g,s0,sign,beams,play}
}
