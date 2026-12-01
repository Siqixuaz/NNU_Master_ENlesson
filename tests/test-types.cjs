const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
try{
const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.goto(pathToFileURL(path.resolve('dist/index.html')).href);await page.click('[data-stage="2"]');
await page.click('#by-type');
assert.equal(await page.locator('.type-card').count(),6);
const categories=['词汇与术语','语法结构','英译汉选择','汉译英选择','英译汉翻译','汉译英翻译'];
for(const [i,category] of categories.entries()){
const count=[24,16,40,40,12,8][i];
await page.click(`[data-category="${category}"][data-mode="ordered"]`);
assert.equal(await page.locator('[data-index]').count(),count);
assert.equal(await page.evaluate(c=>session.ids.every(id=>Q.find(q=>q.id===id).category===c),category),true);
await page.click('#back');assert.equal(await page.locator('.type-card').count(),6);
}
await page.selectOption('#type-paper','2');
await page.click('[data-category="语法结构"][data-mode="random"]');
assert.equal(await page.locator('[data-index]').count(),4);
assert.equal(await page.evaluate(()=>session.ids.every(id=>Q.find(q=>q.id===id).paper===2&&Q.find(q=>q.id===id).category==='语法结构')&&new Set(session.ids).size===4),true);
const answer=await page.evaluate(()=>Q.find(q=>q.id===session.ids[session.index]).answer);
await page.click(`[data-choice="${answer==='A'?'B':'A'}"]`);await page.click('#submit');await page.click('#back');
const card=page.locator('.type-card').filter({has:page.locator('h2',{hasText:'语法结构'})});
assert.match(await card.innerText(),/已练 1 \/ 4/);assert.match(await card.innerText(),/待巩固 1/);
await card.locator('[data-mode="wrong"]').click();assert.equal(await page.locator('[data-index]').count(),1);
const right=await page.evaluate(()=>Q.find(q=>q.id===session.ids[session.index]).answer);await page.click(`[data-choice="${right}"]`);await page.click('#submit');await page.click('#back');assert.equal(await card.locator('[data-mode="wrong"]').isDisabled(),true);
await page.click('[data-category="汉译英翻译"][data-mode="ordered"]');await page.fill('#draft','My translation.');await page.click('#submit');await page.selectOption('#grade','5');await page.click('#save-grade');await page.click('#back');
await page.click('[data-category="汉译英翻译"][data-mode="ordered"]');assert.equal(await page.evaluate(()=>session.index),1);await page.click('#back');
await page.selectOption('#type-paper','all');await page.screenshot({path:'tmp/types-desktop.png',fullPage:true});
for(const width of [390,320]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
await page.setViewportSize({width:390,height:844});await page.screenshot({path:'tmp/types-mobile.png',fullPage:true});
await page.reload();await page.click('[data-stage="2"]');await page.click('[data-view="types"]');const translationCard=page.locator('.type-card').filter({has:page.locator('h2',{hasText:'汉译英翻译'})});assert.match(await translationCard.innerText(),/已练 1 \/ 8/);
assert.deepEqual(errors,[]);console.log('PASS: all six category scopes and counts, single-paper random scope, wrong-answer review and removal, shared progress, translation resume, persistence, return navigation, mobile layouts at 320/390px.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
