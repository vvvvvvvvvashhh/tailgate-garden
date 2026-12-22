import {T,v,V,c,mix,rad,group,PI,TAU,sin,cos,abs,exp,clamp,lin,smooth,smooth5,bell,pulse,rand,fract} from './kit.js';
import {basis,arc3} from './action.js';
import {rise} from './emissions.js';
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1),hairpin=v(.41,.44,.76);
const add=(p,...t)=>V(p).add(v(...t)),blend=(a,b,u)=>V(a).lerp(b,u);
const traces=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
export function promenade({set,hero:g,boss:b,fx:f,st,cam,at,area}){
 if(!b||area==='storm')return {};
 const {e,lamp}=f;
 function street(ctx,time,state){
  const {weather,grade,pack,cut,s,u}=ctx;
  const {z,x=0,speed=9.37,distance=15.6,heroX=.51,car={},hero={},toss=0,heat=1,extras=true}=state;
  ctx.play(time);
  b.pose(time,{x,z,travel:z,drive:1.271,charge:.633,lean:.039*cos(time*2.83),turn:.057*sin(time*2.341),...car});
  if(cut.actors.includes('p')){
   g.pose(time,{x:heroX,z:z+distance,travel:z+distance,lean:.051*sin(time*4.82),...hero});
   f.wheels(g,speed,.981)
  }
  pack.pose(time,z,{rush:.69,art(a,p,i){
   if(i<5&&a.motion.side){p.z+=.326;p.x+=.34*Math.sign(p.x)}
   if(a.motion.side&&['bristles','captain','swell','brass','crash','return','kettle'].includes(cut.id)){
    p.z-=cut.id==='bristles'?7.714:3.213
   }
   if(cut.id==='boost'&&a.x>2.771&&a.z<1.0&&a.z>-16.439)p.x+=2.114;
   if(cut.id==='boost'&&a.x>0&&a.z<-6&&a.z>-16.4)p.z-=10.538;
   if(i<15&&toss){
    const age=clamp((toss-a.seed*.326)*1.66);
    p.x+=Math.sign(p.x)*age*2.14;p.z-=age*(1.21+1.365*a.seed);
    p.y+=age*(1.-age)*6.13;p.toss=age*.53
   }
   if(a.air){p.z-=3.18;p.x+=Math.sign(p.x)*.694}
   state.art?.(a,p,i)
  }});
  if(extras)f.footprints(pack,speed,.975);
  f.wheels(b,speed,heat,{grind:state.drag||false});
  lamp(b.local(-.06,.598,.591),area==='dusk'?0xffc669:0xffd899,area==='lawn'?3.146:area==='jam'?3.8:7.366,4.828,3.24);
  if(area==='dusk'){
   weather.fireflies=1;weather.density=1.13;weather.petals=.33;grade.sat=1.165;
   lamp(b.local(-.081,.874,.138),0xff7776,11.62,5.523,2.1)
  }
  if(area==='coast')weather.density=.39;
  if(area==='jam')weather.density=1.24;
  return z
 }
 function steam(p,dir,u,seed=143,kind='steam',size=1.1){
  const r=rand(seed);
  for(let j=0;j<9;j++){
   const age=fract(u*1.05+j/9),dist=3.71*age;
   const q=V(p).addScaledVector(dir,dist);q.z-=age*4.2;q.x+=.263*age*sin(j);
   const w=size*(.29+age*1.067);
   e.cloud(q,[w,w,w*1.39],kind,2.39*(1.-age)*smooth(0,.166,age),u+j*.164,seed+j*.791,{detail:1.39,noise:.99,lux:1.039})
  }
 }
 function kettle(t){
  steam(b.local(-.01,.984,-.033),Y,t,35,'steam',1.138);
  steam(b.local(-.341,.895,-.154),v(-.68,.69,.02),t+.23,39,'blush',.86);
  const mouth=b.local(.014,.468,.47);
  lamp(mouth,0xff744d,2.55,2.22,3)
 }
 function hitpod(center,age,dir,idx){
  if(age<0)return;
  const r=rand(idx);
  const size=.79+.54*r();
  f.detonate(center,age,{size,life:1.144,seed:52+idx,mode:'jam',direction:dir});
  e.burst(center,age,{seed:874+idx,n:89,material:'water',spread:.93,speed:11.4,lift:4.97,size:3.461,life:.943,col:[0xff1745,0xfc004a,0xb31646,0xff4c14],gain:1.33});
  const spread=smooth(.0,.464,age);
  for(let j=0;j<27;j++){
   const a=r()*TAU,l=(.22+1.55*r())*spread,s=(.062+.561*r()**1.75)*spread;
   const pos=add(center,l*cos(a),0,l*sin(a));pos.y=.039;
   e.bead.push(pos,[s,.039,s*(1.04+r()*.91)],null,j%2?0xca122e:0xe93d33)
  }
 }
 function drums(t,energy){
  for(let i of [-1,1]){
   const q=b.muzzle(i),forward=v(.26*i,.04,1).normalize();
   lamp(add(q,0,0,.18),0xff7c20,15.5*energy,4.7,3.6);
   if(energy>.05){

    e.glimmer(q,.428*energy,0xff9915,.119);
    e.ripple(q,.33+energy*.09,forward,0xffb63e,6.2*energy,1)
   }
  }
 }
 function boosters(t,level=1){
  const r=rand(66);
  for(const h of [-1,1]){
   const tip=b.muzzle(h);
   st.flame(tip,v(h*.23,-.27,-1),.961*level,h);
   for(let j=0;j<31;j++){
    const a=fract(t*(.34+.386*r())+r());
    const z=-.2-a*9.539,y=.34+1.372*sin(a*PI);
    const p=add(tip,h*(.197+r())*a,y-.911,z);
    e.confetti.push(p,[.064,.169,.064],[t*9.74,j+a,j],j%3?0xffd166:0xfff3cb)
   }
  }
 }
 return {
  bristles(ctx){
   const {s,u,ramp,camera,grade}=ctx;
   const time=12.73+s*.618,z=street(ctx,time,{z:-2.43+s*5.848,heat:1.31,car:{turn:.062,lean:.031*sin(u*6)}});
   const wheel=b.wheel(2),p=blend(wheel,b.local(.274,.093,.472),.134);
   const q=add(wheel,.586,.082,.281),eye=b.point(4.699-.254*u,.443+.368*u,1.862+1.573*ramp);
   const target=add(p,0,-.182+.201*u,0);
   camera(eye,target,38.16+3.934*ramp,q,.023,-14.947+8.621*ramp,{span:7,hand:.54,shake:.147+.078*cos(tau(u))});
   grade.exposure*=1.107;grade.streak=.199
  },
  captain(ctx){
   const {s,u,ramp,camera,grade}=ctx;
   const z=street(ctx,13.54+s,{z:-11.265+10.86*s,x:-.65+1.441*ramp,speed:11.486,heat:1.22,car:{lean:.076*cos(4.861*u),turn:.163*sin(5.247*u)}});
   const eye=at(5.233-5.491*ramp,.821+.95*ramp,z+8.49+3.806*ramp);
   const target=b.local(.066-.102*u,.448,.111);
   camera(eye,target,33.644-3.882*ramp,b.local(.047,.497,.319),.0476,-6.944+8.363*ramp,{span:16,hand:.518,shake:.089});
   const pt=b.local(0,.764,.431);
   lamp(pt,0xffcf86,.662,2.914,4.18);
   grade.bloom=.206
  },
  return(ctx){
   const {s,u,ramp,camera,grade}=ctx;
   const fire=.58,age=s-fire,jolt=pulse(age,0,.38),shock=pulse(s,1.22,.549);
   const z=street(ctx,15.619+s*.926,{z:-8.431+9.337*s,x:-1.126*sin(u*PI),distance:15.44,heroX:1.11*cos(u*4.27),car:{turn:.108*sin(6.453*u),hit:shock,lean:.066*sin(6.471*u),look:.411*sin(s*3.6)},hero:{lean:.036+.059*jolt,kick:jolt,aim:-.32+.387*ramp,charge:smooth(.0,.441,s)*smooth(.74,.61,s)}});
   const origin=g.pot(),wheel=b.wheel(2),hit=add(wheel,.164,.021,.734);
   const path=x=>rise(origin,hit,x,1.247,-.722);
   f.bolt(path,age/.639,{size:1.21,tail:.519,ornate:true});
   f.swirl(origin,V(hit).sub(origin),smooth(.0,.446,s)*smooth(.78,.62,s),0xfdb21b,.59);
   if(s>1.21)f.detonate(hit,s-1.21,{size:1.23,seed:509,direction:v(.63,.34,.45),life:1.491});
   if(jolt>.08)lamp(origin,0xffad27,1.477*jolt,2.471,4);
   const push=smooth(.497,1.837,s);
   const eye=blend(g.point(-.343,2.117,-.571),at(-4.06,1.33,z+7.213),push);
   const target=blend(g.point(.31,2.131,-8.68),b.local(.12,.343,.272),.383+.617*push);
   const focus=blend(g.pot(),hit,smooth(.21,.933,s));
   camera(eye,target,mix(47.6,39.3,push),focus,.0111+.014*push,-3.4+9.411*push,{span:16,shake:.531*jolt+.61*shock,hand:.488});
   grade.bloom=.192
  },
  crash(ctx){
   const {s,u,ramp,camera,grade}=ctx,t=.051+s*.571,shift=smooth(.031,1.19,t);
   const dt=t-.163,flight=lin(.0,1.193,dt),jump=4*flight*(1-flight);
   const z=-4.774+8.813*t-1.56*shift;
   street(ctx,17.086+t,{z,x:-1.16+1.63*shift,toss:clamp(t*.832),speed:8.512,heat:.77,car:{y:1.24*jump,turn:.22-.93*shift,airTilt:-.431*jump+.074*shift,airRoll:-.486*jump,lean:.14*jump,hit:pulse(t,.163,.319)}});
   const contact=at(.765,.758,z+1.62-1.74*shift);
   f.detonate(contact,t,{size:1.24,seed:51,direction:v(.641,.243,.22),life:1.649});
   const left=at(-2.038,.311,z+.536-4.762*shift);
   f.detonate(left,dt,{size:1.617,seed:81,direction:v(-.687,.249,-.132),life:1.47});
   const tire=b.wheel(1);e.burst(tire,dt,{material:'metal',n:64,axis:hairpin,spread:.82,col:[0x76331e,0xfec445,0x517689],gain:1.2,size:2.49,life:1.471,speed:14});
   const eye=at(-5.845+2.741*ramp,.419+1.782*ramp,z+9.547+3.13*ramp);
   const target=b.point(0,1.861+.26*jump,.51);
   camera(eye,target,36.546-3.42*u,b.local(-.121,.548,.31),.049,-9.561+15.226*ramp,{span:18,hand:.45,shake:pulse(t,.162,.73)*.786});
   grade.bloom=.224;grade.streak=.154;grade.exposure*=.924;
   grade.flash=.223*smooth(.953,1,u)
  },
  kettle(ctx){
   const {s,u,ramp,camera,grade}=ctx,time=23.798+s*.923;
   const hit=pulse(s,.844,.82),hit2=pulse(s,1.31,.81);
   const z=street(ctx,time,{z:-9.553+8.856*s,heat:1.326,car:{hit:hit+hit2,lean:.063*cos(7*u),turn:-.064+.194*ramp}});
   kettle(time);
   for(let j=0;j<2;j++){
    const p=b.local(j?-.015:-.341,j?.978:.887,j?-.037:-.135);
    const dt=s-(j?1.313:.847),x=lin(0,1.771,dt);
    if(dt>0){
     const pos=rise(p,b.local(j?.51:-.433,.361,2.75),x,4.516,j?1.089:-.811);
     st.syrup(pos,.46+j*.091,dt*6.13,9+j);
     e.burst(p,dt,{n:138,axis:v(0,1,.3),lift:1,spread:.413,seed:17+j,life:.916,speed:8.62,material:'water',size:3.51,col:[0xff1649,0xff1559,0xf04c38],gain:1.341});
     e.cloud(add(p,0,.361,0),1.083,'blush',3.41*exp(-dt*3.49),dt,j*33,{temp:.529,color:0xf62246,heat:6.238})
    }
   }
   const eye=at(-4.752-1.146*ramp,5.429-4.422*ramp,z+8.761+3.953*ramp);
   const target=b.local(-.043,.544+.096*sin(PI*u),.081);
   camera(eye,target,35.824+4.84*ramp,b.local(-.028,.539,.381),.044,-6.67+11.021*ramp,{span:16,shake:.513*(hit+hit2),hand:.39});
   grade.sat=1.116
  },
  strawberry(ctx){
   const {s,u,ramp,camera,grade}=ctx,time=25.722+.837*s;
   const x=1.536-3.552*smooth(.0,.641,u)+2.23*smooth(.51,.98,u);
   const z=street(ctx,time,{z:-11.341+8.556*s,heroX:x,distance:13.716,heat:1.17,hero:{turn:-.247*cos(u*PI),lean:.131*sin(6.854*u),brake:.443},car:{turn:-.147+.29*ramp}});
   kettle(time);
   for(let i=0;i<3;i++){
    const drop=.489+i*.776,dt=s-drop;
    const p=b.local(-.014,.98,-.011),dest=at([3.42,-3.77,2.48][i],.083,z+15.086-8.556*dt);
    const x=lin(-1.216,0,dt);
    if(dt<0&&dt>-1.216){
     const pos=rise(p,dest,x,2.873,.871*cos(5*i));
     st.syrup(pos,.673,2.36+5.231*s,8+i);
     for(let j=0;j<17;j++){
      const t=x-j*.009,p2=rise(p,dest,t,2.873,.871*cos(5*i));
      e.small.push(add(p2,.34*sin(j*6.67),.13+.515*cos(j*5),0),.12*(1-j/18),null,0xff1842)
     }
    }else if(dt>=0)hitpod(dest,dt,v(i%2?-.361:.379,1,.09),87+i)
   }
   const eye=at(-2.23+4.064*ramp,4.358-2.632*ramp,z+20.818+.913*sin(PI*u));
   const target=blend(g.point(.05,1.237,-1.146),b.local(0,.417,.242),.339);
   const force=pulse(s,.49,.713)+pulse(s,1.266,.728)+pulse(s,2.041,.654);
   camera(eye,target,34.677+2.013*force,g.point(.07,1.127,.438),.037,5.33*sin(u*6.1),{span:17,shake:force*.65,hand:.711});
   grade.exposure*=.915
  },
  boost(ctx){
   const {s,u,ramp,camera,grade}=ctx,time=28.717+s;
   const ignite=smooth(.026,.477,s);
   const z=street(ctx,time,{z:-11+s*8.13+1.641*s*s,heat:1.07,car:{lean:-.063*cos(s*3.6),tilt:-.083*ignite,turn:-.153+.21*ramp},art:(a,q,i)=>{if(i<16)q.z-=5.424}});
   boosters(time,ignite);
   const target=b.local(.084,.477,-.185);
   const eye=at(4.141+1.34*ramp,1.239+2.897*ramp,z-6.876-4.53*ramp);
   camera(eye,target,36.57-6.76*ramp,b.local(.319,.457,-.443),.048,-6.525+9.421*ramp,{span:14,shake:.417*pulse(s,.251,.431),hand:.519});
   grade.streak=.183
  },
  chase(ctx){
   const {s,u,ramp,camera,grade}=ctx,time=30.316+s;
   const z=street(ctx,time,{z:-9.81+13.141*s,heat:1.171,x:2.138-1.238*ramp,distance:8.945-5.46*ramp,heroX:-2.238+.244*u,hero:{turn:-.131+.21*ramp,lean:.136*cos(4.616*u)},car:{lean:.083*cos(s*5.7),turn:-.223+.343*ramp},art:(a,q,i)=>{if(i<12)q.z-=7.588}});
   boosters(time,1.13);
   const contact=b.local(-.484,.279,.409);
   const age=s-.816;
   if(age<=.015)f.bolt(x=>rise(g.pot(),contact,x,1.027),lin(.091,.816,s),{size:.871,tail:.532});
   f.contactSpark(contact,age,1.34,v(-.31,.1,.758),59);
   if(age>.051)e.burst(contact,age-.047,{material:'chunk',seed:875,n:49,axis:v(-.21,.77,.432),col:[0xf04418,0x86b228,0xff990c],gain:1.31,size:3.491,life:1.66,gravity:13,speed:10});
   const eye=at(.247+2.551*ramp,.691+2.143*ramp,z+14.529-3.376*ramp);
   const target=blend(b.local(-.147,.419,.407),g.point(.53,1.441,.0),.417);
   camera(eye,target,39.552-4.661*ramp,target,.047,7.167-13.668*ramp,{span:16,shake:.51*pulse(s,.826,.491),hand:.475});
   grade.streak=.192
  },
  swell(ctx){
   const {s,u,ramp,camera,grade}=ctx,time=32.1+s*.839;
   const swell=smooth(.06,.76,u);
   const z=street(ctx,time,{z:-9.381+8.765*s,heat:1.529,car:{lean:.106*cos(6*u),turn:-.146*sin(u*5.236),wings:swell}});
   for(const i of [-1,1]){
    const point=b.local(i*.354,.061,.443);point.y=.061;
    st.whitewater(point,i,s*.467+.071,1.27)
   }
   const eye=at(-5.923+5.624*ramp,1.118+.541*u,z+8.44+4.929*ramp);
   const target=b.local(-.015,.361,.261-.127*ramp);
   camera(eye,target,35.713-4.831*ramp,b.local(-.01,.494,.24),.041,-6.895+12.587*ramp,{span:17,shake:.15,hand:.694});
   grade.sat=1.134;grade.streak=.177
  },
  surf(ctx){
   const {s,u,ramp,camera,grade}=ctx,time=33.7+s*.64;
   const k=lin(.316,2.433,s),fly=4*k*(1-k);
   const z=street(ctx,time,{z:-8.74+7.82*s,x:-1.354+1.426*u,distance:11.71-3.59*ramp,heroX:1.937-1.31*u,hero:{turn:.161-ramp*.25,lean:.078*sin(u*TAU)},car:{wings:1.-.642*fly,y:2.44*fly,turn:.176*sin(u*5.13),airRoll:-.421*fly,airTilt:-.42*sin(k*TAU),lean:.12*sin(6*u)},toss:fly*.452});
   for(const i of [-1,1]){
    const p=at(i*2.19,.16,z+.817-2.428*fly);
    st.whitewater(p,i,.496+s*.379,1.43)
   }
   const hit=(s-2.348)*.814;
   f.detonate(at(.84,.56,z+2.449),hit,{mode:'water',size:1.983,seed:12,life:1.6,direction:Y});
   const eye=at(-4.98+2.427*ramp,1.975+1.693*ramp,z+17.249-2.454*ramp);
   const aim=b.point(.446,2.441-1.187*fly,.11);
   const target=blend(aim,g.point(.146,.94,-.63),.131+.14*u);
   camera(eye,target,35.382+3.331*fly,aim,.055,7.87-13.788*ramp,{span:19,hand:.549,shake:.753*pulse(s,2.396,.591)});
   grade.bloom=.196;grade.sat=1.119
  },
  fiesta(ctx){
   const {s,u,ramp,camera,grade}=ctx,time=37.516+s*.926;
   const z=street(ctx,time,{z:-8.471+s*8.872,x:-.94+.631*ramp,car:{rpm:.678,lean:.047*cos(s*3.263),charge:.522+.451*abs(sin(s*7.54)),turn:.121-.256*ramp}});
   drums(time,.41+.45*abs(sin(7.539*s)));
   f.fireworks(at(-8.81,11.684,z-10),s+.103,{size:4.562,seed:87,color:0xfa6462,life:1.991});
   f.fireworks(at(7.183,12.578,z-9),s-.422,{size:4.135,seed:674,color:0xffd15c,life:2.328});
   const eye=at(4.883-6.859*ramp,6.687-5.698*ramp,z+17.922-4.413*ramp);
   const target=b.local(0,.481,.031);
   camera(eye,target,32.58+4.05*ramp,b.local(-.017,.54,.128),.054,7.17-13.747*ramp,{span:22,hand:.393});
   grade.bloom=.223;grade.streak=.157;grade.exposure*=.939
  },
  brass(ctx){
   const {s,u,ramp,camera,grade}=ctx,time=39.837+s*.81,h=pulse(s,.143,.69)+pulse(s,.991,.69);
   const z=street(ctx,time,{z:-6.273+8.02*s,car:{rpm:.678,lean:.022*cos(u*9),charge:.85,hit:h,turn:-.014}});
   drums(time,.48+.389*h);
   for(let i of [-1,1])st.soundwave(b.muzzle(i),v(.15*i,.04,1).normalize(),s-(i>0?.14:.991),1.);
   const eye=at(4.53-5.51*ramp,1.759+.992*ramp,z+7.03+3.982*ramp);
   const target=blend(b.muzzle(1),b.local(-.046,.41,.196),.314+.536*ramp);
   camera(eye,target,35.94+2.17*h,b.local(.084,.394,.223),.039,-8.144+14.65*ramp,{span:13,shake:.853*h,hand:.404});
   grade.exposure*=.912
  },
  bow(ctx){
   const {s,u,ramp,camera,grade}=ctx,time=41.228+s;
   const shots=[.221,.657,1.116,1.478],kick=shots.reduce((v,o)=>v+pulse(s,o,.342),0);
   const z=street(ctx,time,{z:-10.772+9.628*s,heroX:1.845-3.679*ramp,distance:16.387,hero:{aim:.53-.953*ramp,kick,lean:.124*cos(6*u)},car:{rpm:.678,charge:.913,turn:.091*cos(u*TAU),lean:-.107*cos(6*u),hit:kick*.54}});
   drums(time,.74);
   for(let i=0;i<4;i++){
    const start=shots[i],age=s-start,sign=i%2?1:-1;
    const p=i<2?b.muzzle(sign):b.local(.263*sign,.726,.117);
    const q=age/.748,pt=g.pot();
    f.bolt(x=>rise(pt,p,x,.536+1.27*(i%2),sign*.574),q,{size:.98,tail:.439,col:0xff6e44,ornate:i===3,seed:18+i*91});
    f.contactSpark(p,age-.748,1.+.17*i,Z,66+i,0xff9727);
    if(i<2)st.soundwave(p,v(.132*sign,-.08,1).normalize(),age+.137,.798)
   }
   const eye=g.point(-.376-2.243*ramp,2.144+1.523*ramp,-.517+1.794*ramp);
   const target=blend(g.point(-.513,2.098,-6.14),b.local(.072,.518,.14),.611+.294*ramp);
   const focus=blend(g.pot(),b.local(.099,.517,.24),smooth(.02,.31,u));
   camera(eye,target,43.54-9.52*ramp,focus,.021,-5.751+12.17*ramp,{span:17,shake:.376*kick,hand:.671});
   grade.exposure*=.931
  },
  salute(ctx){
   const {s,u,ramp,camera,grade,weather}=ctx,time=43.701+s*.734;
   const z=street(ctx,time,{z:-2.871+5.281*s,car:{rpm:.679,charge:1,lean:-.12*u,hit:pulse(s,.12,.39)}});
   const p=b.local(0,.854,.036);
   f.detonate(p,s+.058,{mode:'flower',direction:Y,size:1.62,life:1.432,seed:73});
   f.fireworks(add(p,2.2,4.71,-1),s-.243,{size:4.664,seed:607,color:0xff3565,life:1.927});
   f.fireworks(add(p,-5.41,3.382,-2.41),s-.41,{size:4.39,seed:209,color:0xffff38,life:1.568});
   f.fireworks(add(p,3.11,5.030,-1.243),s-.706,{size:3.93,seed:667,color:0x77ffe6,life:1.556});
   const eye=at(-3.145+3.457*ramp,1.678+4.748*ramp,z+13.162-1.533*ramp);
   const target=add(p,.649,-2.317+7.279*ramp,-.231);
   camera(eye,target,37.74+6.91*ramp,p,.048,6.887-9.612*ramp,{span:16,shake:.637*pulse(s,0,.341)});
   weather.petals=.7;grade.exposure*=.914;grade.fade=smooth(1.,.906,u)
  }
 }
}
const tau=u=>u*TAU;
