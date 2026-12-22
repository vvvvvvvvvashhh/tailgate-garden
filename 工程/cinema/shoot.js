import {T,v,V,c,mix,rad,group,PI,TAU,sin,cos,abs,exp,clamp,lin,smooth,smooth5,bell,pulse} from './kit.js';
import {vehicle} from './fleet.js';
import {action} from './action.js';
import {stunts} from './stunts.js';
import {ensemble} from './pack.js';
import {byId,bosses} from './timeline.js';
import {garden} from './garden.js';
import {promenade} from './promenade.js';
import {deluge} from './deluge.js';
export function shoot(set,cfg){
 const {scene,cam,at,area,angle,lighting}=set;
 if(cfg.reply)byId.home.pack=byId.title.pack='friend';
 const takes=cfg.takes.map(id=>byId[id]);
 const need=x=>takes.some(s=>s.actors.includes(x));
 const fx=action(set,cfg),st=stunts(set,fx);
 const hero=need('p')?vehicle(set,'teal'):null;
 const boss=need('b')?vehicle(set,bosses[area]):null;
 const groups={};
 for(let take of takes){
  if(take.pack&&!groups[take.pack]){
   const seed=take.pack==='sea'?312:area.length*163+29;
   groups[take.pack]=ensemble(set,take.pack,seed,{rows:take.pack==='storm'?14:take.pack==='sea'?17:10});
  }
 }
 const nearLines=set.root.children.filter(o=>o.name==='utility-wire');
 const tools={set,scene,cam,at,area,angle,lighting,hero,boss,groups,fx,st,cfg};
 const openings=garden(tools),carnival=promenade(tools),storm=deluge(tools);
 const performances={...openings,...carnival,...storm};
 // Keep the two outside lanes and the bow in frame, then trim per take in open matte.
 const framing={dew:.872,gift:.89,pilot:.829,rev:.962,run:.983,skate:.904,notice:.949,title:.927,home:.929,pressure:.89,crown:.881,needle:.926,charge:.92};
 function update(key,F,t,dt){
  const cut=byId[key];if(!cut)throw Error('No shot '+key);
  const f=F-cut.start,s=f/30,u=clamp((f+.5)/cut.length),len=cut.secs,ramp=smooth(0,1,u),e=smooth5(0,1,u);
  const pack=groups[cut.pack];
  if(hero)hero.show(cut.actors.includes('p'));
  if(boss)boss.show(cut.actors.includes('b'));
  for(const group of Object.values(groups))group.root.visible=false;
  for(const line of nearLines)line.visible=key!=='clash';
  const base={...lighting.grade};
  let clock=t,weather={},view,css=0,bolt=0,stage=false;
  function play(time=t){
   if(stage)throw Error('Two clocks '+key);
   stage=true;clock=time;st.begin(clock)
  }
  function camera(eye,subject,fov,focus=subject,iris=.033,roll=0,opts={}){
   const target=V(subject);cam.position.copy(V(eye));cam.up.copy(opts.up?V(opts.up):v(0,1,0));const widthMatch=2.4/cam.aspect;
   const capture=widthMatch>1.01?widthMatch*(framing[key]||1.):1.;
   cam.fov=2*Math.atan(Math.tan(rad(fov)*.5)*capture)/rad(1);
   const dir=V(target).sub(cam.position).normalize();const fd=typeof focus==='number'?focus:V(focus).sub(cam.position).dot(dir);
   const shake=opts.shake||0,drift=opts.hand??.28;
   const xx=(sin(t*34.84)+.62*sin(t*48.71))*.66,yy=cos(t*42.18)+.3*sin(t*76.11);
   const k=drift*clamp(fd,1,14)*.0008;
   cam.position.add(v(k*sin(t*17.92)+.034*shake*xx,k*cos(t*11.34)+.038*shake*yy,.027*shake*sin(t*31)));
   cam.near=opts.near||Math.min(.072,clamp(fd*.049,.012,.094));cam.far=368;
   cam.lookAt(target);
   cam.rotateY(rad(.117*drift*sin(t*6.41)+.642*shake*xx));
   cam.rotateX(rad(.092*drift*cos(t*8.73)+.728*shake*yy));
   cam.rotateZ(rad(roll+drift*.22*cos(t*2.883)+shake*.883*sin(t*31.66)));
   const center=opts.center?V(opts.center):cam.position.clone().addScaledVector(dir,clamp(fd,.55,27));
   const span=opts.span??Math.round(clamp(fd*.786+5,4,26));
   view={...opts,eye,subject,center,shake,span,iris,focus:Math.max(.083,fd)};
  }
  const run=performances[key];
  if(!run)throw Error('Unstaged '+key);
  run({f,F,s,t,u,e,ramp,dt,len,cut,play,pack,camera,weather,grade:base,flash:n=>bolt=n});
  if(!view||!stage)throw Error('Unfinished setup '+key);
  const {focus,iris,span,center}=view;
  set.update(cam,clock,center,bolt,span);
  const aerosol=fx.finish(weather);
  if(cfg.debug&&Math.abs(dt)<.1)console.log('take',key,F.toFixed(1),focus.toFixed(3),iris,'lights',aerosol.count,'crowd',pack?.artists.length||0);
  return {...base,aerosol,focus,iris}
 }
 return {shutter:key=>byId[key].shutter,update}
}
