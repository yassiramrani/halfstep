const {chromium}=require(process.env.PW_PATH||'playwright')
const assert=require('node:assert/strict'),M=require('../model'),fs=require('node:fs')
const server=require('../server')()
const dir=__dirname+'/../docs/screens/'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port
 const browser=await chromium.launch({channel:'chrome'})
 const errors=[]
 try{
 const page=async(width,height)=>{
  const ctx=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500})
  ctx.on('page',p=>{p.setDefaultTimeout(6500);p.on('pageerror',e=>errors.push(e.message))})
  const p=await ctx.newPage()
  await p.goto(url)
  return p
 }
 const click=(p,a,k)=>p.click('[data-action="'+a+'"]'+(k==null?'':'[data-val="'+k+'"]'))
 const wait=(p,phase,n)=>p.waitForFunction(([phase,n])=>state?.phase===phase&&(n==null||state.received===n),[phase,n])
 const shot=async(p,name)=>{
  await p.evaluate(()=>document.fonts.ready)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflows')
  await p.screenshot({path:dir+name+'.png',fullPage:true})
  console.log(name)
 }
 const t=await page(1440,960),a=await page(390,844),b=await page(320,720)
 await shot(t,'home')
 await click(t,'create');await wait(t,'lobby')
 assert.equal(await t.locator('[data-action=advance]').count(),0);await a.fill('input','000000');await a.press('input','Enter');await a.getByText(/closed or expired/).waitFor();const code=await t.evaluate(()=>state.code)
 const [board]=await Promise.all([t.context().waitForEvent('page'),t.click('#info a')])
 await wait(board,'lobby')
 const pupils=[a,b]
 for(const p of pupils){await p.fill('input',code);await p.press('input','Enter');await wait(p,'lobby')}
 await b.reload();await wait(b,'lobby')
 await t.waitForFunction(()=>state.total===2)
 await shot(t,'room');await shot(a,'join')
 await click(t,'advance')
 for(let i=0;i<6;i++){
  await Promise.all(pupils.map(p=>p.waitForFunction(n=>state.phase==='question'&&state.round===n,i+1)))
  if(!i)await shot(a,'vote')
  const key=await a.evaluate(()=>state.q.key)
  const q=i===0?M.opening:M.bank.find(x=>x.key===key)
  assert(q)
  await Promise.all(pupils.map((p,j)=>click(p,'answer',q.p[j+1])))
  await wait(t,'question',2)
  if(!i){await wait(board,'question',2);assert.deepEqual(await board.evaluate(()=>state.choices),[0,0,2,0]);await shot(board,'projector')}
  await click(t,'advance');await wait(t,'review')
  if(!i)await shot(t,'recommend')
  if(i<5){await click(t,'balanced');await wait(t,'question')}
 }
 assert.deepEqual(await t.evaluate(()=>state.people.map(s=>s.rule)),['Larger numerator','Larger denominator'])
 await t.locator('aside summary').first().click();await shot(t,'groups')
 await wait(board,'review');assert.equal(await board.evaluate(()=>state.people),undefined)
 await click(t,'confirm')
 async function check(phase){
  for(const p of pupils){
   await wait(p,phase)
   const key=await p.evaluate(()=>state.q.key),q=M.bank.find(x=>x.key===key)
   await click(p,'answer',phase==='before'?q.p[1]:q.truth)
  }
  await wait(t,phase,2);await click(t,'advance')
 }
 await check('before')
 await Promise.all(pupils.map(p=>wait(p,'strips')))
 const [builder,matcher]=(await a.evaluate(()=>state.board.canBuild))?[a,b]:[b,a]
 await shot(builder,'build');await click(builder,'build',3)
 await click(matcher,'match',2);await matcher.getByText(/Try again/).waitFor();await shot(matcher,'retry')
 await click(matcher,'match',4);await builder.getByText('Same amount!').waitFor()
 await t.waitForFunction(()=>state.summary.matched===1)
 await shot(builder,'proof');await shot(t,'partners')
 await click(t,'advance');await check('after')
 await wait(t,'results');await wait(a,'results')
 await shot(t,'report');await shot(a,'feedback')
 const [dl]=await Promise.all([t.waitForEvent('download'),click(t,'export')])
 const report=JSON.parse(fs.readFileSync(await dl.path()))
 assert.equal(report.summary.paired,2);assert.equal(report.summary.after,2)
 assert.equal(report.rounds.length,6)
 console.log(report.summary)
 t.once('dialog',d=>d.accept());await click(t,'erase')
 await t.waitForSelector('#join');await a.waitForSelector('#join')
 await t.focus('[data-action=demo]');await t.keyboard.press('Enter');await wait(t,'lobby');await click(t,'advance');await wait(t,'question')
 await click(t,'replay');await wait(t,'question',6)
 assert.deepEqual(errors,[])
 console.log('PASS Chrome '+browser.version())
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())


