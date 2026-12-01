const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 try{
  for(const timezoneId of ['Asia/Shanghai','America/Los_Angeles']){
   const page=await browser.newPage({timezoneId,viewport:{width:1440,height:1000}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.clock.install({time:new Date('2026-12-01T08:40:00+08:00')});
   await page.goto(pathToFileURL(path.resolve('dist/index.html')).href);await page.click('[data-stage="2"]');
   const values=()=>page.locator('.exam-clock strong').allTextContents();
   assert.deepEqual(await values(),['01','00','00','00']);
   await page.clock.runFor(1000);assert.deepEqual(await values(),['00','23','59','59']);
   await page.evaluate(()=>{const original=Date.now.bind(Date);window.clockReads=0;Date.now=()=>{window.clockReads++;window.lastClockRead=original();return window.lastClockRead;};});
   await page.clock.runFor(58000);assert.equal(await page.evaluate(()=>window.clockReads),0);assert.deepEqual(await values(),['00','23','59','01']);
   await page.clock.setSystemTime(new Date('2026-12-01T09:39:59+08:00'));
   await page.clock.runFor(1000);assert.equal(await page.evaluate(()=>window.clockReads),1);
   const shown=(await values()).map(Number);const shownSeconds=shown[0]*86400+shown[1]*3600+shown[2]*60+shown[3];
   assert.equal(shownSeconds,Math.ceil((Date.parse('2026-12-02T08:40:00+08:00')-await page.evaluate(()=>window.lastClockRead))/1000));
   await page.clock.setSystemTime(new Date('2026-12-01T10:00:00+08:00'));
   await page.click('[data-view="types"]');assert.equal(await page.locator('.exam-countdown').count(),1);
   assert.deepEqual(await values(),['00','22','40','00']);
   await page.click('[data-category="语法结构"][data-mode="ordered"]');assert.equal(await page.locator('.exam-countdown').count(),1);
   await page.click('#next');await page.click('#prev');
   const readsBefore=await page.evaluate(()=>window.clockReads);await page.clock.runFor(1000);assert.equal(await page.evaluate(()=>window.clockReads),readsBefore);assert.deepEqual(await values(),['00','22','39','59']);
   await page.clock.setSystemTime(new Date('2026-12-02T08:39:59.500+08:00'));await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
   assert.deepEqual(await values(),['00','00','00','01']);
   await page.clock.setSystemTime(new Date('2026-12-02T08:40:00+08:00'));await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   assert.deepEqual(await values(),['00','00','00','00']);assert.equal(await page.locator('#countdown-title').innerText(),'考试时间已到');
   await page.clock.setSystemTime(new Date('2026-12-03T08:40:00+08:00'));await page.clock.runFor(1000);assert.deepEqual(await values(),['00','00','00','00']);
   await page.clock.setSystemTime(new Date('2026-12-01T12:00:00+08:00'));await page.evaluate(()=>window.dispatchEvent(new Event('focus')));assert.deepEqual(await values(),['00','20','40','00']);
   await page.click('[data-view="home"]');
   assert.equal(await page.locator('.subtitle,.eyebrow,.course-label,.sidebar-note,.local-note,.exam-clock-note,footer,.panel.tip,.quick small').count(),0);
   if(timezoneId==='Asia/Shanghai'){
    assert.equal(await page.locator('.topbar .exam-countdown').count(),1);
    for(const width of [1920,1440,1280,1024,768,390,320]){
     await page.setViewportSize({width,height:844});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow at ${width}px`);
     await page.evaluate(()=>window.scrollTo(0,600));await page.clock.runFor(100);
     assert.ok(Math.abs((await page.locator('.topbar').boundingBox()).y)<1,`header not pinned at ${width}px`);
     const bounds=await page.evaluate(()=>{const a=document.querySelector('.exam-countdown').getBoundingClientRect(),b=document.querySelector('.topbar-actions').getBoundingClientRect();return {overlap:a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top};});
     assert.equal(bounds.overlap,false,`countdown overlaps controls at ${width}px`);
    }
    await page.setViewportSize({width:1440,height:1000});await page.evaluate(()=>window.scrollTo(0,0));await page.clock.runFor(100);
    await page.screenshot({path:'tmp/countdown-desktop.png',fullPage:true});
    for(const width of [390,320]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
    await page.setViewportSize({width:390,height:844});await page.screenshot({path:'tmp/countdown-mobile.png',fullPage:true});
   }
   assert.deepEqual(errors,[]);await page.close();
  }
  console.log('PASS: no system-clock reads on second ticks, minute calibration, navigation resync without duplicate ticks, fixed UTC+8 target in two timezones, deadline and expired clamp, focus/visibility resync, mobile layout.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
