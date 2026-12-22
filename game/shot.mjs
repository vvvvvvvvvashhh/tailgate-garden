import {chromium} from 'playwright-core';import {pathToFileURL} from 'node:url';import path from 'node:path';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
const p=await browser.newPage({viewport:{width:+process.env.W||1280,height:Math.round((+process.env.W||1280)*9/16)}});p.on('console',m=>{if(m.type()==='error')console.log(m.type(),m.text().slice(0,800))});p.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));
await p.goto(pathToFileURL(path.resolve('../'+(process.env.GAME==='lab'?'game/_test':process.env.GAME?'开始游戏':'game/_preview')+'.html')).href+(process.env.SEARCH||''));await p.waitForFunction(()=>window.done,undefined,{timeout:20000});
if(process.env.ACTIONS)await eval('(async()=>{'+process.env.ACTIONS+'})()');
if(!process.env.GAME&&process.argv.length>2)await p.evaluate(a=>window.go(...a),process.argv.slice(2).map(Number));
await p.waitForTimeout(240);await p.screenshot({path:process.env.OUT||'check.png'});
}finally{await browser.close()}
