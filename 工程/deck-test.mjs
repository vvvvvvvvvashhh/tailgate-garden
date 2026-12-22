import {chromium} from 'playwright-core';import {pathToFileURL} from 'node:url';import path from 'node:path';import {strict as assert} from 'node:assert';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await browser.newPage({viewport:{width:1320,height:940}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,100))});
 await p.goto(pathToFileURL(path.resolve('../兜风电台.html')).href);
 await p.click('[data-i="3"]',{timeout:3000});await p.waitForFunction(()=>document.querySelector('#status').innerText==='播放中',null,{timeout:4200});
 await p.waitForTimeout(1320);
 await p.screenshot({path:'arcade/album.png'});
 await p.click('#play');await p.keyboard.press('Digit1');await p.keyboard.press('Space');await p.keyboard.press('ArrowRight');await p.waitForTimeout(940);
 console.log(await p.locator('#track').innerText());await p.click('#mode');await p.click('#play');
 for(let i=0;i<22;i++)await p.locator('[data-note]').nth(i).click({timeout:2300});
 await p.setViewportSize({width:390,height:844});await p.screenshot({path:'arcade/album-mobile.png',fullPage:true});
 console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth),errors);
 assert(!errors.length)
}finally{await browser.close()}
