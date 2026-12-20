const test=require('node:test'),assert=require('node:assert/strict')
const {room,join,dispatch,snapshot}=require('../rooms'),M=require('../model'),{recommend}=require('../policy')
function start(n=2,demo=false){
 const r=room('123456',demo)
 const ids=Array.from({length:n},()=>join(r).id)
 const act=(action,id=r.owner,data={})=>dispatch(r,id,{action,seq:r.seq,...data})
 act('advance')
 return {r,ids,act,answer:(id,k)=>act('answer',id,{k})}
}
test('same opening choice, different predictions on follow-up',()=>{
 const {r,ids,act,answer}=start()
 assert.deepEqual(r.q.p.slice(1,3),[2,2])
 let v
 for(let i=0;i<6;i++){
  if(i===1)assert.notEqual(r.q.p[1],r.q.p[2])
  ids.forEach((id,j)=>answer(id,r.q.p[j+1]))
  v=act('advance')
  if(!i)assert(v.people.every(p=>p.rule==='Unresolved'))
  if(i<5)act('next',r.owner,{key:v.recs.balanced.q.key})
 }
 assert.equal(r.used.size,6)
 assert.deepEqual(v.people.map(s=>s.rule),['Larger numerator','Larger denominator'])
})
test('balanced maximizes the combined objective against exhaustive search',()=>{
 const histories=[1,1,2,3,4].map(i=>M.bank.slice(0,5).map(q=>({q,k:q.p[i]})))
 const used=new Set(histories[0].map(row=>row.q.key))
 const p=recommend(histories,used),states=histories.map(M.assess)
 for(const q of M.bank.filter(q=>!used.has(q.key))){
  const groups=new Map(),gs=states.map(s=>M.information(s.w,q))
  states.forEach((s,i)=>{const k=s.lead.weight<.5?'?':s.lead.id;groups.set(k,[...(groups.get(k)||[]),gs[i]])})
  const avg=x=>x.reduce((s,v)=>s+v,0)/x.length
  assert(avg(gs)<=p.mean.mean+1e-9)
  assert((avg(gs)+Math.min(...Array.from(groups.values(),avg)))/2<=p.balanced.balanced+1e-9)
 }
})
test('rejects duplicate, stale, late and invalid responses',()=>{
 const {r,ids,act,answer}=start()
 assert.throws(()=>join(r))
 assert.throws(()=>answer(ids[0],4))
 answer(ids[0],0)
 assert.throws(()=>answer(ids[0],1))
 act('advance')
 assert.throws(()=>act('answer',ids[1],{k:1,seq:1}))
 assert.throws(()=>act('next',r.owner,{key:r.q.key}))
})
test('role separation and room expiry',()=>{
 const {r,ids,act}=start()
 for(const id of [ids[0],r.screen]){
  const v=snapshot(r,id)
  assert(!v.people&&!v.screen&&!v.report&&!JSON.stringify(v).includes(ids[1]))
  assert.throws(()=>act('advance',id))
 }
 assert.throws(()=>act('answer',r.screen,{k:1}))
 assert.throws(()=>act('state','unknown'))
 r.expires=Date.now()-1
 assert.throws(()=>act('state'))
})
test('skips and no answer add no evidence',()=>{
 const {ids,act,answer}=start()
 answer(ids[0],null)
 const v=act('advance')
 assert.equal(v.received,1);assert.equal(v.choices[3],1)
 assert(v.people.every(s=>s.count===0&&s.rule==='Unresolved'))
})
test('partner roles, retries, solo fallback, matched denominator and aggregate only',()=>{
 const {r,ids:[a,b,c],act,answer}=start(3)
 act('advance');act('confirm')
 for(const s of r.people){
  assert(!r.used.has(s.pre.key)&&!r.used.has(s.post.key)&&s.pre.key!==s.post.key)
 }
 answer(a,r.people[0].pre.truth);answer(b,null);answer(c,2)
 act('advance')
 assert.throws(()=>act('build',b,{denom:3}))
 act('build',a,{denom:3});assert.throws(()=>act('match',a,{n:4}))
 assert.equal(act('match',b,{n:2}).board.match,null)
 assert.deepEqual(act('match',b,{n:4}).board.match,[4,6])
 act('build',c,{denom:2});act('match',c,{n:2})
 act('advance');answer(a,r.people[0].post.truth);answer(b,1)
 const v=act('advance')
 assert.deepEqual(v.summary,{learners:3,paired:1,missing:2,before:1,after:1,missingBefore:1,missingAfter:1,matched:2,pairs:2})
 assert(!JSON.stringify(v.report).includes(r.people[0].alias))
})
test('replay cap and full scripted class',()=>{
 const {r,act}=start(6,true)
 for(let i=1;i<=8;i++){
  act('replay');const v=act('advance')
  const next=()=>act('next',r.owner,{key:v.recs.mean.q.key,method:'mean'})
  if(i<8)next();else assert.throws(next)
 }
 act('confirm')
 for(let i=0;i<3;i++){act('replay');act('advance')}
 assert.equal(act('state').summary.matched,3)
})
test('HTTP isolation, erase and restricted static files',async t=>{
 const srv=require('../server')()
 await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));t.after(()=>srv.close())
 const url='http://127.0.0.1:'+srv.address().port
 const post=async d=>(await fetch(url+'/api',{method:'POST',body:JSON.stringify(d),headers:{'Content-Type':'application/json'}})).json()
 const {id,code}=await post({action:'create'})
 const guest=await post({action:'join',code})
 assert(guest.id&&guest.id!==id)
 assert((await post({action:'erase',code,id:guest.id})).error)
 assert.equal((await fetch(url+'/rooms.js')).status,404)
 assert.deepEqual(await post({action:'erase',code,id}),{})
 assert((await post({action:'state',code,id})).error)
})
