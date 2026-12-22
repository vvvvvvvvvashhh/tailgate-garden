import {chromium} from 'playwright-core';
import {roster} from './roster.js';
import {flora,items,districts} from './catalog.js';
import {roads} from './plan.js';
import {writeFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {strict as assert} from 'node:assert';
let browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
const page=await browser.newPage({viewport:{width:1500,height:970}});
await page.goto(pathToFileURL(path.resolve('_test.html')).href+'?record');
await page.waitForFunction(()=>window.done,null,{timeout:65000});
const thumbs=await page.evaluate(()=>lab.thumbnails);
assert.equal(Object.keys(thumbs).length,66);
const sections=['主武器','自动防守','产露植物','追兵','首领','随行道具'];
const list=[flora.slice(3,13),flora.slice(13),flora.slice(0,3),roster.slice(0,24),roster.slice(24),items];
const cards=list.map((group,k)=>'<section><h2>'+sections[k]+' <small>'+group.length+'</small></h2><div class="grid">'+group.map((o,i)=>'<article style="--hue:'+([38,105,55,177,18,215][k]+i*3)+'"><div class="badge">'+(o.chapter?districts[o.chapter-1][0]:o.cost?o.cost+' 滴':k===0?'中盆':k===1?'右盆':'左盆')+'</div><img alt="'+o.name+'" src="'+thumbs[o.id]+'"><div><h3>'+o.name+'</h3><strong>'+o.shape+'</strong><p>'+(o.action||o.desc)+'</p>'+(o.solution?'<p class="tip">'+o.solution+'</p>':'')+'</div></article>').join('')+'</div></section>').join('');
const trip='<section hidden><h2>环镇长途 <small>18</small></h2><div class="roads">'+roads.map(([id,name,s,h,b],i)=>'<article><img alt="" src="'+thumbs[roster.find(o=>o.id===roads[i][5].split(' ')[0]).id]+'"><div><strong>'+id+'　'+districts[Math.floor(i/3)][0]+'</strong><h3>'+name+'</h3><p>'+h+'</p></div></article>').join('')+'</div></section>';
const pageHTML=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>车尾花园 · 随车图鉴</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
*{box-sizing:border-box}body{margin:0;font:16px/1.62 "Microsoft YaHei",sans-serif;background:#faf5e7;color:#412c1b}
header{background:#11413e;color:#fff8da;border-bottom:6px solid #32261a}
main,header div,nav{max-width:1420px;margin:auto;padding:25px 4vw}
header div{display:flex;justify-content:space-between;gap:15px;align-items:center;padding-top:34px;padding-bottom:32px}
h1,h2,h3,p{margin:0}h1{font-size:clamp(24px,4vw,48px);letter-spacing:.05em;font-weight:900;line-height:1.22;transform:rotate(-2deg);text-shadow:0 4px #573113}h1 b{color:#fed450}header p{color:#d2e8c0;margin-top:12px;font-size:14px}
a,button{font:800 15px "Microsoft YaHei";padding:10px 15px;background:#fff4d4;border:2px solid #382913;box-shadow:0 3px #382913;border-radius:11px;color:#382913;text-decoration:none;cursor:pointer;white-space:nowrap}
a,button.on{background:#ffcd48}button:hover{transform:translateY(-1px)}button:last-child{margin-left:auto}
nav{display:flex;gap:9px;flex-wrap:wrap;position:sticky;top:0;background:#faf5e7f5;z-index:5;padding-block:16px}
main{padding-top:10px}h2{font-size:24px;color:#144a43;margin-bottom:13px}small{color:#96784b}
.grid,.roads{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(239px,1fr))}
article{border:1px solid #ddcca6;border-radius:20px;overflow:hidden;position:relative;box-shadow:0 3px #d4bf92;background:#fffdf6}
article img{display:block;height:164px;width:100%;object-fit:contain;padding:14px 0 6px;background:radial-gradient(ellipse at 51% 70%,#fff8de,hsl(var(--hue) 60% 79%))}
article div{padding:12px 19px 21px}article h3{font-size:21px;margin:0;line-height:1.42}strong{color:#8d5a2f;font-size:13px}article p{margin-top:6px;font-size:15px}article p.tip{color:#116553}
.badge{position:absolute;top:9px;left:9px;font-size:12px;color:#fff9d9;background:#244e47;border-radius:9px;padding:2px 9px;z-index:2}
body.ink .grid img{filter:brightness(0);background:transparent}body.ink article{background:#fffcf3}
.roads{grid-template-columns:repeat(auto-fit,minmax(min(370px,100%),1fr))}.roads article{display:flex;align-items:center;background:#fff8e1}
.roads article img{max-width:120px;background:none}footer{color:#715630;margin:38px auto;text-align:center;font-size:14px}
@media(max-width:640px){nav{position:static}header div{align-items:start;flex-direction:column}button,a{font-size:14px;padding:8px 12px}article{display:flex;align-items:center}article img{max-width:35%;height:100%;padding:33px 0 18px}article div{padding:16px 13px}article p{font-size:14px}}
</style>
<header><div><section-title><h1><b>车尾花园</b>　随车图鉴</h1><p>三盆植物，六个街区，六十六个独立条目。打开剪影可以只看造型。</p></section-title><a href="../开始游戏.html">上车出发　→</a></div></header>
<nav>${[...sections,'行车路线'].map((t,i)=>'<button class="'+(i===0?'on':'')+'">'+t+'</button>').join('')}<button id="ink">只看剪影</button></nav>
<main>${cards}${trip}<footer>车尾花园　／　回家大作战　 · 　模型预览取自游戏内的 Tripo 素材</footer></main>
<script>
let buttons=[...document.querySelectorAll('button')],sections=[...document.querySelectorAll('main section')];
const show=i=>{sections.forEach((s,k)=>{s.hidden=i!==k;buttons[k].classList.toggle('on',k===i)});document.querySelector('#ink').hidden=i===6;window.scrollTo(0,0)};
buttons.forEach((b,i)=>b.onclick=()=>{if(i===7){b.classList.toggle('on');b.textContent=document.body.classList.toggle('ink')?'恢复原色':'只看剪影'}else show(i)});show(0)
</script></html>`;
const filename='../车尾花园_设计/03_设计图鉴.html';
writeFileSync(filename,pageHTML);
await page.goto(pathToFileURL(path.resolve(filename)).href);
for(let i=0;i<7;i++){
 await page.locator('button').nth(i).click();if(i===0)await page.screenshot({path:'album.png'});
 if(i===3){await page.locator('#ink').click();await page.screenshot({path:'silhouettes.png'})}
 assert.equal(await page.locator('section:visible article').count(),[10,8,3,24,6,15,18][i])
}
console.log('Verified 66 portraits and 18 missions');
}finally{await browser.close()}
