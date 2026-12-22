import {flora,items} from './catalog.js';
import {roster} from './roster.js';
export const decks=[
 ['skater','shield','paper','mower'],['bale','stilts','spring','basket'],['cart','tape','fridge','horn'],['float','parasol','ski','hose'],['flag','drum','kite','magic'],['lantern','pots','wrench','arrows']
];
export const perks=['burst','rapid','frost','bonus','bounce','shield'];
export const roads=[
 ['01','门口第一枪','洒水器在白栅栏上挂出小彩虹。','单列入场。抓住侧滑的轮子，把它送回草坪。','怦然开花','skater shield'],
 ['02','报纸飞满天','晨光穿过两边错落的粉蓝门廊。','报纸和割草机夹击。枪口要从高处迅速移到路面。','借力打力','paper mower'],
 ['03','街道大扫除','路灯把车影拉过人行道。','圆盾挡路，清扫车从后方超出。先打双刷，再点驾驶室。','扫街队长','boss1'],
 ['04','一人高过树','果园红棚和苹果树突然让开。','高跷和草捆形成高低两层，先瞄准落地的脚。','长短有别','stilts bale'],
 ['05','土坡蹦蹦赛','木风车转过果丘，地面起伏。','弹簧工蹬地，矮目标从背后露出。留一次推离做保险。','逆风而上','spring basket'],
 ['06','果酱瀑布','红色工厂从田垄后冲出来。','黏果抛射后露出两只阀门。先截黏果，再点罐盖。','果酱厂长','boss2'],
 ['07','停车场漂移','超市篮子压在巨大的遮阳篷上。','打偏购物车轮，借它横扫邻近追兵。','一车带走','cart tape'],
 ['08','午间抢购','扇形停车棚与货架接连掠过。','喇叭催促冷柜队伍加速，先打发令者。','瞄准领队','fridge horn'],
 ['09','最后的收银台','巨大的金属车斗开始摇摆。','车队借弯道切入，打掉两边轮锁和快递员。','热狗车店长','boss3'],
 ['10','蓝湾开门','滑道掠过路面，青蓝水光晃动。','绕着救生圈射击，折伞客在上方绕过防线。','高空作业','float parasol'],
 ['11','浪花急弯','椰树影子突然转向。','双板横切，水管打出一道斜线。优先清理近身侧翼。','潮起潮落','ski hose'],
 ['12','人工海啸','巨型水车挡住滑道出口。','拍浪前两翼亮起。依次射击，防住连续水弹。','造浪经理','boss4'],
 ['13','花瓣打节拍','夕阳照着游行帐篷和彩旗。','认清令旗换道方向，在鼓点前击中鼓手。','别跟着跑','flag drum'],
 ['14','风筝与帽子','摩天轮掩住半个太阳。','盯住空中大菱形。先打礼帽，防止魔术师变出报纸投手。','真假追兵','kite magic'],
 ['15','花车谢幕','行进的花车在晚霞里展开。','瞄准巨花的两侧锁点，连续迎击高空花弹。','花车领队','boss5'],
 ['16','路灯亮了','车回到熟悉的苹果树下，已经入夜。','提灯领队带着拳手接近，先打提灯的。','看清灯光','lantern pots'],
 ['17','最后一个街口','窗灯、月亮、远处的水塔同时亮起。','维修工和指挥员变道，老对手从暗处追上。','护住车尾','wrench arrows'],
 ['18','给全镇浇水','水塔的巨大花冠在屋顶间闪烁。','截住水弹，打掉两侧轮锁，最后集中射击花冠。','水塔值班长','boss6']
];
export const enemyStats={
// scale, health, approach speed, target x offset, weak y as height from foot
 skater:[2.15,2,1.15,0,.14],shield:[2.41,5,.79,-.112,.704],paper:[2.16,2,.86,0,.67],mower:[2.14,3,1,.081,.146],
 bale:[2.1,5,1.04,0,.46],stilts:[3.5,3,.98,.09,.21],spring:[2.32,3,1.07,0,.18],basket:[2.8,4,.92,0,.52],
 cart:[2.17,3,1.32,-.15,.18],tape:[2.15,3,1.05,0,.56],fridge:[2.78,6,.81,0,.73],horn:[2.24,3,.88,0,.59],
 float:[2.25,4,1,.03,.73],parasol:[2.31,3,1.04,0,.72],ski:[2.04,3,1.45,0,.14],hose:[2.45,3,.88,0,.76],
 flag:[2.63,4,1.04,0,.71],drum:[2.06,4,.91,0,.51],kite:[2.14,3,1.15,0,.43],magic:[2.48,3,.9,0,.79],
 lantern:[2.45,3,.91,.1,.8],pots:[2.21,6,1.1,0,.34],wrench:[2.47,3,.91,0,.79],arrows:[2.22,4,1.13,0,.7],
};
export const shots={
// cooldown, damage, radius, shell color
 bow:[.21,1.25,.068,'#ffdf49'],pomegranate:[.58,1.38,.135,'#ff6650'],lotus:[.086,.63,.052,'#98ff53'],iris:[.67,5.4,.044,'#83d7ff'],capsule:[.49,2.35,.076,'#ff9046'],maple:[.55,2.31,.11,'#ffb631'],pumpkin:[.88,4.1,.112,'#ffa338'],cane:[.39,2.16,.079,'#74ffaf'],lily:[.145,.67,.16,'#fff5c5'],saw:[.44,1.94,.058,'#ff72a1']
};
export const findPlant=id=>flora.find(a=>a.id===id),findMob=id=>roster.find(a=>a.id===id);
export const lifeWords=['街坊试车','追车好手','狂飙园丁'];
export function initial(mode='tour',level=0,diff=1){return {mode,level,diff,hp:3,money:24,score:0,total:0,weak:0,combo:0,kit:['bell','bow','ice'],seeds:[0,0,0],item:'',elapsed:0,kills:0,checkpoint:0,best:0,record:0}}
export function zoneOf(save){return Math.floor(save.level/3)}
export function distanceTime(save){return save.mode==='dash'?35:[210,210,200][save.level%3]}
export function hasBoss(save){return save.mode==='dash'||save.level%3===2}
export const heartColor=['#baffbc','#ffe78a','#ffc097'];
export function draft(save){
 const offset=save.mode==='dash'?zoneOf(save)*3:save.level;
 return [items[(offset*3+2)%15],items[(offset*3+3)%15],items[(offset*3+4)%15]]
}
export function populate(save,clock,rnd,sequence){
 let z=zoneOf(save),leg=save.level%3;
 const short=save.mode==='dash',early=clock<32&&!short, pool=decks[z],available=early&&leg===0?pool.slice(0,2):pool;
 let count=1+Math.floor(rnd()*1.6+z*.21+leg*.21+save.diff*.33);
 const wave=Math.floor(5*clock/distanceTime(save));
 if(early&&!z&&!leg)count=sequence<2?1:2;
 if(wave===2||wave===4)count++;
 if(sequence%6===4)count=Math.max(1,count-1);
 count=Math.min(count,save.diff===0?4:5);
 let result=[];
 const order=[[-1,1,0,-.52,.52],[0,.82,-.82,.36,-.36],[1,.52,-.51,-1,0],[-.8,0,.8,.4,-.4]][(sequence+z+leg)%4];
 for(let i=0;i<count;i++){
  let id=available[Math.floor(rnd()*available.length)];
  if(i===0)id=early?pool[(sequence%2+Math.min(leg,1)*2)%4]:pool[(sequence+wave)%4];
  else if(z>0&&rnd()<.28)id=decks[Math.floor(rnd()*z)][(i+sequence)%4];
  if(result.some(e=>e.id===id))id=pool[(pool.indexOf(id)+1)%4];
  if(sequence===0&&save.level===0)id='skater';
  result.push({id,lane:order[i]*2.85,delay:i*(wave===3?.66:.31),depth:16+i*2+3*rnd()});
 }
 let delay=(5.6-z*.22-leg*.24-([0,.5,.9,-.25,.95][wave]||0))*(save.diff===0?1.24:save.diff===2?.85:1);
 if(early&&!z&&!leg)delay=4.35;
 else if(save.diff===1&&!short)delay*=1-.072*leg-.014*z;
 return {result,delay:delay+.5*rnd()}
}
