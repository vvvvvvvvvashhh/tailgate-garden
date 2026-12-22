import {T,PI,TAU,rad,sin,cos,abs,exp,v,V,c,clamp,mix,smooth,lin,rand,hash,fract,bell,pulse,group,mat,hot,mesh,orb,ring,wire,cylinder,block,bucket,flat,peel,bake} from './kit.js';
import {effects,rise,launch,fireGold,iceBlue} from './emissions.js';
const Y=v(0,1,0),Z=v(0,0,1),X=v(1,0,0),warm=[0xffbe29,0xff741c,0xffc977,0xff9636],cold=[0x338fff,0xb2eeff,0x8aeaff,0x4ae5ff],floral=[0xff3347,0xfe8036,0xff637b,0xd81739,0xffce42,0xfe7588];
const lily=[0xa0d73b,0x437e2c,0xc0e839,0x76ae27],rust=[0xb2703b,0x797067,0xa29e86,0x3f465d,0xb85616];
const along=(n,fn)=>Array.from({length:n},(_,j)=>fn(j/(n-1),j));
const mul=(p,f)=>V(p).multiplyScalar(f);
export function basis(axis){
 const dir=V(axis).normalize(),a=v().crossVectors(dir,abs(dir.y)>.94?X:Y).normalize(),b=v().crossVectors(a,dir);
 const wave=(p,phase,r)=>p.addScaledVector(a,r*cos(phase)).addScaledVector(b,r*sin(phase));
 const q=new T.Quaternion().setFromUnitVectors(Y,dir);
 return {dir,a,b,q,wave}
}
export function arc3(p,s,u,q){
 return t=>{
  const b=1-t;
  return V(p).multiplyScalar(b**3).addScaledVector(s,3*t*b*b).addScaledVector(u,3*t*t*b).addScaledVector(q,t**3)
 }
}
export function action(set,cfg){
 const e=effects(set,cfg),{lighting,at,area,cam}=set;
 const {air,cloud,line,aura,fluid,vine,glimmer,burst,streak,ripple,bead,chunk,metal,shard,small,ember,dust,star,petal,leaf}=e;
 const night=area==='storm',eve=area==='dusk',coast=area==='coast',lamps=[];
 let now=0;
 function begin(t){now=t;lamps.length=0;e.begin(t)}
 function lamp(pos,color,energy,range,rank=2,falloff=1.76){
  if(energy>.002)lamps.push({pos:V(pos),color,energy,range,rank,falloff})
 }
 function finish(weather={}){
  lamps.sort((a,b)=>b.rank-a.rank);
  for(let i=0;i<Math.min(5,lamps.length);i++){
   const a=lamps[i];lighting.lamp(i,a.pos,a.color,a.energy,a.range,a.falloff)
  }
  e.weather(now,weather);e.finish();return air
 }
 // Geometric road spray at each tire contact. The birth point moves back by distance travelled since each drop was shed.
 function wheels(car,speed=9,force=1,options={}){
  const wet=options.wet??(night||coast),h=car.h,bully=car.id!=='teal',mop=car.id==='bossdeluxe';
  const f=force*smooth(0,.45,speed)*smooth(h*.3,.015,car.root.position.y);
  if(f<.002)return;
  const base=car.root.rotation.y,back=v(-sin(base),0,-cos(base)),span=v(cos(base),0,-sin(base));
  const rt=car.root.position;
  for(let i=0;i<car.wheels.length;i++){
   const a=car.wheels[i];const p=car.wheel(i);p.y=.03;
   const size=Math.min(1.6,a.r*h),side=Math.sign(p.x-rt.x);
   const phase=i*.641+3.23;
   const sign=side||1;
   for(let j=0;j<3;j++){
    const q=fract(now*2.31+phase+j/3);
    const point=V(p).addScaledVector(back,.126+q*speed*.48).addScaledVector(span,sign*(.134+q*.39));
    point.y+=size*(.21+q*.574);
    const energy=f*(1.-q)*smooth(.0,.081,q)*(wet?.947:.64)*(.65+.3*cos(now*15+i*3+5*q));
    const scale=(.343+.662*q)*size*1.46;
    cloud(point,[scale,scale*(wet?.87:.59),scale*1.67],wet?(night?'spray':'foam'):(eve?'amber':'dust'),energy,q*.91,i+19*j,{pitch:.243,yaw:base,amount:.91,detail:1.62,noise:1.04})
   }
   const r=rand(7122+217*i),count=wet?126:57;
   for(let j=0;j<count;j++){
    const q=fract(r()+now*(2.213+r()*1.876)),y=sin(q*PI),k=.211+r()*1.06;
    const point=V(p).addScaledVector(back,(.09+speed*q*.338)*k).addScaledVector(span,sign*(r()-.225)*(.254*size+.91*q));
    point.y+=y*k*size*f*(wet?.92:.47);
    const w=(wet?.005+r()*.014:.007+r()*.023)*size*(.286+.714*f)*(1.-q*.73);
    const tint=r();
    if(wet){
     const velocity=V(back).multiplyScalar(speed*.4).addScaledVector(Y,f*.92*size*PI*cos(PI*q));
     streak(point,velocity,w*4.4,w,c(tint<.7?0x9beaff:0x4386e3,.64+1.05*tint),j%6?small:ember)
    }else if(j%7===1){
     leaf.push(point,w*4.29,[j+q,j-6*q,tint*7],lily[j%4])
    }else chunk.push(point,[w,w*.66,w*1.59],[j+q*8,j,j+q],j%2?0x71523f:0xa57636)
   }
   if(mop||options.grind){
    for(let j=0;j<44;j++){
     const age=fract(now*(2.+r()*3)+r()),l=.3+r();
     const path=V(back).multiplyScalar((.41+r()*.49)*speed).addScaledVector(span,(r()-.5)*7+side*2.5);
     const pt=V(p).addScaledVector(path,age*.49);pt.y=.073+sin(PI*age)*l*size*.854;
     path.y=l*size*3.61*cos(PI*age);
     streak(pt,path,(.096+.432*r())*(1-age),(.004+.013*l)*f,c(warm[j%4],(7+8*l)*(1-age)),star)
    }
    lamp(p,0xff7114,4.61*f,2.64,1)
   }
  }
 }
 function footprints(pack,speed=7,energy=1){
  if(!energy)return;
  for(const a of pack.artists){
   const i=a.idx;
   if(!a.root.visible||a.air||pack.anchors[i].y>1||i>56)continue;
   const {h,seed}=a;
   const q=fract(now*(1.841+seed*.77)+seed*93),w=sin(PI*q);
   const p=a.root.position.clone();p.y=.094+q*.491;p.z-=q*speed*.391;
   if(i<17||i%4===0){
    const col=night?'mist':coast?'foam':eve?'amber':'dust',size=(.174+.32*q)*h*.722;
    cloud(p,[size,size*.79,size*1.79],col,energy*w*(night?.65:.336)*(i<7?1:.56),q,9.8+seed*3.14,{noise:1.18,detail:1.8,lux:night?.92:1.24})
   }
   if(i>16)continue;
   const r=rand(2131+i);
   for(let j=0;j<(night?17:9);j++){
    const u=fract(a.seed*79+r()+now*3.931),l=sin(PI*u)*(.15+r()*.421);
    const p=V(a.root.position);p.z-=u*speed*.286;p.x+=(r()-.5)*(.53+u*.97);
    p.y=.021+l;
    const s=(.007+r()*.016)*energy;
    if(night||coast)small.push(p,[s,s*1.731,s],[.54+u*2,0,0],0x98e2ff);
    else if(j%6===1)leaf.push(p,s*3.7,[j+u,j-6*u,i+u*5],lily[j%4]);
    else chunk.push(p,[s,s*.671,s*.98],[j,u*7,i],j%2?0x866342:0x864725)
   }
  }
 }
 function contactSpark(p,t,d=1,axis=Y,seed=12,color=0xffa12b){
  if(t<0||t>.953)return;
  const a=pulse(t,0,.549),s=lin(0,.559,t);
  const q=V(p).addScaledVector(axis,.237);
  burst(p,t,{seed,n:96,axis,spread:.725,lift:2.35,speed:d*13,life:.56,gravity:11,size:d*.976,col:[color,0xfff3a4],gain:8.46});
  burst(p,t,{seed:seed+14,n:37,axis,spread:.66,lift:2.64,speed:d*6.74,life:.849,gravity:13,size:d*.773,col:rust,gain:1.2,material:'metal'});
  lamp(q,color,91*d*a,3.22+d*2,6);
  glimmer(q,d*a*1.71,color,.117);
  ripple(q,(.14+1.431*s)*d,axis,color,4.06*(1-s));
  cloud(q,d*(.31+.81*s),'brass',3.11*(1-s),s*1.21,seed,{temp:a,heat:15,color,noise:1.24})
 }
 function detonate(p,t,options={}){
  const {size=1,life=1.587,seed=17,mode='fire',direction=Y,pressure=1}=options;
  const water=mode==='water',crystal=mode==='ice',pyro=mode==='fire',blossom=mode==='flower',juice=mode==='jam';
  if(t<0||t>life*1.61)return;
  const age=t/life,r=rand(seed),strength=exp(-age*2.94),onset=smooth(0,.088,age),wave=1-(1-lin(0,.676,age))**2;
  const gain=pulse(t,0,.48*life)*1.15,shift=V(p).addScaledVector(direction,size*(.092+.663*age));
  const flameColor=water?0x239aff:crystal?0x1bcaff:juice?0xff2157:blossom?0xff7746:0xff540b;
  const tint=water||crystal?0x71fdff:blossom?0xffdb58:0xffad35;
  const explosive=pyro||juice||blossom,tex=pyro?'char':water?'foam':crystal?'snow':blossom?'brass':'plum';
  lamp(shift,tint,(gain*215+strength*87)*size*pressure,7+4*size,11);
  if(age<.28){
   const flash=gain*size;
   ember.push(shift,.487*flash,null,c(tint,14));glimmer(shift,flash*3.75,tint,-.149);
   ripple(p,(1.+4.483*wave)*size,direction,tint,8.47*gain,.789,e.ringed);
   ripple(p,(.85+5.77*wave)*size,direction,tint,4*gain,1.005);
   for(let j=0;j<9;j++){
    const a=j*2.435;
    const v0=v(cos(a),r()-.23,sin(a)).normalize();
    const along=.7+.58*r();
    streak(V(shift).addScaledVector(v0,size*along*wave*4),v0,3.69*size*along*gain,.052*size*gain,c(tint,7.5),star)
   }
  }
  const coreSize=size*(.176+1.33*(1-exp(-age*10)));
  const hot=explosive?Math.max(.0,1.392-smooth(.04,.819,age)*1.51):.291*(1-wave);
  cloud(shift,[coreSize*1.15,coreSize*1.24,coreSize*1.09],tex,(blossom?4.95:crystal?3.93:7.61)*smooth(.002,.076,age)*smooth(blossom?.79:crystal?.651:1.1,crystal?.211:.523,age),age*3.51,seed+.911,{temp:hot,heat:13.84,color:flameColor,detail:1.61,noise:.958,swirl:.74,lux:water?.85:1});
  for(let i=0;i<14;i++){
   const a=i*2.39497;
   const f=.464+.791*r(),dy=r()*1.81-.461;
   const vel=v(cos(a),dy,sin(a)).addScaledVector(direction,.14+r()*.381).normalize();
   const delay=.067*r(),j=age-delay;
   const u=1-exp(-Math.max(0,j)*4);
   const heat=.56+r()*.77,rExtent=.636+.682*r();
   if(j<=.0)continue;
   const weight=smooth(.001,.081,j)*smooth(1.46,.35,j);
   const loc=V(p).addScaledVector(vel,size*(.021+u*f*2.469));
   loc.y+=size*(1.581*j*j+u*.36);
   const radius=size*(.24+.76*u)*rExtent;
   const flame=explosive?Math.max(0,(hot-.053)*heat-.218):.183*(1-u);
   cloud(loc,[radius*(1.43-f*.18),radius*(1.+j*.65),radius],tex,3.746*weight*(blossom?smooth(.779,.277,j):crystal?.476*smooth(.831,.158,j):1.),j*2.38,seed+.566+i*.981,{temp:flame,heat:13.67,color:flameColor,detail:1.63,noise:1.07,swirl:.779,pitch:dy,yaw:a,roll:j+.289,lux:water?.459:blossom?.552:1.02})
  }
  const motion={seed,axis:direction,spread:.9,speed:21.13*size/Math.max(.87,life*.59),life:life*.86,gravity:18.67*size,drag:2.04,lift:4.14*size,size};
  burst(p,t,{...motion,n:268,material:water?'water':'spark',col:water||crystal?cold:warm,gain:water?1.73:9.23,trail:.094});
  burst(p,t,{...motion,seed:seed+2,n:168,speed:motion.speed*.659,life:life*.97,material:water?'water':crystal?'ice':blossom?'petal':juice?'chunk':'metal',col:water||crystal?cold:blossom?floral:juice?[0xf02355,0xc50032,0xf93f28]:rust,gain:1.273,size:size*1.79,gravity:15});
  if(blossom||pyro){
   burst(p,t,{seed:seed+9,n:186,axis:direction,spread:.896,speed:size*16.8,life:life*1.44,material:blossom?'petal':'leaf',lift:3.4,gravity:9.43,col:blossom?floral:lily,gain:1.09,size:size*1.26})
  }
  if(crystal||water)burst(p,t,{seed:31,n:240,speed:materialSpeed(size),axis:direction,spread:.71,gravity:18,lift:4.627,life:life*.69,material:crystal?'ice':'water',size:size*2.73,col:cold,gain:1.21})
 }
 const materialSpeed=size=>12.614*size;
 function fireworks(p,t,style={}){
  const {size=3.6,color=0xff7329,seed=33,life=1.77}=style;
  if(t<0||t>life)return;
  const r=rand(seed),s=t/life;
  const end=1-smooth(.451,.983,s);
  lamp(p,color,121*end,12,2);
  const initial=smooth(.0,.031,s);
  const glow=pulse(t+.004,0,.576);
  glimmer(p,size*glow,color);
  for(let i=0;i<49;i++){
   const a=i*2.39996,b=r()*2-1,rr=Math.sqrt(1-b*b),speed=.71+.48*r();
   const vel=v(rr*sin(a),b,rr*cos(a)).multiplyScalar(size*speed);
   const pt=x=>V(p).addScaledVector(vel,1-exp(-x*4)).addScaledVector(Y,-x*x*size*.379);
   const tip=pt(s);const start=s*(.13+.687*s);
   const path=along(11,u=>pt(mix(start,s,u)));
   line(path,u=>Math.max(.00013,.0124*initial*size*end*u*(.65+.35*cos(13*u+i))),u=>c(color,(1.-s)*(u*6+.25)),4);
   ember.push(tip,size*.017*end,null,c(i%4?color:0xffeba3,6*end));
   for(let j=0;j<3;j++){
    const x=s*(.29+j*.221);
    const pet=pt(x);pet.y-=.413*(s-x)*(j+1);
    dust.push(pet,size*.011*(1-x),null,c(0xffbb57,(.63+.57*cos(i*9+j+now*9))*3.472*end))
   }
  }
  cloud(p,size*.94*s,'smoke',.447*sin(s*PI),s,seed,{color,temp:.3*glow})
 }
 function swirl(p,axis,value,tint=0xffc12c,size=1,rays=7,seed=245){
  if(value<.002)return;
  const {wave,dir}=basis(axis),r=rand(seed);
  for(let i=0;i<rays;i++){
   const plain=r()*TAU,phase=plain+(i%2?1:-1)*now*(1.61+.587*r());
   const d=size*(.4+.74*r()),z=(.23+r())*size;
   const ps=along(26,(u,j)=>{
    const a=phase+u*2.771,lr=d*value*pow(1-u,.876);
    return wave(V(p).addScaledVector(dir,z*(.45-u)*value),a,lr)
   });
   line(ps,u=>size*value*.009*sin(u*PI),u=>c(tint,(.21+.75*u)*6.8*value),5);
   aura(ps,u=>size*value*.038*sin(u*PI),u=>c(tint,(.11+u)*1.18*value),5);
   const a=fract(.375*now+i*.21);
   glimmer(ps[(a*24)|0],size*.072*value,tint,phase*.014)
  }
  const rad=size*(.041+value*.151);
  ember.push(p,rad,null,c(tint,4.51*value));glimmer(p,rad*2.173,tint,.123);
  lamp(p,tint,size*size*value*6.53,2.7*size,3)
 }
 const pow=Math.pow;
 function arrow(point,direction,size=1,spin=0,col=0xffba19){
  const {dir,a,b,wave,q}=basis(direction);
  const ahead=V(point).addScaledVector(dir,.285*size),end=V(point).addScaledVector(dir,-.318*size);
  const s=now*21+spin;
  streak(point,dir,.816*size,.067*size,c(col,6.67),ember);
  streak(V(point).addScaledVector(dir,.23*size),dir,.42*size,.081*size,c(0xfffdc6,9.12),star);
  bead.push(point,[.092*size,.173*size,.092*size],q,0xff9f17);
  for(let i=0;i<5;i++){
   const a=i*TAU/5+s;
   const path=along(15,u=>wave(V(ahead).lerp(end,u),a+u*1.41,size*.118*sin(u*PI)));
   vine(path,u=>size*(.002+.054*sin(u*PI)),u=>c(i%2?0xfb7732:0xffd35e),7,2,.46);
   line(path,u=>size*.0114*sin(u*PI),u=>c(0xffe74e,6+u*2),5)
  }
  glimmer(ahead,.154*size,0xffffaf,.13);
  lamp(point,col,1.26*size*size,1.68*size,2)
 }
 function bolt(path,x,options={}){
  if(x<0||x>1.45)return;
  const {size=1,col=0xff9b18,tail=.473,hue=0xffeb82,seed=13,ornate=false}=options;
  const stop=clamp(x),start=clamp(x-tail),k=smooth(1+tail,1,x);
  if(k<.01)return;
  const p=path(stop),d=path(stop+.002).sub(path(stop-.002)).normalize();
  const ps=along(27,u=>path(mix(start,stop,u)));
  if(x<1.037)arrow(p,d,size,seed,col);
  const w=size*.029*k;
  line(ps,u=>w*pow(u,.689),u=>c(hue,2+u*10),7);
  aura(ps,u=>w*(.421+2.88*u),u=>c(col,.67+u*1.89),7);
  const {wave}=basis(d);
  const r=rand(seed);
  for(let j=0;j<(ornate?6:2);j++){
   const a=r()*TAU,b=j%2?1:-1;
   const turn=u=>a+u*8.09*b-now*10.57;
   const path2=ps.map((pt,i)=>wave(V(pt),turn(i/26),size*(ornate?.348:.119)*(1.-i*.036)*(.66+j*.193)));
   line(path2,u=>w*.386*(.27+u)*sin(u*PI),u=>c(j%3?col:0x94e42b,4.3*u+.276),5)
  }
  for(let j=0;j<(ornate?74:26);j++){
   const u=r(),pt=wave(path(mix(start,stop,u)),r()*TAU,size*r()*(.08+.36*(1-u)));
   const wi=(.004+.012*r())*size*k;
   streak(pt,d,wi*7,wi,c(j%2?col:0xffd166,3.61*u+.68));
   if(ornate&&j%5===1)leaf.push(pt,wi*5.9,[j,u*9,u+trot(now,j)],lily[j%4])
  }
 }
 const trot=(s,j)=>s*11+j*3.14;
 return {e,begin,finish,lamp,wheels,footprints,detonate,contactSpark,fireworks,swirl,arrow,bolt}
}
