import {chromium} from 'playwright-core';
import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {districts,flora} from './catalog.js';
import {roster} from './roster.js';
import {decks} from './plan.js';
const root='../screenshots';mkdirSync(root,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const shots=[
 [100,0,['bell','bow','ice'],['shield','skater','cart','paper','mower']],
 [124,0,['citrus','pomegranate','dandelion'],['bale','stilts','basket','spring']],
 [144,0,['bulb','cane','whip'],['fridge','cart','horn','tape']],
 [161,1,['bell','lotus','trap'],['hose','ski','float','parasol']],
 [181,0,['citrus','capsule','vine'],['flag','drum','magic','kite']],
 [201,1,['bell','bow','ice'],['lantern','pots','arrows','wrench']]
];
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}});
 p.on('pageerror',e=>console.log(e.message.slice(0,200)));
 await p.goto(pathToFileURL(path.resolve('_test.html')).href+'?record');await p.waitForFunction(()=>window.done,null,{timeout:60000});
 for(let i=0;i<shots.length;i++){
  for(let boss of [false,true]){
   await p.evaluate(({i,boss,row})=>{
    const [s,seg,kit,types]=row,{play,initial,chase:a,step}=lab;
    const data=initial('single',i*3+(boss?2:seg),1);data.kit=kit;play(data);a.intro=0;a.next=999;a.nextBerry=999;a.nextSign=999;a.nextRound=999;
    a.s=boss?154:s;
    if(!boss){
     types.forEach((id,k)=>a.spawn(id,[-2.69,2.59,-.33,1.97,-2.46][k],[8.11,8.52,11.91,15.48,17.34][k]));
     a.attackX=864;a.attackY=364;
     for(let j=0;j<18;j++)step(1/60)
    }else{
     a.clock=a.cap;a.bossSpawn=true;a.boss=a.spawn('boss'+(i+1),0,13,true);a.bossAdds=8;
     a.attackX=740;a.attackY=397;
     for(let j=0;j<60;j++)step(1/60)
    }
   },{i,row:shots[i],boss});
   await p.screenshot({path:root+'/'+(i+1)+(boss?'B':'A')+'.jpg',type:'jpeg',quality:96});
  }
 }
 const names=shots.map(([s,seg,kit],i)=>[districts[i][0],roster[24+i].name,kit.map(id=>flora.find(r=>r.id===id).name).join('　·　')]);
 writeFileSync(root+'/看实机.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>车尾花园 · 实机相册</title>
 <style>body{margin:0;color:#ffe8ab;background:#0d2524;font:16px "Microsoft YaHei",sans-serif}main{display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:100dvh}img{display:block;max-width:100%;width:min(100%,153vh);box-shadow:0 8px 44px #041412;cursor:pointer}footer,header,nav{display:flex;gap:14px;align-items:center;justify-content:center;flex-wrap:wrap;margin:13px auto}button,a{background:#24433e;border:0;color:#fff0d6;text-decoration:none;padding:9px 14px;border-radius:11px;font:inherit;cursor:pointer}button.on,a{background:#ffd363;color:#32251c}footer{font-size:14px;color:#c1d9bc}strong{font-size:21px}@media(max-width:770px){button,a{font-size:13px;padding:7px}nav{gap:4px}}</style>
 <main><header><strong>车尾花园</strong><span>实机相册</span><a href="../开始游戏.html">上车</a><a href="五连击.jpg">五连击</a><a href="雨夜震退.jpg">雨夜震退</a><a href="../兜风电台.html">听原声</a><a href="../车尾花园_实机演示.mp4">看 40 秒实机</a></header><img id="still" alt="游戏实机截图"><nav></nav><footer></footer></main>
 <script>let d=${JSON.stringify(names)},n=0,b=false,nav=document.querySelector('nav');
 function draw(){document.querySelector('#still').src=(n+1)+(b?'B':'A')+'.jpg';nav.innerHTML=d.map((x,i)=>'<button class="'+(i===n?'on':'')+'" onclick="n='+i+';draw()">'+x[0]+'</button>').join('')+'<button onclick="b=!b;draw()">'+(b?'回到追车':'看首领')+'</button>';document.querySelector('footer').textContent=(b?d[n][1]+'　／　':'')+d[n][2]+'　　　← → 换街区　·　单击画面切换首领'}
 document.querySelector('#still').onclick=()=>{b=!b;draw()};window.onkeydown=e=>{if(e.key==='ArrowRight')n=(n+1)%6;else if(e.key==='ArrowLeft')n=(n+5)%6;else return;draw()};draw()</script></html>`)
}finally{await browser.close()}
