import {decks} from './plan.js';
import {clamp} from './world.js';

const special=[
 ['车轮特技','skater shield skater','weak','命中弱点',3],
 ['空中截信','paper paper mower','parry','拦下飞弹',2],
 ['小巷清扫','mower skater shield','early','远距离击倒',4],
 ['跳格子','stilts spring stilts','weak','命中弱点',4],
 ['草捆保龄球','bale basket spring','combo','连续击倒',5],
 ['摘果季','basket basket bale','parry','拦下飞弹',3],
 ['购物车竞速','cart cart tape','early','远距离击倒',5],
 ['快闪特卖','horn fridge cart','combo','连续击倒',6],
 ['清仓时间','cart fridge horn','weak','命中弱点',5],
 ['水花炸开','ski hose float','early','远距离击倒',6],
 ['蓝湾高空秀','parasol kite hose','air','击落空中追兵',3],
 ['浪头来了','hose hose float','parry','拦下飞弹',3],
 ['花车开道','flag drum flag','combo','连续击倒',7],
 ['放风筝','kite magic kite','air','击落空中追兵',4],
 ['谢幕礼炮','drum kite drum','parry','拦下飞弹',4],
 ['熄灯之前','lantern pots lantern','early','远距离击倒',7],
 ['反向指挥','arrows wrench pots','weak','命中弱点',7],
 ['回家冲刺','skater cart flag','combo','连续击倒',8]
];
const alternate=[
 ['百步穿花','early','远距离击倒',4],['不许眨眼','weak','命中弱点',4],['顺风连击','combo','连续击倒',5],
 ['清空天空','parry','拦下飞弹',2]
];
export function resetEvents(a){
 a.round=null;a.buff=0;a.fruit=null;
 a.p.stars??=0;a.p.berries??=0;
 a.nextBerry=a.clock+(a.short?8:14);
 a.roundNo=Math.floor(a.clock/60);
 a.nextRound=a.short?12:a.roundNo*60+26;
 a.nextSign=a.clock+52;a.slowGate=0;a.triggers=0;
}
export function credit(a,key){
 const m=a.round;
 if(!m||m.goal!==key)return;
 if(key==='combo')m.n=a.p.combo;else m.n++;
 if(m.n>=m.need){
   a.round=null;a.p.stars++;a.p.score+=1500;a.gain(8);
   a.sound.fx('power');a.fx.add('bonus',800,213,1500);a.headline(m.title+'成功　＋8 滴',1.6);
   a.buff=Math.max(a.buff,5)
 }
}
export function pickBerry(a,x,y){
 const f=a.fruit;
 if(!f||Math.hypot(x-f.x,y-f.y)>64)return false;
 a.sound.fx('power');a.fx.burst(f.x,f.y,'#fe792c',20);
 a.fruit=null;a.p.berries++;a.p.score+=375;
 if(f.kind===0){a.buff=7;a.fx.word(f.x,f.y,'开花速射！','#fff28e')}
 if(f.kind===1){a.gain(10);a.fx.word(f.x,f.y,'+10 滴','#ffdf68')}
 if(f.kind===2){a.slow=3;a.fx.word(f.x,f.y,'定身！','#bdffff')}
 return true
}
export function updateEvents(a,dt){
 let t=a.clock,z=a.zone;
 a.buff=Math.max(0,a.buff-dt);a.slowGate=Math.max(0,a.slowGate-dt);
 if(!a.fruit&&t>=a.nextBerry&&a.cap-t>4){
  a.fruit={age:0,kind:(a.triggers+z)%3,side:++a.triggers%2===0?-1:1,x:0,y:0};
  if(a.p.berries===0)a.headline('打中飞过的草莓，激活奖励',1.86);
  a.nextBerry=t+30+(a.triggers*7+z*3)%12
 }
 if(a.fruit){
  const f=a.fruit;f.age+=dt;
  const k=f.age/5.05;
  f.x=800+f.side*(820-1640*k);f.y=300-154*Math.sin(k*Math.PI)+18*Math.cos(k*14.);
  if(k>=1)a.fruit=null
 }
 if(t>=a.nextSign&&t<a.cap-5){
   a.nextSign+=60;a.slowGate=2.2;a.world.gate(a.s);
 }
 if(t>=a.nextRound&&a.cap-t>15){
  const n=a.roundNo++;
  let [title,enemy,goal,desc,need]=special[a.p.level];
  if(n===1){
   [title,goal,desc,need]=alternate[(a.p.level+1)%4];
   need+=Math.floor(z*.5);
   if(goal==='parry')enemy=['paper paper mower','basket basket basket','fridge fridge basket','hose hose hose','drum drum kite','wrench wrench wrench'][z]
  }else if(n===2){
   title='最后一班 · '+title;need+=1;
  }
  if(a.p.diff===0)need=Math.max(1,Math.floor(need*.71));
  a.round={title,goal,desc,need,n:0,until:t+(a.short?16:21)};
  a.nextRound+=60;a.sound.fx('go');
  const ids=enemy.split(' ');
  const lanes=[-2.9,.04,2.9],sets=goal==='air'||goal==='parry'?2:1;
  for(let k=0;k<sets;k++)for(let i=0;i<3;i++)a.pending.push({id:ids[i],delay:i*.59+k*6.6,lane:lanes[(i+n)%3],depth:17.5+i*1.55,challenge:goal});
  a.next=Math.max(a.next,t+3.6);a.world.gate(a.s)
 }
 if(a.round&&t>a.round.until){a.round=null}
}
