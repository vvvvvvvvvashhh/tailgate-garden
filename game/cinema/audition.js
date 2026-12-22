import {T,c,v,V,PI,TAU,rad,sin,cos,smooth,mix} from './kit.js';
import {action} from './action.js';
import {vehicle} from './fleet.js';
import {ensemble,order} from './pack.js';
export function direct(set,cfg){
 const {scene,cam,at,angle,lighting}=set;
 const mode=cfg.mode,boss=cfg.boss;
 const pack=ensemble(set,mode,312);
 const fx=action(set,cfg);
 const m=boss?vehicle(set,boss):null;
 const shot=(eye,target,fov=33,iris=.03,roll=0,offset=0,span=21)=>({eye,target,fov,iris,roll,offset,span});
 return {shutter(){return 0},update(key,F,t){
  const time=.273+F*.163,night=set.area==='storm';
  const pos=F;
  let view;
  if(mode==='gallery'){
   pack.pose(time,0,{sway:0});const z=-10*(F%4);
   view=shot(at(0,1.37,z+8.23),at(0,1.27,z),39,.01,0,0,12)
  }else{
   pack.pose(time,0);
   if(m)m.pose(time,{travel:time*8.4,charge:.483,aim:.457,open:.06,glance:.42});
   const lineup=[
    shot(at(2.51,.51,8.02),at(0,1.38,-1.7),32,.073,-4,1.3),
    shot(at(-2.66,1.92,2.369),pack.point(0,0,.71),41,.036,7),
    shot(at(-4.61,7.7,9.79),at(-.1,1.52,-7.04),41,.045,7),
    shot(at(-.412,1.366,20),at(0,1.633,0),16,.11,0,0,30),
    shot(at(5.751,.512,2.955),at(1.71,1.13,-.95),38,.038,-5,1.45),
    shot(at(.2,2.64,4.78),at(0,1.2,-.863),49,.078,0,.8)
   ];
   const convoy=[
    shot(at(2.73,.886,18.11),at(0,m?.h*.412,0),32,.04,-5,2.5),
    shot(at(-4.81,1.62,12.16),at(.2,2.83,.14),39,.052,3,3),
    shot(at(2.4,8.53,13.76),at(0,2.73,-5.43),44,.05,0,2),
    shot(at(0,1.343,28.6),at(0,m?.h*.419,0),18,.124,-2,4.6),
    shot(at(-4.835,1.42,5.012),at(-.47,1.27,.45),51,.019,-11,1.92)
   ];
   view=m?convoy[F%convoy.length]:lineup[F%lineup.length]
  }
  const {eye,target,iris,roll,fov,offset,span}=view;
  cam.position.copy(eye);cam.lookAt(target);cam.rotateZ(rad(roll));cam.fov=fov;
  set.update(cam,t,target,0,span);
  if(m&&night){lighting.lamp(0,m.local(-.04,.548,.724),0xff995f,9,4.6);lighting.lamp(1,m.local(.03,.79,.386),0xff2b11,13,4.46)}
  if(night)lighting.lamp(2,at(0,1.42,6.487),0x43cfff,46,7.9);
  fx.begin(time);
  fx.footprints(pack,8.51,1);if(m)fx.wheels(m,11,1.12);
  if(F===1||F===4)fx.detonate(at(F===1?1.58:-1,1.46,m?6:1),F===1?.35:.571,{size:F===1?.89:1.39,mode:F===1?'fire':'ice',direction:v(.451,.731,.474)});
  if(F===3)fx.bolt(u=>at(-4+u*7.61,4.12-u*3.74+sin(u*PI)*1.23,11.78-9.629*u),.783,{size:1.46,ornate:true,tail:.811});
  if(F===2)fx.contactSpark(at(-1.1,1.93,m?5.1:1.217),.159,1.42);
  if(night&&m&&m.muzzle&&F===0)for(const i of [0,1])fx.swirl(m.muzzle(i),m.muzzle(i,1).sub(m.muzzle(i)),.65,0x43d9ff,1.03,6);
  const aerosol=fx.finish({density:1,rainfall:night?1:0});
  return {...lighting.grade,aerosol,iris,focus:eye.distanceTo(target)-offset}
 }}
}
