import {T,v,V,c,mix,rad,group,PI,TAU,sin,cos,abs,exp,clamp,lin,smooth,smooth5,bell,pulse,rand,fract} from './kit.js';
import {rise} from './emissions.js';
import {basis} from './action.js';
import {lensDrop} from './dew.js';
import {afterRain} from './afterrain.js';
import {roadside} from './sign.js';
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1);
const add=(p,...t)=>V(p).add(v(...t)),blend=(a,b,u)=>V(a).lerp(b,u);
export function garden({set,hero:g,fx:f,st,cam,at,area,cfg,groups,scene}){
 if(!['lawn','dawn'].includes(area))return {};
 const {e,lamp}=f;
 const friend=groups.friend?afterRain({scene,at,fx:f,groups}):null;
 const cover=cfg.takes.includes('title')?roadside(set):null;
 const dew=cfg.takes.some(v=>v==='dew'||v==='gift')?lensDrop(set,g.plants[0],cfg):null;
 function start(ctx,t,options={}){
  if(friend)friend.root.visible=false;
  if(cover)cover.g.visible=false;
  if(dew)dew.show(false);
  ctx.play(t);
  const {weather,pack,cut}=ctx;
  const {z=0,x=0,speed=9.477,mist=1,back=13.121,hero={},extras=true,swarm={}}=options;
  if(cut.actors.includes('p')){
   g.pose(t,{z,x,travel:z,turn:.04*sin(2.04*t),lean:.033*cos(3.28*t),...hero});
   if(speed>.1&&extras)f.wheels(g,speed,mist);
   lamp(g.point(-.34,1.899,.827),0xffc38b,.612,1.311,2.21)
  }
  if(pack){
   pack.pose(t,z-back,swarm);
   if(extras)f.footprints(pack,speed,.993)
  }
  return z
 }
 // A moving two-shot across the bonnet. Two little honks are answered by a wink.
 function rideTogether(ctx){
  const {s,u,ramp,camera,grade,weather}=ctx;
  const answer=smooth(.27,.87,s)*smooth(1.906,1.388,s),nod=bell(s-1.162,.159),wink=smooth(.92,1.077,s)*smooth(1.326,1.17,s);
  const z=-9.157+7.462*s,time=15.045+s*.568,x=.528;
  start(ctx,time,{z,x,back:0,extras:false,speed:7.5,hero:{
   turn:.008*sin(s*4.667),lean:.014*sin(s*3.643),drive:.58,
   glance:-.276-.701*answer,gaze:-.674-1.406*answer,
   blink:.072+.98*bell(s-1.817,.059),wink:-.986*wink,nod:.134*nod,cock:-.112*answer-.082*nod
  },swarm:{sway:0,art(a,q){
   q.x=x-2.126+.166*sin(s*2.137);q.z=z-.993+.789*s+.084*ramp;
   q.speed=1;q.spin=.146+.026*sin(s*4.137);
   q.turn=.312+.538*smooth(.13,.919,s)*smooth(2.29,1.454,s);
   q.roll=.078*sin(s*3.61);q.acting={pitch:.41*bell(s-1.093,.554),joy:1,shock:0,jaw:-.221+.314*bell(s-1.488,.201),anger:-.311,blink:.151+.752*bell(s-1.49,.097),x:.162+.079*answer,y:.048+.046*answer}
  }}});
  const partner=friend.ride(2.566+s),driver=g.point(-.302,1.917,.343);
  const eye=g.point(-1.441+.992*bell(s-1.122,1.)+.223*ramp,1.713+.209*sin(u*PI),5.817-1.177*bell(s-1.118,.67)+1.11*ramp);
  const target=blend(driver,partner,.453+.08*ramp);target.y=1.841+.062*sin(u*PI);
  const focus=blend(driver,partner,.253+.652*smooth(1.214,1.853,s));
  camera(eye,target,20.145+2.964*ramp,focus,.022,-1.61+3.39*ramp,{span:8,hand:.17});
  lamp(add(partner,.293,.51,.916),0xffe0b1,1.09,2.882,3);
  lamp(g.point(-.437,1.967,.761),0xffe2ad,.645,1.366,4);
  grade.flash=.073*smooth(.16,0,u);grade.exposure*=1.029;grade.flare=.387;grade.streak=.128;weather.petals=.778;weather.fireflies=.415;
 }
 function macro(ctx,closing=false){
  const {t,s,u,ramp,grade,weather,camera}=ctx;
  const time=closing?38.773+s*.486:2.416+s*.543;
  const z=start(ctx,time,{z:closing?-7.453+s*2.433:-9.41+s*.168,x:-.248,speed:0,hero:{drive:.127,lean:.0042*cos(s*2.68),dew:.1,turn:0}});
  const hold=closing?.816+.152*sin(u*2.675):.36+.621*smooth(.051,.734,u);
  const fall=closing?0:smooth(.787,1.074,u);
  const charge=closing?.134+.911*smooth(.083,.784,u):.053+.551*smooth(.051,.866,u);
  const center=dew.move(time,.0327*hold,charge,fall);
  grade.capture=dew.capture;
  const leaf=g.pot(0,.124,.259,.139),bell=g.pot(0,.192,.396,.093);
  const eye=add(center,closing?-.247+.056*ramp:-.268+.164*ramp,closing?-.041+.096*ramp:.07-.139*ramp,closing?.252+.094*u:.45-.212*ramp);
  const tap=blend(bell,center,closing?.9:.483+.472*smooth(0,.891,u));
  const looking=add(tap,.024-.041*u,.008-.018*ramp,.012);
  const watch=closing?center:blend(leaf,center,smooth(.0,.365,u));
  camera(eye,looking,closing?34.07:30.4+9.34*fall,watch,.0053+u*.0015,closing?4.87-7.31*u:-7.314+12.16*ramp,{span:2.437,hand:.048});
  const pos=add(center,-.044,.026,.036);
  lamp(pos,0xff9131,.0027+.00697*charge,.341,3,1.41);
  const spritz=closing?smooth(.077,.933,u):bellPulse(s,1.66,.279);
  if(spritz>.01)e.glimmer(add(center,-.014,.013,.027),spritz*.038,0xffe989,.096);
  for(let i=0;i<31;i++){
   const a=i*2.414+t*.513,r=.045+.274*fract(i*.62);
   const p=add(center,sin(a)*r,-.21+.416*fract(i*.86+t*.171),cos(a)*r);
   const rad=.00063+.00116*fract(i*.77);
   e.dust.push(p,rad,null,c(i%2?0xffe772:0xfce5ad,.81+.513*sin(a*2.44)))
  }
  if(closing){
   st.vineBud(add(center,-.005,-.013,-.041),v(.29,.616,-.32),smooth(.0,.731,u),.067,29,true);
   f.swirl(center,v(0,1,0),smooth(.09,.761,u)*.528,0xffbe29,.098,5,163)
  }
  grade.exposure*=1.037;grade.bloom=.203;grade.streak=.183;grade.contrast=1.015;
  if(!closing)grade.fade=smooth(-.003,.19,u);
  grade.flash=closing?.419*smooth(.856,1,u):.0;weather.density=.34;weather.petals=closing?.247:0
 }
 const bellPulse=bell;
 function scramble(s,id,p,idx){
  const hits=[[-.001,-1],[.649,1],[1.208,2],[1.897,3]];
  for(const [m,h] of hits)if(idx===h||idx===h+7&&h>0){
   const dt=s-m-(idx===h?0:.114);
   if(dt<0)continue;
   const d=lin(0,1.193+id.seed*.294,dt),q=smooth(.0,.436,dt);
   p.y+=sin(PI*d)*2.613;p.x+=Math.sign(id.x)*q*2.021;p.z-=4.761*d;
   p.toss=d*(idx===h?1:.69);p.turn+=q*.3
  }
 }
 return {
  dew:ctx=>macro(ctx,false),gift:ctx=>macro(ctx,true),
  pilot(ctx){
   const {s,u,ramp,camera,grade}=ctx,time=4.164+s*.784;
   const turn=-.612+.792*smooth(.071,.73,u),jerk=pulse(s,.763,.423);
   const z=start(ctx,time,{z:-4.423+s*.44,speed:0,hero:{drive:.313,glance:turn,gaze:-.835+1.514*smooth(.147,.386,u),blink:smooth(.222,.297,u)*smooth(.403,.321,u),tilt:-.039*jerk,lean:.023*sin(s*5.241),turn:0}});
   const head=g.point(-.317,1.913,.301);
   lamp(g.point(-.427,1.964,.816),0xffd797,.611,1.257,4);
   const eye=g.point(-.752+.716*ramp,1.842+.217*u,3.533-.782*ramp);
   camera(eye,add(head,.081+.024*ramp,0,0),22.84-1.949*ramp,head,.019,-2.767+4.7*ramp,{span:4.41,hand:.171,shake:.121*jerk});
   grade.sat=1.061;grade.streak=.143;grade.exposure*=1.08
  },
  rev(ctx){
   const {s,u,ramp,camera,grade}=ctx,time=4.981+s*.948,acc=smooth(.0,.81,u),speed=2.8+9.11*acc;
   const z=start(ctx,time,{z:-4.007+2.14*s+3.836*s*s,speed,mist:1.529,hero:{turn:-.064,drive:1.14,tilt:-.042-.051*bell(s-.183,.271),heave:-.011*sin(u*8.881)}});
   const rear=g.wheel(3),side=add(rear,-.153,-.051,0);
   const eye=g.point(-2.431-.378*u,.297+.078*u,-2.183+1.261*ramp);
   const aim=add(side,0,.028,.046-.174*u);
   camera(eye,aim,32.74+9.136*u,side,.0154,-7.327+6.369*ramp,{span:5.22,shake:.124+.058*acc,hand:.281});
   const contact=g.point(-.796,.151,-1.549);
   e.cloud(contact,[.621,.391,.781],'dust',.621*acc,time,29,{noise:1.184});
   grade.contrast=1.023;grade.exposure*=.977
  },
  run(ctx){
   const {s,u,ramp,camera,grade,pack}=ctx,time=6.267+s;
   const z=start(ctx,time,{z:-5.713+s*9.764,x:-.641+.711*ramp,speed:9.76,back:19.91-3.86*ramp,hero:{turn:.051+.044*cos(s*3),lean:-.061*sin(5*u),tilt:.024*cos(6*u),glance:-.222}});
   const a=.734+1.589*(.369*u+.631*ramp),radius=6.193+.632*sin(u*PI);
   const eye=g.point(-sin(a)*radius,.638+1.84*ramp,cos(a)*radius*1.185);
   const target=g.point(.114,1.279+.165*ramp,.24-.61*u);
   const focus=blend(g.point(-.622,1.324,1.318),g.point(-.372,1.39,-1.245),ramp);
   camera(eye,target,30.14,focus,.037,-4.3+6.03*ramp,{span:11,hand:.358,shake:.061});
   grade.streak=.129
  },
  notice(ctx){
   const {s,u,ramp,camera,pack,grade}=ctx,time=8.346+s*.912;
   const z=start(ctx,time,{z:-6.541+s*8.716,speed:9.471,back:16.518-2.113*ramp,hero:{charge:.089+.241*u,turn:.031*cos(s*2.311),lean:.047*sin(s*5.8)}});
   const bow=g.pot(1,0,.485,.075),racer=pack.point(0,0,.714);
   const eye=g.point(.037-.231*ramp,2.146+.244*ramp,-.567-.141*ramp);
   const target=blend(add(bow,.076,.049,0),racer,.013+.629*ramp);
   const focus=blend(bow,racer,smooth(.244,.761,u));
   camera(eye,target,41.638-12.118*ramp,focus,.0233-.0077*u,3.023-7.416*ramp,{span:13,hand:.325});
   grade.exposure*=1.033
  },
  swarm(ctx){
   const {s,u,ramp,camera,grade,pack}=ctx,time=9.448+s*.87;
   const z=start(ctx,time,{z:-11.368+7.539*s,back:0,speed:8.68,swarm:{rush:.527,art(a,q,i){
    if(a.air){q.y-=.886;if(i%2===0)q.x+=.491*cos(2*s)}
    if(i===0){q.acting={anger:.94,shock:.42*bell(u-.77,.19),jaw:-.073+.547*Math.max(0,sin(2.89*PI*u))};q.x-=.399*sin(u*6.313);q.turn=.263*cos(4.6*u);q.roll=.11*sin(u*7)}
   }}});
   const eye=at(-1.68+2.736*ramp,1.253-.686*ramp,z+21.539-8.981*ramp);
   const look=at(-.115+.213*cos(PI*u),1.867-.14*u,z-.429);
   const focus=blend(pack.point(1,.012,.67),pack.point(0,.086,.733),ramp);
   camera(eye,look,15.241+6.41*ramp,focus,.116-.059*ramp,1.42-4.799*ramp,{span:19,hand:.365,shake:.059});
   lamp(add(look,.09,2.143,2.331),0xffe5ad,8.338,6.212,4);
   grade.sat=1.125
  },
  dive(ctx){
   const {s,u,ramp,camera,pack,grade}=ctx,time=11.214+s*.837;
   const z=start(ctx,time,{z:-5.368+s*7.112,speed:8.394,back:0,swarm:{rush:.79,art(a,p,i){
    if(a.air&&i%2===0){p.x+=1.013;p.z-=2.915}
    if(i===0){p.x-=.416*sin(6*u);p.turn=.194*cos(6*u)}
   }}});
   const lower=smooth(.026,.986,u);
   const eye=at(5.286-6.169*lower,12.971-11.321*lower,z+7.927-4.163*u);
   const look=blend(at(-.646,1.533,z-9.391),pack.point(0,.132,.717),.096+.872*lower);
   const focus=blend(look,pack.point(0,0,.726),.35+.65*ramp);
   camera(eye,look,46.156-9.573*ramp,focus,.037,11.2-16.332*ramp,{span:20,hand:.318,shake:.116*u});
   grade.bloom=.189
  },
  volley(ctx){
   const {s,u,ramp,camera,pack,grade}=ctx,time=12.941+s;
   const shots=[[.181,.649,1],[.716,1.208,2],[1.391,1.897,3]];
   let jolt=0,kick=0;
   for(const [a,b] of shots){kick+=pulse(s,a,.421);jolt+=pulse(s,b,.381)}
   const z=start(ctx,time,{z:-8.713+9.327*s,speed:9.31,back:13.94-3.373*u,hero:{turn:.047*sin(2.46*s),kick,tilt:.026*cos(s*6.99)-.032*kick,lean:.061*sin(4.421*s),aim:.374-.783*ramp,charge:.37},swarm:{art:(a,q,i)=>scramble(s,a,q,i)}});
   const tip=g.pot(1,0,.481,.061);
   let shot=0;
   for(const [a,b,i] of shots){
    const prop=pack.get(i);
    const x=lin(a,b,s),dt=s-b,point=pack.point(i,.17,.672);
    const hit=at(prop.x,prop.h*.634,z-(13.94-3.373*u)+prop.z+.101);
    if(dt<.0)hit.lerp(point,.747);
    f.bolt(x=>rise(tip,hit,x,.383,i%2?.227:-.163),(s-a)/(b-a),{size:.802,col:i===2?0xc4fc22:0xffa411,hue:0xffed69,seed:86+i*23,tail:.447});
    if(dt>=0){
     f.contactSpark(hit,dt,1.05,X,28+i);
     e.burst(hit,dt,{n:47,material:'leaf',axis:Y,speed:9.7,life:1.136,col:[0x80cc17,0x88e922,0xeedc19],size:1.431,gain:1.136,seed:35*i})
    }
    if(i===2&&dt>=0)for(let j=0;j<2;j++)e.burst(hit,dt,{n:18,material:'confetti',spread:.91,lift:4.67,speed:12.79,size:3.617,life:1.316,gain:1.343,col:[0xffefdf,0xe9dfbb],seed:61+j})
   }
   f.swirl(tip,v(0,0,-1),clamp(.247+kick),0xff9e1a,.381,4);
   const eye=g.point(-.112+.091*sin(2.424*s),2.257-.048*kick,-.54);
   const p=at(-1.313+2.926*ramp,1.689+.213*kick,z-11.326);
   camera(eye,p,42.733+2.67*kick,pack.point(0,0,.713),.0034,-2.156*cos(3.778*s),{span:15,hand:.536,shake:.391*kick+.297*jolt});
   grade.streak=.126
  },
  skate(ctx){
   const {s,u,ramp,camera,pack,grade}=ctx,time=15.36+.441*s;
   const z=start(ctx,time,{z:-4.615+3.946*s,speed:8.786,back:0,swarm:{art(a,q,i){
    if(i===0){
     q.x-=.293*sin(u*PI);q.y+=.398*sin(u*PI);q.roll=.211*cos(4.19*u);q.turn=.373*cos(4*u);q.z+=.964;
      const shock=smooth(.169,.548,u);
      q.acting={x:.423-.611*smooth(.194,.649,u),y:.114+.163*sin(u*PI),jaw:-.32+1.27*shock-.24*smooth(.719,.971,u),blink:.79*bell(u-.694,.059),shock,anger:1.-shock}
    }
    if(i===1)q.z-=1.83
   }}});
   const p=pack.point(0,.09,.752),pt=pack.point(0,.066,.62);
   const eye=add(pt,1.76-3.164*ramp,-.126-.691*ramp,2.629-.534*u);
   const src=add(p,1.229,.541,5.52),dst=add(p,.328,-.458,-4.3);
   f.bolt(u=>rise(src,dst,u,.381),s/.954,{size:.841,tail:.281,seed:13,ornate:true});
   camera(eye,p,33.77+u*4.115,pack.point(0,.162,.713),.041,-12.142+17.37*ramp,{span:8,hand:.219,shake:.259*pulse(s,.566,.342)});
   lamp(add(p,.219,.391,1.673),0xffcf99,2.184,3.32,3);
   grade.bloom=.189
  },
  wish:ctx=>friend.act(ctx,start),
  home(ctx){
   if(cfg.reply)return rideTogether(ctx);
   const {s,u,ramp,camera,grade,weather}=ctx;
   const z=start(ctx,36.78+s*.893,{z:-12.49+8.744*s,x:.456,hero:{turn:-.077+.133*ramp,lean:.023*sin(s*4)},speed:9.191,mist:.628});
   const eye=at(-6.142+2.537*ramp,1.798-.981*ramp,z+9.573-2.744*ramp);
   const target=g.point(.279,1.214+.173*u,-.814);
   camera(eye,target,25.933+3.578*ramp,g.point(-.314,1.423,.536),.068,-3.117+3.471*u,{span:12,hand:.416});
   grade.flash=.097*smooth(.237,0,u);grade.exposure*=.993;grade.flare=.541;grade.streak=.215;weather.petals=1;weather.fireflies=.621;
   const p=g.point(0,1.576,-2.614);
   for(let j=0;j<24;j++){
    const u=fract(s*.38+j*.276);
    e.petal.push(add(p,cos(j*6.1+s)*(u+.66)*1.08,u*(1.4+.77*sin(j)),-u*6.159),.114,[s+j,s*.54,j+u*6],j%2?0xff2243:0xffa918)
   }
  },
  title(ctx){
   const {s,u,ramp,camera,weather,grade}=ctx;
   const leap=clamp((s-1.96)/.523);
   const z=start(ctx,41.21+s*.751,{z:-19.93+6.325*s,x:.021,speed:6.32,hero:{turn:0,lean:.018*sin(s*4.28)},mist:.68,
    back:0,swarm:{sway:0,phase:-23.72,art(a,q){
     q.x=-2.269+.216*sin(s*3.845);q.z+=.573+.416*cos(s*3.443)-.261*s;
     q.y=4*.332*leap*(1.-leap);q.turn=.088+.288*sin(s*2.141);q.roll=.092*sin(s*4.382);
     q.acting={joy:1,anger:-.35,shock:0,x:.065,y:.006}
    }}});
   if(cfg.reply)friend.ride(6.43+s);
   cover.play(s,f);
   const p=cover.g.localToWorld(v(0,4.124,.297)),eye=cover.g.localToWorld(v(-.743+.791*ramp,1.412+.77*ramp,17.477-2.276*ramp));
   const spot=cover.g.localToWorld(v(0,5.37,.67));
   camera(eye,p,30.759+3.229*ramp,spot,.042,-1.827+1.782*ramp,{span:17,hand:.075});
   weather.petals=.537;weather.density=.786;grade.contrast=1.032;grade.exposure*=.941;grade.sat=1.174;grade.bloom=.157;
   grade.fade=smooth(1.,.927,u);grade.flash=.416*smooth(.162,.0,u);
   lamp(cover.g.localToWorld(v(-3.916,7.684,2.491)),0xffefce,13.559,7.467,3);
   lamp(cover.g.localToWorld(v(3.073,5.62,3.53)),0xffcd95,9.471,7.213,3)
  }
 }
}
