// Optional UI checks. Install playwright-core locally and have Chrome available.
const {chromium}=require('playwright-core');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const {readFile,unlink}=require('node:fs/promises');
const location=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
(async()=>{
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
  for(const [width,height] of [[1440,900],[390,844],[320,700],[768,1024]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',offline:true});
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('request',r=>{if(r.url().startsWith('http'))issues.push(r.url())});
    page.setDefaultTimeout(4000);
    const click=action=>page.locator('[data-do="'+action+'"]').first().click();
    const contains=async(selector,pattern)=>assert.match(await page.locator(selector).innerText(),pattern);
    const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Horizontal overflow at '+width);
    await page.goto(location);await page.evaluate(()=>document.fonts.ready);await fits();
    await contains('h1',/Same answer/);
    await click('about');await page.keyboard.press('Escape');await click('evidence');
    await contains('#insight',/separates/);
    await page.selectOption('#candidate','1');await contains('#insight',/same answer/);
    await page.locator('[data-i="1"]').click();await click('close');await click('next');
    await contains('.a0 .speech',/Equal/);await fits();await click('next');
    await contains('.a1',/Larger denominator/);await fits();
    await click('evidence');await contains('#panel',/5 answers/);await click('close');
    await click('next');await contains('.pair',/More cuts/);await fits();
    await click('previous');await click('replay');await click('practice');await fits();
    await click('skip');await click('undo');await contains('.status',/Question 1/);
    for(let i=0;i<5;i++){
      const numerators=await page.locator('.answers button').evaluateAll(nodes=>[nodes[0],nodes[2]].map(n=>Number(n.getAttribute('aria-label').split('/')[0])));
      const [a,b]=numerators;
      await page.keyboard.press(a===b?'2':a>b?'1':'3');
    }
    await contains('h1',/Count and size/);await fits();
    await click('cuts');await contains('#readout',/same size/);
    await click('test');await click('return');await click('test');
    await click('answer');await contains('#review',/Review practice/);await fits();
    const [download]=await Promise.all([page.waitForEvent('download'),click('export')]);
    const file=await download.path();const exportData=JSON.parse(await readFile(file,'utf8'));await unlink(file);
    assert.equal(exportData.evidence.length,5);assert.equal(exportData.suggestion,'top');
    await click('reset');for(let i=0;i<8;i++)await click('skip');
    await contains('.heading',/couldn’t find/);await fits();
    assert.deepEqual(issues,[]);await page.close();console.log('PASS offline, '+width+' × '+height);
  }
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
