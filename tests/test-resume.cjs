const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});try{
const context=await browser.newContext();let p=await context.newPage();const url=pathToFileURL(path.resolve('dist/index.html')).href;
await p.goto(url);await p.click('[data-stage="2"]');
// Simulate the existing pre-fix record format from the user's screenshot.
await p.evaluate(()=>localStorage.setItem('translation-lab-v1',JSON.stringify({records:{'p1-21':{choice:'C',correct:true},'p1-22':{choice:'A',correct:false}},drafts:{},favorites:[],last:{ids:Q.filter(q=>q.category==='汉译英选择').map(q=>q.id),title:'汉译英选择 · 全部试卷',index:2}})));
await p.reload();await p.click('[data-stage="2"]');await p.click('[data-view="types"]');await p.click('[data-category="汉译英选择"][data-mode="ordered"]');
assert.equal(await p.locator('.navigator .done').count(),1);assert.equal(await p.locator('.navigator .wrong').count(),1);
await p.click('[data-index="1"]');assert.match(await p.locator('#feedback').innerText(),/正确答案/);assert.ok(await p.locator('[data-choice="A"]').isDisabled());
await p.click('[data-index="2"]');await p.click('[data-choice="B"]'); // not yet submitted
await p.close();p=await context.newPage();await p.goto(url);await p.click('[data-stage="2"]');await p.click('#continue');
assert.equal(await p.evaluate(()=>session.index),2);assert.equal(await p.locator('.navigator .done').count(),1);assert.equal(await p.locator('.navigator .wrong').count(),1);assert.ok(await p.locator('[data-choice="B"]').evaluate(el=>el.classList.contains('selected')));assert.equal(await p.locator('#submit').isDisabled(),false);
await p.click('#submit');const restoredResults=await p.evaluate(()=>Object.keys(session.results).length);assert.equal(restoredResults,3);
await p.click('#back');await p.click('#continue');assert.equal(await p.evaluate(()=>Object.keys(session.results).length),3);
// Fresh random runs must not silently include historic answers; resume keeps their exact order/results.
await p.click('[data-view="home"]');await p.click('#random');assert.equal(await p.evaluate(()=>Object.keys(session.results).length),0);
await p.click('[data-choice="A"]');await p.click('#submit');const randomIds=await p.evaluate(()=>session.ids);
await p.reload();await p.click('[data-stage="2"]');await p.click('#continue');assert.deepEqual(await p.evaluate(()=>session.ids),randomIds);assert.equal(await p.evaluate(()=>Object.keys(session.results).length),1);
// A new attempt on a completed type starts empty, without clearing cumulative records.
await p.evaluate(()=>{for(const q of Q.filter(q=>q.category==='词汇与术语'))state.records[q.id]={choice:q.answer,correct:true};save();});
await p.click('[data-view="types"]');await p.click('[data-category="词汇与术语"][data-mode="ordered"]');assert.equal(await p.evaluate(()=>Object.keys(session.results).length),0);
await p.click('#stage-switch');await p.click('[data-stage="1"]');assert.equal(await p.evaluate(()=>Object.keys(state.records).length),0);
await p.click('[data-paper="1"]');await p.click('[data-index="40"]');await p.fill('#draft','content');await p.click('#submit');await p.click('[data-index="41"]');await p.fill('#draft','unfinished');
await p.reload();await p.click('[data-stage="1"]');await p.click('#continue');assert.equal(await p.locator('#draft').inputValue(),'unfinished');await p.click('[data-index="40"]');assert.match(await p.locator('#feedback').innerText(),/回答正确/);assert.equal(await p.locator('#draft').inputValue(),'content');
await p.click('#stage-switch');await p.click('[data-stage="2"]');assert.ok(await p.evaluate(()=>Object.keys(state.records).length>0));
await context.close();console.log('PASS: legacy answer-card restoration, close/reopen, submitted answers, unsubmitted choices, navigation, random order/results, explicit fresh attempts, Stage 1 fill/draft persistence and stage isolation.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
