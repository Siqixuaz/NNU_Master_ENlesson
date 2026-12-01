const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{}),downloadsPath:path.resolve('tmp/downloads')});
try{
const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.goto(pathToFileURL(path.resolve('dist/index.html')).href);await page.click('[data-stage="2"]');
assert.equal(await page.locator('.paper').count(),4);
const data=await page.evaluate(()=>QUESTIONS);
assert.equal(data.length,140);assert.equal(new Set(data.map(q=>q.id)).size,140);
for(const q of data){assert.ok(q.prompt.length>10);assert.ok(q.answer);assert.ok(q.explanation);assert.ok(!/评分标准|教师用卷|第 \d 页|参考译文/.test(q.prompt));if(q.type==='choice'){assert.equal(q.options.length,3);assert.ok(['A','B','C'].includes(q.answer));}}
await page.click('[data-paper="1"]');
await page.click('#submit');assert.equal(await page.locator('.answer-area').count(),0);
await page.click('[data-choice="A"]');await page.click('#submit');assert.match(await page.locator('#feedback').innerText(),/正确答案 B/);assert.equal(await page.locator('#wrong-count').innerText(),'1');
await page.click('#favorite');assert.equal(await page.locator('#fav-count').innerText(),'1');
await page.click('[data-view="wrong"]');assert.equal(await page.locator('.question-row').count(),1);
await page.click('[data-question="p1-1"]');await page.click('[data-choice="B"]');await page.click('#submit');assert.equal(await page.locator('#wrong-count').innerText(),'0');
await page.click('[data-view="home"]');await page.click('#translate');await page.fill('#draft','这是我的翻译练习。');await page.click('#submit');await page.selectOption('#grade','3');await page.click('#save-grade');assert.equal(await page.locator('#wrong-count').innerText(),'1');
await page.selectOption('#grade','5');await page.click('#save-grade');assert.equal(await page.locator('#wrong-count').innerText(),'0');
await page.reload();await page.click('[data-stage="2"]');await page.click('#continue');assert.equal(await page.locator('#draft').inputValue(),'这是我的翻译练习。');
await page.click('[data-view="bank"]');await page.selectOption('#paper-filter','4');await page.selectOption('#type-filter','汉译英翻译');assert.equal(await page.locator('.question-row').count(),2);await page.fill('#search','志愿者');assert.equal(await page.locator('.question-row').count(),1);
await page.click('#practice-filter');await page.fill('#draft','A community translation.');await page.click('#submit');await page.selectOption('#grade','4');await page.click('#save-grade');await page.click('#next');assert.match(await page.locator('#main').innerText(),/4 \/ 5 分/);
await page.click('[data-view="home"]');await page.click('#random');assert.equal(await page.locator('[data-index]').count(),10);assert.equal(await page.evaluate(()=>new Set(session.ids).size),10);
await page.click('[data-view="home"]');await page.screenshot({path:'tmp/home-desktop.png',fullPage:true});
await page.setViewportSize({width:390,height:844});await page.screenshot({path:'tmp/home-mobile.png',fullPage:true});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await page.click('[data-paper="4"]');await page.screenshot({path:'tmp/practice-mobile.png',fullPage:true});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await page.click('[data-view="home"]');const [download]=await Promise.all([page.waitForEvent('download'),page.click('#export')]);await download.saveAs('tmp/progress-backup.json');
await page.locator('#import').setInputFiles('tmp/progress-backup.json');assert.match(await page.locator('#toast').innerText(),/已合并导入/);
assert.deepEqual(errors,[]);console.log('PASS: 140-question integrity, grading, wrong-answer removal, favorites, translation scoring, draft persistence, filters, random uniqueness, result score, export/import, mobile overflow, and no browser errors.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
