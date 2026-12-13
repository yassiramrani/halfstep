const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../src/model');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' != '+b);

function run(strategy,first=M.opening) {
  const rows=[];
  while(!M.assess(rows).done){
    const q=rows.length ? M.select(rows).q : first;
    rows.push({q,k:strategy===null?null:q.p[strategy]});
  }
  return rows;
}
test('All 990 unique proper-fraction pairs have correct answers and normalized likelihoods',()=>{
  assert.equal(M.bank.length,990);
  assert.equal(new Set(M.bank.map(q=>q.key)).size,990);
  for(const q of M.bank){
    const l=q.l[0]/q.l[1],r=q.r[0]/q.r[1];
    assert.equal(q.truth,l===r?1:l>r?0:2);
    for(let s=0;s<M.strategies.length;s++) close(q.likelihood.reduce((a,k)=>a+k[s],0),1);
  }
});
test('A common wrong answer leaves the two leading strategies tied',()=>{
  const q=M.opening, k=q.p[1], rows=[{q,k}];
  assert.equal(k,q.p[2]);assert.notEqual(k,q.truth);
  const w=M.posterior(rows);
  close(w[1],w[2]);close(w.reduce((x,y)=>x+y),1);
  assert.equal(M.assess(rows).certain,false);
  const next=M.select(rows);
  assert.equal(next.q.key,'1/2|1/3');
  assert.notEqual(next.q.p[1],next.q.p[2]);
  assert.ok(next.bits>M.information(w,M.item(1,4,2,5)));
  assert.ok(M.bank.every(item=>M.information(w,item)<=next.bits+1e-9));
});
test('Optimal question depends on the actual choice',()=>{
  const q=M.opening;
  assert.notEqual(M.select([{q,k:0}]).q.key,M.select([{q,k:2}]).q.key);
});
test('Mutual information equals the explicit expected reduction in posterior entropy',()=>{
  const w=M.update(M.prior,M.opening,0);
  for(const q of M.bank){
    const expected=q.likelihood.reduce((s,row,k)=>{
      const probability=row.reduce((x,v,i)=>x+v*w[i],0);
      return s+probability*M.entropy(M.update(w,q,k));
    },0);
    close(M.entropy(w)-expected,M.information(w,q));
  }
});
test('Each stable rule is recovered and the next exercise challenges it with a new pair',()=>{
  for(const opener of [M.opening,M.item(3,4,4,7),M.item(2,5,1,2),M.item(4,9,3,5),M.item(5,8,2,3),M.item(4,5,6,9)]){
    for(let id=0;id<5;id++){
      const rows=run(id,opener), state=M.assess(rows);
      assert.equal(state.lead.i,id); assert.ok(state.certain);
      assert.ok(rows.length>=5 && rows.length<=M.limit);
      assert.ok(state.bf>=M.minimumBF);
      const {lesson,example,test}=M.lessonFor(rows);
      assert.equal(lesson,id);
      assert.equal(new Set([...rows.map(r=>r.q.key),example.key,test.key]).size,rows.length+2);
      if(id){assert.notEqual(example.p[id],example.truth);assert.notEqual(test.p[id],test.truth)}
      else {assert.equal(example.truth,1);assert.equal(test.truth,1)}
    }
  }
});
test('Three matching answers alone cannot trigger a label despite high model weight',()=>{
  const a=M.assess(run(1).slice(0,3));
  assert.ok(a.lead.weight>.9);assert.ok(a.bf<100);assert.equal(a.certain,false);
});
test('A skip leaves belief unchanged, avoids repeats and the sequence ends without a label',()=>{
  const r=run(null);
  assert.equal(r.length,M.limit);assert.equal(new Set(r.map(x=>x.q.key)).size,r.length);
  assert.deepEqual(M.posterior(r),M.prior);
  assert.equal(M.assess(r).certain,false);assert.equal(M.lessonFor(r).lesson,5);
  assert.ok(M.lessonFor(r).test);
  assert.equal(M.evidence(r)[0].choice,'Skipped');
});
test('A malformed answer cannot corrupt the posterior',()=>{
  assert.throws(()=>M.update(M.prior,M.opening,3),RangeError);
});
test('Every simulation policy partitions its sessions, including abstentions',()=>{
  const data=require('../docs/evaluation.json');
  assert.equal(M.minimumBF,data.minimumBF);
  for(const row of data.results){
    assert.equal(row.correct+row.wrong+row.abstained,row.sessions);
    close(row.questions/row.sessions,row.meanQuestions);
    if(row.scenario==='random answers') assert.ok(row.falseLabelRate<.06);
  }
});
