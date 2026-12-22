import {T,PI,TAU,rad,sin,cos,abs,exp,v,V,c,clamp,mix,smooth,lin,rand,hash,fract,bell,pulse,group,mat,hot,mesh,orb,ring,wire,cylinder,block,bucket,flat,peel,bake} from './kit.js';
import {surfaces} from '../lighting.js';
import {basis,arc3} from './action.js';
import {rise} from './emissions.js';
const Y=v(0,1,0),Z=v(0,0,1),X=v(1,0,0),ice=[0x78faff,0x6eabff,0xb9ffff,0x3fa9df],juice=[0xff1a49,0x9c062f,0xff4827],gold=[0xff6b19,0xffdb64,0xffad34,0xffea79],green=[0xb9e83b,0x83dc27,0x4dbb3d,0xd2f33f];
const make=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const into=(origin,n,d)=>V(origin).addScaledVector(n,d);
export function stunts(set,f){
 const {scene,area,at,cam}=set,night=area==='storm';
 const {e,lamp}=f;
 const {line,aura,vine,fluid,streak,glimmer,cloud,ripple,burst,petal,leaf,shard,metal,ember,dust,bead,small,star}=e;
 let now=0;
 function stormStrike(origin,finish,strength=1,seed=17,mode='fork'){
  if(strength<.008)return;
  const random=rand(seed);
  function draw(src,dst,size,level){
   const length=src.distanceTo(dst),n=Math.max(6,Math.ceil(length*1.49));
   const branch=make(n,(u,i)=>{
    const pt=V(src).lerp(dst,u),radius=Math.max(.2,length*.048)*sin(PI*u);
    return pt.add(v((random()-.5)*1.556*radius,(random()-.5)*radius*.76,(random()-.5)*radius))
   });
   line(branch,u=>size*strength*(1.-u*.79),u=>c(0xcceeff,21.38-4*u),5);
   aura(branch,u=>size*strength*(7.-u*6.23),u=>c(0x548aff,2.31),5);
   if(level===0)return;
   for(let j=0;j<3;j++){
    const pt=branch[Math.floor((j*.2+.14+random()*.146)*n)];
    const end=V(pt).add(v((j%2?1:-1)*(.14+random()*.266)*length,-.26*length*random(),(random()-.5)*length*.41));
    draw(pt,end,size*.52,level-1)
   }
  }
  draw(origin,finish,mode==='fork'?.099:.027,mode==='fork'?2:1)
 }
 function nozzle(boss,i,point,progress=1,power=1,tail=0,options={}){
  const p=boss.muzzle(i,.017);
  const dir=boss.muzzle(i,2).sub(p).normalize();const target=V(point),dist=p.distanceTo(target);
  const width=options.width||.383,seed=options.seed??i;
  const a=into(p,dir,dist*.294),b=V(p).lerp(target,.629);b.y+=options.arch??1.045;
  const rail=arc3(p,a,b,target);
  return torrent(rail,progress,power,tail,{...options,width,seed})
 }
 function torrent(rail,progress=1,power=1,tail=0,options={}){
  const t=now,active=clamp(progress),color=options.color||0x1687e7;
  const alive=smooth(.0,.077,active)*smooth(1.,.893,tail)*power;
  if(alive<.002||active<tail)return;
  const width=options.width||.336,scale=width*alive,seed=options.seed||3;
  const p=rail(tail),tip=rail(active);
  const tangent=rail(tail+.005).sub(p).normalize(),endDir=rail(active+.002).sub(tip).normalize();
  const {wave,dir}=basis(rail(1).sub(rail(0)));
  const pulse=now*17.67+seed;
  const r=rand(6623+seed);
  const knots=make(62,(u,j)=>{
   const f=mix(tail,active,u),center=rail(f);
   const rad=.04*scale*sin(f*19-pulse*.47);
   return wave(center,f*31-pulse,rad)
  });
  const taper=u=>(tail>.004?smooth(0,.096,u):.82+.17*u)*(.71+.22*sin(18*u-pulse*.66)+.14*sin(37*u-pulse*1.72)+.056*cos(79*u-pulse*3));
  fluid(knots,u=>scale*(.87+u*.31)*taper(u),u=>c(color,.79+.38*sin(pulse-u*43)),10);
  for(let k=0;k<14;k++){
   const a=k*2.4+r()*.26;
   const rot=8+r()*11,nu=.29+r()*.29,wm=.51+.71*r(),noise=.08+.166*r();
   const section=knots.map((p,i)=>{
    const u=i/61,w=mix(tail,active,u),q=a+rot*w-pulse*nu;
    return wave(V(p),q,scale*wm*(.812+u*.28+.142*sin(w*44.-pulse*.77)+noise*cos(w*17.+pulse*.51)))
   });
   if(k%3===0){
    line(section,u=>scale*(.042+.032*sin(16*u-pulse*.87))*smooth(0,.031,u),u=>c(ice[(k+1)%4],2.12+.87*cos(pulse-u*59)),5);
    aura(section,u=>scale*.161,u=>c(0x42f7ff,.361+.086*cos(pulse-u*37)),5)
   }else fluid(section,u=>scale*(.13+.088*sin(20*u-pulse*.91)+.033*cos(93*u-pulse))*smooth(0,.14,u),u=>c(ice[k%4],.723+.27*cos(45*u-pulse)),6)
  }
  for(let j=0;j<398;j++){
   const x=fract(r()+(.552+.619*r())*now),q=r()*TAU,rr=r()**1.47;
   const u=mix(tail,active,x),w=scale*(.78+rr*(.5+1.67*u));
   const p=wave(rail(u),q+now*1.543,w);p.y-=.447*rr*u*u;
   const axis=rail(u+.012).sub(rail(u)).normalize(),sz=(.013+.095*r()**2)*scale*2.264;
   const key=j%4;
   streak(p,axis,sz*(2.84+3.32*r()),sz,c(ice[key],.73+1.462*r()),j%7?small:ember)
  }
  for(let i=0;i<9;i++){
   const u=fract(.591*now+i*.118);
   const a=wave(rail(mix(tail,active,u)),i*2.422+now,scale*(.442+.523*u));
   const size=scale*(1.67+u);
   cloud(a,[size,size,size*2.142],'spray',.798*(1.-u*.42),now*2+i,seed+i*.785,{noise:1.18,lux:1.495,color:0x338cff,temp:.483,heat:4.66})
  }
  if(tail<.012){
   lamp(p,0x23cfff,17.21*alive,4.36,6);
   glimmer(p,scale*1.5,0x7dffff,.201)
  }
  const hit=smooth(.82,1.,progress)*alive;
  lamp(tip,0x85eaff,18.5*alive+43*hit,4.76,4);
  if(hit>.01){
   const size=hit*width/.311;
   cloud(tip,[1.37*size,1.43*size,1.32*size],'snow',2.89,now*2.46,seed,{noise:.981,temp:.411,heat:6.9,color:0x22afff});
   glimmer(tip,.839*size,0x5fe3ff,-.17);
   for(let k=0;k<3;k++){
    const age=fract(t*2.32+k/3);
    burst(tip,age*.681,{n:81,material:'water',axis:mul(endDir,-1),spread:.772,speed:11.8*size,life:.567,col:ice,size:2.4*size,lift:2.311,gravity:19,gain:1.63,seed:78+k*5+seed});
    if(k===2)burst(tip,age*.591,{n:68,material:'ice',axis:mul(endDir,-1),spread:.77,speed:12.53*size,life:.65,col:ice,size:.984*size,lift:2.1,gain:1.46,gravity:12,seed});
    ripple(tip,age*size*1.376,endDir,0x51e8ff,1.63*hit*(1-age),.86);
   }
  }
  return {p,tip,dir,endDir,rail}
 }
 function mul(q,s){return V(q).multiplyScalar(s)}
 function iceWall(truck,value,block=0,time=now){
  const base=truck.point(0,1.23,-2.84),orientation=truck.ride.getWorldQuaternion(new T.Quaternion());
  const local=(x,y,z)=>v(x,y,z).applyQuaternion(orientation).add(base);
  const center=local(0,1.14,-.136);
  if(value<.002)return local;
  const S=value,seed=rand(794);
  const front=truck.pot(2,0,.46,.045);
  for(let k=-8;k<=8;k++){
   const absK=abs(k),x=k/8,rad=mix(1.72,2.43,1-abs(x)*.54);
   const height=1.451+1.78*Math.sqrt(1-.764*x*x)+.4*seed();
   const stagger=smooth(.0,.64,value-.21*(k%2?1:0)-.137*abs(x));
   const end=local(x*2.86,(height+.49*sin(k*1.87))*stagger,-.49+x*x*.3-.17*value);
   const a=local(x*.839,-.26,.15);
   const tip=V(a).lerp(end,S);
   if(stagger<.01)continue;
   const dir=V(tip).sub(a),len=dir.length(),radius=(.26+seed()*.327)*stagger;
   const rotation=new T.Quaternion().setFromUnitVectors(Y,dir.normalize()).multiply(new T.Quaternion().setFromAxisAngle(Y,k*2.19));
   const mid=V(a).lerp(tip,.5);mid.z+=(k%2===0?1:-1)*.124;
   shard.push(mid,[radius,len*.553,radius*.64],rotation,c(ice[abs(k)%4],.91+.416*sin(k*.81)));
   if(!(k%3))glimmer(tip,(.155+.12*sin(k+time*9.44))*value,0xafffff,.025);
   const streak=make(11,(u,i)=>V(a).lerp(tip,u).add(v(.062*sin(i*2.94)*sin(u*PI),0,-radius*.571*sin(PI*u))));
   line(streak,u=>.0172*(1.-u*.719)*stagger,u=>c(0x65eaff,1.68+block*2.71),5)
  }
  const beam=make(21,u=>rise(front,center,u,.82,.22));line(beam,u=>.013*S*sin(PI*u),u=>c(0x7bcfff,2.13+u*3),5);
  aura(beam,u=>.091*S*sin(u*PI),u=>c(0x85eaff,1.54),5);
  for(let j=0;j<9;j++){
   const a=j/8*PI;
   const arc=make(16,u=>local(cos(a)*2.241*u*S,.367+sin(a)*2.87*u*S,-.31-.473*sin(u*1.62)));
   if(j%2===1)aura(arc,u=>.19*S*powu(u),u=>c(0x70d3ff,.846*u),6)
  }
  cloud(center,[1.93*S,1.284*S,.61*S],'snow',1.043*value,now,43,{noise:.8});
  lamp(local(-1.19,1.2,-.83),0x3d7eff,15.791*S,4.41,3);
  lamp(front,0x1370ff,3.176*S,2.274,4);
  for(let j=0;j<148;j++){
   const u=fract(seed()+.41*now),a=seed()*TAU,b=seed(),x=cos(a)*u*3.13;
   const point=local(x,.032+u*(1.633+sin(a)*2.344),b*1.637-.826);
   const sz=.007+.027*seed();streak(point,[x*.476,1.64,b-.5],sz*4.7*S,sz*S,c(ice[j%4],1.+block),j%4===0?ember:e.ice)
  }
  ripple(base,2.46*value,Y,0x46cfff,value*2.62,1);
  return local
 }
 const powu=u=>Math.sin(PI*u);
 function vineBud(center,axis,s,scale=1,seed=6,red=false){
  if(s<.001)return;
  const {dir,a,b,wave,q}=basis(axis),r=rand(seed);
  for(let k=0;k<4;k++){
   const rad=scale*(.32+.39*r()),phase=k*1.61,angle=5.1+4.84*r();
   const len=scale*(.9+.672*r()),delay=k*.023,S=smooth(0,.832,s-delay);
   const path=make(31,u=>wave(into(center,dir,len*u*S),phase+angle*u*S,rad*sin(PI*u*S)*S));
   vine(path,u=>scale*S*(.052-.041*u),u=>c(green[k%4],.861+u*.84),7);
   for(let j=0;j<5;j++){
    const t=(j+1)/5,idx=Math.round(t*30);
    const size=scale*S*(.111+.161*r());
    const rot=[t*5+phase,uTime(now)+angle*t,t*6.13+angle];
    const last=j===4;
    (last?petal:leaf).push(path[idx],size,rot,last?(red?0xff233d:0xffcf3e):green[(k+j)%4])
   }
  }
 }
 const uTime=t=>.291*sin(t*2.47);
 function syrup(p,size,twist=now,seed=7){
  const r=rand(seed);
  bead.push(p,[size,size*1.28,size],[twist*.982,twist*2,twist*.29],0xdc1444);
  for(let i=0;i<12;i++){
   const a=i*2.4;
   const q=v(sin(a),.73+r()*.12,cos(a)).normalize().multiplyScalar(size*1.07);
   q.applyEuler(new T.Euler(twist*.982,twist*2,twist*.29));
   leaf.push(q.add(p),[.26*size,.58*size,.41*size],[1.21,a+twist*2,.77+twist],green[i%4])
  }
  for(let i=0;i<30;i++){
   const a=r()*TAU,y=r()*2-1,l=Math.sqrt(1-y*y),rr=1+r()**5*.693;
   const q=v(sin(a)*l,y*1.23,cos(a)*l).multiplyScalar(size*rr);
   const rot=new T.Euler(twist*.982,twist*2,twist*.29);
   q.applyEuler(rot);const pos=q.clone().add(p);
   if(i<18)small.push(pos,size*.049,[a,0,1],0xffcf5d);else bead.push(pos,size*.15*r(),[0,a,0],juice[i%3])
  }
 }
 function flame(p,axis,size,seed=0){
  const r=rand(893+seed),{dir,wave}=basis(axis);
  if(size<.002)return;
  const flick=.86+.104*sin(now*49+seed)+.081*cos(now*31.6+seed);
  for(let j=0;j<6;j++){
   const q=j*TAU/6,n=size*flick*(1.81+r()*1.14);
   const pts=make(13,u=>wave(into(p,dir,u*n),q+now*4.5+u*4,(.096+u*.109)*size));
   line(pts,u=>size*(1.-u)*.107,u=>c(gold[j%4],6.27*(1-u)),5);
   aura(pts,u=>size*.383*(1-u),u=>c(0xff7a1b,1.42*(1.-u)),6)
  }
  for(let j=0;j<6;j++){
   const u=fract(now*1.682+j/6);
   const loc=into(p,dir,(.35+3.6*u)*size);loc.y+=u*u*1.124;
   const scale=size*(.241+.73*u);
   cloud(loc,[scale,scale,scale*1.49],'ash',(1-u)*2.04,now*1.82,28+j*.82,{noise:1.07,temp:1.23*smooth(.88,.21,u),color:0xff6706,heat:19})
  }
  lamp(p,0xff7f22,26.62*size,4.65,3)
 }
 function soundwave(p,dir,t,size=1){
  if(t<0||t>1.3)return;
  const {wave}=basis(dir);
  for(let i=0;i<4;i++){
   const u=lin(.086*i,.861+.086*i,t);
   if(u<=.001||u>=1)continue;
   const center=into(p,dir,11.46*u*size),rad=size*(.282+2.61*u);
   const pts=make(79,x=>wave(V(center),x*TAU,rad*(1.+.098*sin(x*TAU*15+u*23.)*sin(u*PI))));
   line(pts,x=>.032*size*(1-u),x=>c(i%2?0xffdb68:0xff632e,6.71*(1-u)),6);
   aura(pts,x=>.146*size*(.93-.579*u),x=>c(0xfb4025,1.871*(1-u)),6);
   ripple(center,rad*.914,dir,0xffdd68,4.6*(1-u));
   for(let j=0;j<26;j++){
    const a=j*TAU/26,pt=wave(V(center),a,rad*(.54+.69*hash(i*26+j)));
    e.confetti.push(pt,[.024,.086,.124],[j+u*4,a,u*5.13],gold[j%4])
   }
  }
 }
 function whitewater(p,side,t,weight=1){
  const r=rand(129+(side+1)*7);
  const intensity=smooth(0,.18,t)*smooth(1.85,.61,t)*weight;
  if(intensity<.001)return;
  const foot=V(p),far=foot.clone().add(v(side*3.991,.279,-5.629));
  const wave=arc3(foot,foot.clone().add(v(side,1.47,0)),far.clone().add(v(0,3.63,1.4)),far);
  for(let k=0;k<15;k++){
   const phase=k*2.472;
   const path=make(27,u=>{
    const q=wave(u);
    q.x+=side*(k-7)*.127*u;
    q.y=.126+q.y*intensity*(.71+.581*cos(phase))+.079*sin(phase+u*18+t*9);
    return q
   });
   fluid(path,u=>(.091+.057*sin(u*34+phase))*sin(u*PI)*intensity,u=>c(k%2?0x78cfff:0xbbe4ff),6)
  }
  for(let j=0;j<15;j++){
   const u=fract(j/15+t*.47);
   const q=wave(u);q.y*=intensity;
   const sc=intensity*1.017*(1-u*.352);
   cloud(q,[sc*1.3,sc*1.07,sc*1.461],'foam',.97+sin(u*PI),t*.841,u*11,{noise:1.227,lux:.82})
  }
  for(let j=0;j<570;j++){
   const u=fract(r()+(.536+.251*r())*t),q=wave(u);
   q.x+=side*(.15+r()*1.975)*u;
   q.y=q.y*intensity*(.31+r()*1.318)+.271*r();
   q.z+=(r()-.5)*3.36;
   const sz=(.014+r()*.049)*intensity;
   streak(q,[side,1.21-u*2.6,-1.6],sz*3.29,sz,c(j%2?0xace6ff:0xd2ffff,1.24),j%4?small:ember)
  }
 }
 function begin(t){now=t;f.begin(t)}
 return {begin,stormStrike,nozzle,torrent,iceWall,vineBud,syrup,flame,soundwave,whitewater}
}
