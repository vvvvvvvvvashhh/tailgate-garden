import {T,v,V,c,mix,rad,group,flat,mesh} from './kit.js';
import {vehicle} from './fleet.js';
import {direct as audition} from './audition.js';
import {shoot} from './shoot.js';
export function direct(set,cfg){
 if(cfg.takes)return shoot(set,cfg);
 if(cfg.mode)return audition(set,cfg);
 const {scene,cam,at,angle}=set;
 const m=vehicle(set,cfg.actor||'monsoon');
 return {shutter(){return 0},update(key,F,t){
   const eye=cfg.eyes?.[F]||[[3,1.15,15],[0,3.26,0],32,.039];
   cam.position.copy(at(...eye[0]));const target=at(...eye[1]);
   cam.lookAt(target);cam.fov=eye[2];cam.rotateZ(rad(eye[4]||0));
   set.update(cam,t,target,0,cfg.actor==='teal'?5:17);
   m.pose(.92,{travel:F*14.377,charge:.67,aim:.64,open:.04,glance:-.53});
   if(cfg.area==='storm')set.lighting.lamp(1,m.local(-.04,.48,.706),0xff995f,8,3.3);
   return {...set.lighting.grade,focus:cam.position.distanceTo(target)-(cfg.actor==='teal'?.12:1),iris:eye[3]}
 }}
}
