const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{}),downloadsPath:path.resolve('tmp/downloads')});try{
const p=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(pathToFileURL(path.resolve('dist/index.html')).href);assert.ok(await p.locator('#stage-dialog').isVisible());await p.screenshot({path:'tmp/stage-selector.png',fullPage:true});
await p.click('[data-stage="1"]');assert.equal(await p.locator('.paper').count(),2);assert.equal(await p.evaluate(()=>Q.length),100);
const first=await p.evaluate(()=>Q);assert.equal(first.filter(q=>q.type==='fill').length,20);assert.equal(first.filter(q=>q.type==='choice').length,80);assert.equal(new Set(first.map(q=>q.id)).size,100);for(const q of first){assert.ok(q.answer);assert.ok(q.prompt.length>10);if(q.options)assert.equal(q.options.length,3);}
await p.click('[data-paper="1"]');assert.equal(await p.locator('[data-index]').count(),50);await p.click('[data-choice="A"]');await p.click('#submit');await p.click('#favorite');assert.equal(await p.locator('#wrong-count').innerText(),'1');
await p.click('[data-index="40"]');await p.fill('#draft',' MESSAGE ');await p.click('#submit');assert.match(await p.locator('#feedback').innerText(),/回答正确/);assert.equal(await p.locator('#grade').count(),0);
await p.click('[data-index="49"]');await p.fill('#draft','nope');await p.click('#submit');await p.click('#next');assert.match(await p.locator('.result-score').innerText(),/2\s*\/ 100/);
await p.click('[data-view="home"]');await p.click('#translate');assert.equal(await p.locator('[data-index]').count(),20);assert.ok(await p.locator('#draft').count());
await p.click('#stage-switch');await p.click('[data-stage="2"]');assert.equal(await p.locator('.paper').count(),4);assert.equal(await p.evaluate(()=>Q.length),140);assert.equal(await p.locator('#wrong-count').innerText(),'0');assert.equal(await p.locator('#fav-count').innerText(),'0');
await p.click('[data-paper="1"]');await p.click('[data-choice="B"]');await p.click('#submit');await p.click('#favorite');
await p.click('#stage-switch');await p.click('[data-stage="1"]');assert.equal(await p.locator('#wrong-count').innerText(),'2');assert.equal(await p.locator('#fav-count').innerText(),'1');assert.equal(await p.evaluate(()=>Object.keys(state.records).length),3);
await p.click('[data-view="types"]');assert.equal(await p.locator('.type-card').count(),2);await p.selectOption('#type-paper','2');await p.click('[data-category="填空题"][data-mode="random"]');assert.equal(await p.locator('[data-index]').count(),10);assert.equal(await p.evaluate(()=>session.ids.every(id=>id.startsWith('s1-p2-'))),true);
await p.click('[data-view="bank"]');await p.selectOption('#paper-filter','2');await p.selectOption('#type-filter','填空题');assert.equal(await p.locator('.question-row').count(),10);
await p.reload();assert.ok(await p.locator('#stage-dialog').isVisible());await p.click('[data-stage="1"]');assert.equal(await p.locator('#wrong-count').innerText(),'2');
await p.setViewportSize({width:390,height:844});await p.screenshot({path:'tmp/stage1-mobile.png',fullPage:true});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
const [download]=await Promise.all([p.waitForEvent('download'),p.click('#export')]);await download.saveAs('tmp/stage1-progress.json');await p.click('#stage-switch');await p.click('[data-stage="2"]');await p.locator('#import').setInputFiles('tmp/stage1-progress.json');await p.waitForFunction(()=>document.querySelector('#toast').textContent.includes('对应阶段'));assert.equal(await p.evaluate(()=>Object.keys(state.records).length),1);
assert.deepEqual(errors,[]);console.log('PASS: selector on every open, 100 Stage 1 questions, choice/fill scoring and alternatives, 2-point score, random/filter/type isolation, independent records and favorites, persistence, cross-stage import rejection, mobile layout, unchanged Stage 2.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
