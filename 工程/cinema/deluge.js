import {T,v,V,c,mix,rad,group,PI,TAU,sin,cos,abs,exp,clamp,lin,smooth,smooth5,bell,pulse,rand} from './kit.js';
import {basis,arc3} from './action.js';
import {roadside} from './sign.js';
import {rise} from './emissions.js';
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1);
const add=(p,...t)=>V(p).add(v(...t)),blend=(a,b,u)=>V(a).lerp(b,u);
export function deluge({set,hero:g,boss:b,fx:f,st,cam,at,area,cfg}){
 if(area!=='storm')return {};
 const {e,lamp}=f;
 const board=cfg.takes.includes('cover')?roadside(set):null;
 if(board){
  set.scene.add(board.sign);board.beams.visible=false;board.sign.visible=false;
  board.sign.traverse(o=>{o.castShadow=false})
 }
 const temp=(ctx,time,opts={})=>{
  ctx.play(time);
  const {z=0,x=.08,travel=z,speed=9,truck=17.61,shift=0,charge=.425,aim=.96,power,hit=0,fire=[0,0],storm=0,burst=0,tumble=0}=opts;
  const {cut,pack,weather,grade}=ctx;
  const driver=cut.actors.includes('p'),final=cut.actors.includes('b');
  weather.rainfall=opts.rain??1.53;weather.density=.76;weather.wind=1.8;
  grade.bloom=.227;grade.streak=.193;grade.contrast=1.018;grade.sat=1.059;
  if(driver){
   g.pose(time,{x:shift,z:z+truck,travel:travel+truck,drive:.93,lean:.025*sin(time*2.714),...opts.hero});
   f.wheels(g,speed,opts.ride??.934);
   lamp(g.point(-.37,1.93,-.944),0xff9144,1.32,2.61,2.2)
  }
  if(final){
   b.pose(time,{x,z,travel,drive:1.05,charge,aim,hit,power,fire,open:burst,broken:tumble,look:-.22+.138*sin(1.866*time),...opts.boss});
   f.wheels(b,speed,opts.wake??1.37);
   const fill=b.local(-.066,.569,.716),rim=b.local(.048,.835,.373);
   lamp(fill,0xffb987,8.11+storm*12,3.49,5.3);
   lamp(rim,0xff451c,13.3+5.3*charge,4.739,3.21);
   lamp(b.local(.01,.19,.775),0x48ccff,19.39+charge*14.4,6.43,2.71);
   lamp(b.local(-.159,.387,-.533),0x1398ff,53.44,7.88,.81);
   for(let i=0;i<2;i++){
    const p=b.muzzle(i,.04),dir=b.muzzle(i,1.04).sub(p);
    const level=power?.[i]??charge;
    if(level>.2&&opts.halo!==false)f.swirl(p,dir,clamp(level*.847),0x24bfff,.915,5,261+i);
    if(fire[i]>.026){
     e.ripple(add(p,0,0,.08),.368+(1.-fire[i])*.983,dir,0x46edff,fire[i]*5);
     e.cloud(p,.31+.773*fire[i],'spray',1.11*fire[i],time*3,9+i,{temp:.68,color:0x0bbfff,heat:6})
    }
   }
  }
  if(pack){
   const focus=opts.scatter??0;
   pack.pose(time,z,{rush:.446,art(a,q,i){
    if(a.motion.side&&i<4){q.x+=a.motion.side*.328;q.z-=.91}
    if(a.air&&!a.motion.side){q.z-=7.37;q.x+=.525*Math.sign(q.x)}
    if(focus&&i<16){
     const d=clamp((focus-a.seed*.24)*1.27);
     q.x+=d*(a.seed*1.729+.676)*Math.sign(q.x);q.y+=sin(d*PI)*1.389;q.toss=d*.447
    }
    opts.cast?.(a,q,i)
   }});
   f.footprints(pack,speed,.914)
  }
  if(storm>.004){
   ctx.flash(storm);const x1=opts.strikeX??-6.9;
   st.stormStrike(at(x1+12,28,z-25.21),at(x1,1,z-31.56),storm,opts.seed||53);
   if(storm>.5)st.stormStrike(at(11.48,21,z-32.1),at(6.85,2,z-23.2),storm*.82,23)
  }
 };
 function rearLights(value){
  for(const i of [-1,1]){
   const pt=g.point(i*.87,.93,-2.65);
   lamp(pt,0xff2514,7.41*value,3.45,3);
   e.cloud(add(pt,0,-.54,-.671),[.461,.463,1.624],'mist',value*.57,1.,i+3,{temp:.777,color:0xff0801,heat:5})
  }
 }
 function target(i){
  return g.point(i?1.351:-1.31,i?2.501:2.853,-3.423)
 }
 function rainHit(q=1,power=1,o=0.){
  for(let i=0;i<2;i++){
   const pt=target(i);pt.y+=.274*sin(q*14.611+i*4.);
   st.nozzle(b,i,pt,q,power,o,{seed:92+i,width:.33,arch:.46+.287*i});
   if(q>1.01&&o<.31){
    const p=target(i);
    e.cloud(p,[.923,1.73,1.63],'spray',1.719,q*1.76,8+i,{temp:.58,heat:4.55,color:0x269dff})
   }
  }
 }
 const telegraph=(s,intensity=1)=>intensity*(bell(s-.551,.048)+bell(s-.719,.114)*.672+bell(s-2.667,.076)*.443);
 function stormFront(ctx){
  const {s,t,u,e:r,ramp,camera}=ctx;
  const speed=9.082,z=-11.814+s*speed;
  const storm=telegraph(s,1.19);
  const charge=.081+.515*smooth(.34,2.91,s);
  temp(ctx,8.3+s,{z,speed,charge,storm,aim:.249+.476*r,shift:-.714,x:-.472+.683*u,boss:{turn:.069*cos(u*PI),lean:-.051*sin(5*u+.17)}});
  const swing=smooth(.0,.86,u),approach=.34*u+.66*swing;
  const eye=at(mix(4.93,-.616,approach),mix(6.39,.447,approach)+.421*smooth(.68,.99,u),z+mix(29.63,13.078,approach));
  const center=b.local(mix(.116,-.043,r),mix(.337,.435,u),.089);
  const focus=blend(b.local(0,.291,.488),b.local(-.066,.499,.467),r);
  camera(eye,center,mix(24.271,37.482,approach),focus,.045+.039*(1-r),mix(4.737,-5.55,swing),{shake:.546*storm+.038,hand:.536,span:21});
  ctx.grade.exposure*=.919+.166*smooth(.0,.353,u);
  ctx.grade.fade=.47+.53*smooth(0,.104,u)
 }
 function joust(ctx){
  const {s,t,u,e:r,ramp,camera}=ctx;
  const time=s*.714+13.348,z=s*6.34-8.3,truck=17.792-1.14*u;
  const shock=.481+.52*abs(sin(9.02*s)),swing=.313*sin(5.2*s);
  temp(ctx,time,{z,truck,speed:9.344,shift:1.123-1.66*r,charge:.691,aim:.989,fire:[.28,.211],halo:false,storm:bell(s-1.79,.095)*.884,hero:{lean:.079*cos(u*4.81),turn:-.093*sin(u*PI),ice:.59,freeze:.946},boss:{turn:.042*sin(3*s),lean:.047*sin(4*s)}});
  st.iceWall(g,1,shock);
  rainHit(2.53+s*.881,.99+swing*.12);
  const eye=at(mix(12.476,5.964,ramp),mix(12.591,2.971,r),z+mix(14.786,11.864,r));
  const contact=target(1),mid=b.local(0,.419,.857);
  const look=blend(mid,contact,.369+.544*smooth(.314,.983,u));
  look.y+=.28;
  camera(eye,look,46.6+.22*r,blend(look,contact,.247),.0293,7.71-12.38*r,{span:21,hand:.548,shake:.125+.091*shock})
 }
 return {
  cover(ctx){
   const {s,u,t,F,camera,grade,weather}=ctx;
   const variant=Math.floor((F+.5)/10),shot=F-10*variant;
   const can=variant%3,tile=Math.floor(variant/3);
   const z=-1.136+.061*shot,truck=7.728,carX=-1.63;
   const actorAt=9.619;
   const time=9.65+.038*shot+.137*tile;
   temp(ctx,time,{z,truck,speed:10.1,x:2.27,shift:carX,charge:.881,aim:.661,storm:.133,halo:false,burst:.134,fire:[.064,.033],wake:1.314,
    boss:{lean:-.088,turn:-.208,look:-.137,acting:{anger:.87,shock:.294,jaw:.518,y:-.071,x:-.203}},
    hero:{turn:-.594,aim:-.377,drive:.529,glance:.011,lean:.062,charge:.866,freeze:.62},
    cast(a,q,i){
     if(i===0){q.x=can===2?-4.832:-5.317;q.z=z+actorAt;q.turn=.39;q.roll=.132;q.acting={shock:.32,jaw:.126,anger:1.,x:.19,y:.029}}
     if(i===1){q.x=4.542;q.z=z+5.466;q.turn=-.236}
     if(i===2){q.x=-5.234;q.z=z+5.86;q.y=.12}
     if(i===3){q.x=3.81;q.z=z+2.916}
     if(i>3&&i<12){q.z+=2.019;q.x+=.733}
    }});
   for(const l of g.heads)l.adjust(.617);
   const eye=at([-4.1,-5.31,-2.59][can],[1.051,2.718,1.793][can],z+[16.73,17.49,15.83][can]);
   const look=at(-.962,[2.89,3.012,3.035][can],z+1.25);
   camera(eye,look,[38.3,36.917,39.4][can],11.87,.003,-3.149,{span:18,hand:.0,shake:0});
   const p=g.pot(1,.071,.386,.042),tip=b.bud(.207);
   const k=.528+.023*shot;
   f.bolt(x=>rise(p,tip,x,.901,-.321),k,{ornate:true,col:0xff8f02,hue:0xffef4a,tail:.746,size:1.197,seed:43});
   lamp(add(p,.24,.717,.714),0xffbb52,11.4,4.84,3.3);
   lamp(g.point(-.55,1.786,2.215),0xffe0ad,6.114,4.86,6.18);
   lamp(g.point(-.374,2.017,.827),0xffd891,.832,1.41,7.1);
   const head=ctx.pack.point(0,.19,.781);
   lamp(add(head,.823,.72,1.033),0xffda9f,1.824,3.57,6.5);
   f.swirl(p,add(tip,0,-.64,0).sub(p).normalize(),.693,0xffab23,.459,5,54);
   st.nozzle(b,1,at(2.218,.33,z+12.73),1.27,1,0,{width:.295,seed:47,arch:.269});
   st.nozzle(b,0,at(-2.56,.78,z+5.17),1.13,1,0,{width:.185,seed:142,arch:.153});
   f.detonate(at(2.218,.217,z+12.73),.173+.017*shot,{mode:'ice',size:.87,direction:v(.631,.6,-.144),seed:846});
   f.detonate(at(-5.04,.84,z+4.84),.271+.017*shot,{mode:'flower',size:.797,direction:v(-.3,.621,-.34),seed:619});
   st.stormStrike(at(10,21,z-12),at(5,.51,z-16),.864,37);
   f.fireworks(at(5.881,10.87,z-10),.497+.031*shot,{size:3.8,color:0xff3961,seed:452,life:1.947});
   e.burst(add(p,1.193,.485,-.151),.579+.016*shot,{n:131,material:'petal',speed:9,lift:4.236,gravity:11,life:1.884,size:2.667,col:[0xf72146,0xffc117,0xfe6631],seed:776});
   cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   if(tile!==1){
    const depth=9.31,worldH=depth*2*Math.tan(rad(cam.fov)*.5),worldW=worldH*cam.aspect;
    const scale=worldW*.392/11.61;
    board.sign.visible=true;
    board.sign.position.copy(cam.localToWorld(v(-.248*worldW,.252*worldH,-depth)));
    board.sign.quaternion.copy(cam.quaternion);board.sign.rotateZ(.059);board.sign.rotateY(.077);
    board.sign.scale.setScalar(scale);board.sign.updateMatrixWorld(true);
    board.play(1.551,f)
   }else board.sign.visible=false;
   weather.rainfall=1.121;grade.exposure*=1.04;grade.sat=1.111;grade.streak=.153;grade.contrast=1.021
  },
  brake(ctx){
   const {s,u,ramp,camera,grade}=ctx;const z=-6.87+11.27*s-1.479*s*s;
   const hit=smooth(.193,.465,s),turn=sin(u*3.63)*.151;
   temp(ctx,4.1+s,{z,truck:0,speed:11.1-s*2.43,shift:-1.475+2.072*ramp,hero:{brake:hit,turn,lean:-.045-.093*sin(PI*u),tilt:.068*hit,kick:0},ride:1.61});
   rearLights(.213+hit*.697);
   const lampPoint=g.point(.831,.914,-2.612),eye=g.point(1.96+1.126*ramp,.701+.346*u,-3.356-1.219*u);
   camera(eye,blend(lampPoint,g.point(.146,.822,-1.611),.56*ramp),36.4,g.point(.94,.78,-2.174),.019,5.05-11.61*ramp,{span:7,hand:.412,shake:.164*hit});
   grade.fade=smooth(.0,.083,u);grade.streak=.248
  },
  valve(ctx){
   const {s,u,e:r,camera,grade}=ctx,z=-8.22+6.36*s;
   const lamp=smooth(.38,1.25,s);
   temp(ctx,s*.682+6.474,{z,speed:9.22,charge:.184+.813*lamp,aim:.024+.32*r,power:[.021+.96*lamp,.051+.716*lamp]});
   const tip=b.muzzle(0);const eye=add(tip,-2.146+2.619*r,.783-.876*r,1.713+.762*u);
   const target=blend(b.local(-.253,.648,.26),tip,.316+.674*r);
   const focus=blend(b.local(-.32,.676,.369),tip,smooth(.14,.776,u));
   camera(eye,target,29.8+4.8*u,focus,.028,-12.6+8.93*r,{span:6,shake:.22*pulse(s,.662,.38)});
   grade.exposure*=1.081;grade.bloom=.262
  },
  thunder:stormFront,
  pressure(ctx){
   const {s,u,ramp,camera,grade}=ctx,z=-2.3+6.91*s;
   const force=smooth(.157,.804,u);
   temp(ctx,11.627+s*.759,{z,charge:.512+.437*force,aim:.667+.347*force,storm:.213*bell(s-.099,.07),boss:{turn:.016+.041*sin(s*3.763),look:-.23+.441*force,acting:{anger:1.04,shock:0,x:.39-.72*force,y:-.099,jaw:-.37+.83*force}}});
   const head=b.local(-.067,.493,.463),tip=b.muzzle(1);
   const eye=b.local(-.175+.49*ramp,.417+.155*u,1.069+.226*ramp);
   const target=blend(head,tip,.182+.349*ramp);
   camera(eye,target,26.4+8.14*ramp,blend(head,tip,smooth(.449,.93,u)),.039,4.1-11.77*ramp,{span:11,hand:.28,shake:.159*pulse(s,.974,.378)});
   grade.exposure*=1.176
  },
  flood(ctx){
   const {s,u,ramp,camera,grade}=ctx,z=-11.347+7.94*s;
   const hit=[pulse(s,.084,.911),pulse(s,.417,.921)];
   temp(ctx,13.11+s*.882,{z,truck:18.774,speed:9,aim:1,charge:.953,fire:hit,halo:false,storm:.387*bell(s-.126,.115),hero:{lean:.043,turn:-.044}});
   for(let i=0;i<2;i++){
    const target=g.point(i?1.453:-1.32,2.397,-3.329);
    const age=lin(i?.426:.082,i?1.81:1.922,s)*.935;
    st.nozzle(b,i,target,age,1.,0,{seed:44+i,width:.326,arch:.849});
   }
   const eye=b.point(5.716-.468*ramp,6.71+1.053*u,1.65+5.431*ramp);
   const center=blend(b.muzzle(1),g.point(.02,1.438,-1.241),.285+.357*ramp);
   camera(eye,center,42.81+5.4*ramp,blend(b.muzzle(1),center,.276+.667*ramp),.036,8.84-13.82*ramp,{shake:.667*(hit[0]+hit[1]),hand:.514,span:16});
   grade.streak=.263
  },
  frost(ctx){
   const {s,u,ramp,camera,grade}=ctx,z=-10.114+s*4.844;
   const open=smooth(.326,1.29,s),shock=pulse(s,1.242,.573);
   temp(ctx,14.3+s*.551,{z,truck:17.883,shift:.976,charge:.817,halo:false,hero:{freeze:.82,ice:bell(s-.77,.218),turn:-.026,lean:-.051-.062*shock,hand:-.493}});
   const crystal=g.pot(2,0,.413,.054);
   f.swirl(crystal,v(0,.45,-1),smooth(.012,.462,s)*(1.-.41*open),0x27e4ff,.622,6);
   st.iceWall(g,open,shock);
   rainHit(.46+smooth(.14,1.558,s)*.648,.845);
   const wall=target(1);
   const eye=g.point(1.072+3.368*ramp,2.314+.971*ramp,-.684-.684*ramp);
   const look=blend(crystal,wall,.014+.914*smooth(.23,.891,u));
   camera(eye,look,39.147+16.88*ramp,blend(crystal,wall,smooth(.27,.89,u)),.014+u*.007,-4.77+11.38*ramp,{span:10,shake:.653*shock});
   grade.exposure*=.91;grade.bloom=.203
  },
  clash:joust,
  splinter(ctx){
   const {s,u,ramp,camera,grade}=ctx,z=-6.923+s*7.873;
   const breakAt=.472,dt=s-breakAt,fracture=pulse(dt,.002,.569);
   temp(ctx,16.33+s*.842,{z,truck:16.671+s*.853,charge:.742-.471*ramp,aim:.951-.336*ramp,halo:false,hero:{lean:.045+.09*fracture,turn:.019,ice:.816*fracture,kick:.474*fracture},storm:.226*bell(s-1.621,.09)});
   const center=g.point(.085,2.65,-3.335);
   const open=1.-smooth(.009,.449,dt);st.iceWall(g,open,fracture);
   rainHit(2.9,.18+.831*open,smooth(-.337,.247,dt));
   f.detonate(center,dt,{mode:'ice',size:1.072,life:1.124,direction:v(0,.46,-.33),seed:761});
   const eye=g.point(-2.317+2.319*ramp,3.689-1.249*ramp,1.141-1.706*ramp);
   const far=b.local(0,.392,.237);
   const focus=blend(center,far,smooth(.401,1.256,dt));
   const target=blend(g.point(-.089,2.046,-3.321),far,.091+.313*ramp);
   camera(eye,target,50.86-2.575*ramp,focus,.014,4.61-6.752*ramp,{span:14,hand:.589,shake:fracture*.983});
   grade.exposure*=.881;grade.flash=.076*fracture;grade.bloom=.164
  },
  charge(ctx){
   const {s,u,e:r,ramp,camera,grade}=ctx,z=3.446*s;
   const energy=smooth(.064,2.16,s),q=smooth(.31,1.441,s);
   temp(ctx,18.33+s*.384,{z,truck:0,hero:{charge:.18+.817*energy,dew:1.-q,aim:.04*cos(u*9.66),drive:.384},ride:.57,rain:1.166});
   const a=g.pot(0,.031,.681*.601,.047),b=g.pot(1,0,.474,.123);
   const path=x=>rise(a,b,x,.357,-.065).add(v(0,0,.269*sin(x*PI)));
   const drop=path(q);
   f.swirl(drop,v(.088,.13,-1),.513+.47*energy,0xffaf17,.282+energy*.21,7,577);
   e.bead.push(drop,.023+.028*q,null,0xffbd18);
   if(q>.031&&q<.992){
    const trail=Array.from({length:24},(_,j)=>path(q*j/23));
    e.line(trail,u=>.004*u,x=>c(0xffae14,x*6.3),5)
   }
   lamp(g.pot(1,0,.501,.353),0xff9f2a,.678+energy*1.089,1.77,5);
   const eye=g.point(-.923+1.249*ramp,2.264+.128*ramp,-.966+.371*ramp);
   camera(eye,blend(drop,g.pot(1,0,.477,0),.143*u),33.2+6.56*r,drop,.012+.004*u,7.16-11.8*ramp,{span:4,hand:.113});
   grade.exposure*=.981;grade.streak=.291;grade.bloom=.256
  },
  draw(ctx){
   const {s,u,ramp,camera,grade}=ctx,z=-9.519+4.92*s;
   const shot=.866,kick=pulse(s,shot,.547),hold=1-smooth(shot-.036,shot+.077,s);
   temp(ctx,19.328+s*.451,{z,truck:18.019,charge:.78,aim:.793,hero:{charge:hold,kick,pitch:.45,aim:.016,lean:.021-.076*kick,tilt:-.043*kick}});
   const p=g.pot(1,0,.463,.142),dest=b.bud(.251),d=V(dest).sub(p).normalize();
   f.swirl(p,d,hold,0xffb81e,.711,9);
   for(let side of [-1,1]){
    const arm=g.pot(1,side*.283,.53,.03);
    const ps=makePoints(15,x=>rise(arm,p,x,.019,0));
    e.line(ps,x=>.0061*hold+.001,x=>c(0xffc031,4.39*hold),5);
   }
   if(s>=shot){
    const path=x=>rise(p,dest,x,.576,.09);
    f.bolt(path,(s-shot)*.68,{ornate:true,size:1.113,tail:.237});
    f.contactSpark(p,s-shot,.339,d,606,0xffb01a)
   }
   lamp(add(p,0,.27,.138),0xffbe37,.96+kick*2.44,2.39,5.8);
   const eye=g.point(-.124+.077*ramp,2.101+.13*ramp,-.546-.037*ramp);
   const look=g.point(.061,2.327+u*.36,-7.61);
   const focus=blend(p,b.bud(.089),smooth(.688,1.236,s));
   camera(eye,look,46.1+2.644*ramp+kick*5.17,focus,.0125,-5.76+6.531*ramp,{span:11,shake:.644*kick,hand:.361});
   grade.flash=kick*.082;grade.streak=.264
  },
  needle(ctx){
   const {s,u,ramp,camera,grade}=ctx,z=-8.074+s*2.636;
   const k=.153+.666*(.749*u+.251*ramp);
   temp(ctx,19.967+s*.284,{z,speed:9.55,truck:18.24,charge:.729,aim:.817,storm:.575*bell(s-1.366,.083),hero:{lean:-.026},boss:{turn:-.027}});
   const tip=b.bud(.217),src=g.pot(1);
   const path=x=>rise(src,tip,x,.782,-1.164);
   const p=path(k),dir=path(k+.013).sub(p).normalize();
   f.bolt(path,k,{size:.893+.213*u,col:0xff9618,hue:0xffe445,ornate:true,tail:.34,seed:551});
   const eye=add(p,-1.115+1.349*ramp,.127-.597*sin(PI*u),1.247+u*1.746);
   const target=blend(p,tip,.041+.187*ramp);
   const focus=blend(p,tip,smooth(.761,.993,u));
   camera(eye,target,33.58+u*5.41,focus,.024+.008*u,-12.744+19.443*ramp,{span:11,hand:.263});
   grade.exposure*=.962;grade.bloom=.224
  },
  crown(ctx){
   const {s,u,ramp,camera,grade}=ctx,z=-1.624+s*2.52,dt=s-.292;
   const jolt=pulse(dt,.0,.651),open=smooth(.0,1.176,dt);
   temp(ctx,20.569+s*.308,{z,charge:.503+.417*cos(6.71*s)**2,burst:.81*open,aim:.812-.57*open,hit:jolt,halo:false,storm:.594*bell(s-1.124,.071),boss:{lean:-.064*open,tilt:-.064*open,acting:{shock:1,anger:0,jaw:1.08,y:.307}}});
   const tip=b.bud(.21),end=add(tip,0,.17,1.158);
   f.bolt(x=>rise(add(tip,-1.495,-.286,6.343),end,x,.191),1+dt*1.286,{ornate:true,tail:.441,size:.961,col:0xff8011});
   f.contactSpark(end,dt,1.336,Z,33,0xffc436);
   if(dt>.0){
    f.swirl(tip,Y,open,0xffb217,2.46,9,349);
    const h=b.bud(.309);
    f.swirl(h,v(.4,1.6,.6),open*.873,0xff3861,2.58,7,273);
    st.vineBud(tip,Y,open,1.91,33,true);
    lamp(end,0xff3f17,21.3*open,4.72,12)
   }
   const eye=b.point(3.94-ramp*5.52,5.745+3.117*ramp,6.474-.774*sin(u*PI));
   camera(eye,blend(tip,b.local(-.019,.776,.21),.35),35.14+u*4.52,add(tip,0,0,.621),.034,9.84-18.721*ramp,{span:12,shake:.641*jolt+open*.181});
   grade.streak=.257;grade.flash=.08*jolt;grade.exposure*=.96
  },
  bloom(ctx){
   const {s,u,ramp,camera,grade,weather}=ctx,z=-3.36+5.72*s-.773*s*s;
   const dt=s-.319,jolt=pulse(dt,0,.831),a=clamp(dt*.786),breaks=smooth(.013,.718,dt),r=smooth(.132,2.299,dt);
   temp(ctx,21.296+s*.589,{z,speed:8.671,charge:.857*(1.-breaks),aim:.261-.417*a,burst:.87,tumble:Math.max(0,dt-.006)*.726,hit:jolt,storm:.731*bell(s-.39,.132),halo:false,scatter:r,hero:{},boss:{turn:.194*r,lean:-.079-.157*sin(a*PI),tilt:-.07+.115*jolt},wake:1.82,rain:1.23*(1.-r*.73)});
   weather.petals=r*.477;
   const heart=b.bud(.213),base=b.bud(.047);
   if(dt<.18)f.swirl(heart,Y,smooth(.193,.0,dt),0xff9723,3.041,11);
   f.detonate(heart,dt,{mode:'flower',size:2.147,life:1.44,seed:97,direction:v(.021,.838,.26)});
   if(dt>.0){
    const shoot=smooth(.022,.701,dt),p=add(base,0,.427,0);
    for(let k=0;k<4;k++){
     const phi=k*1.571+.04,H=6.897+sin(k*2.811)*1.69;
     const path=u=>add(p,(.31+5.613*u**1.35)*cos(phi),u*(H+5.07*(1.-u)),(.31+5.883*u**2)*sin(phi));
     st.torrent(path,shoot,.963*smooth(2.932,.81,dt),smooth(1.678,2.894,dt),{width:.261,seed:k+142})
    }
    e.burst(heart,dt,{seed:851,n:527,axis:Y,spread:.915,speed:22.13,life:3.464,material:'petal',col:[0xff0f41,0xff7c46,0xffdc64,0xff5372,0xf73616],gain:1.49,lift:8.33,gravity:13.6,size:2.28});
    f.fireworks(add(heart,-5.15,4.19,-2.25),dt-.884,{size:4.81,color:0xff4754,seed:665,life:1.6});
    f.fireworks(add(heart,5.26,3.64,-3.731),dt-1.269,{size:4.251,color:0xffdb48,seed:942,life:1.644});
    const bolt=add(heart,.214,3.83,-1.49);f.fireworks(bolt,dt-1.625,{size:5.267,color:0xff9341,seed:725,life:1.73})
   }
   const eye=at(mix(-1.66,4.944,ramp),1.231+3.754*ramp,z+mix(15.379,22.443,ramp));
   const target=add(heart,0,-2.611+7.468*smooth(.161,2.662,dt),0);
   camera(eye,target,mix(33.221,45.633,ramp),heart,.053,4.933-10.434*ramp,{span:25,shake:.939*jolt+.096*breaks});
   grade.exposure*=.917-.154*bell(s-.631,.368);grade.flash=.122*jolt+2.171*smooth(2.614,2.94,s);grade.bloom=.222
  }
 }
}
function makePoints(n,fn){return Array.from({length:n},(_,i)=>fn(i/(n-1)))}
