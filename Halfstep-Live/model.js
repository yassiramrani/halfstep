/* Shared by the offline app, Node tests and simulations. Each item has three possible answers.
   0 = left, 1 = equal, 2 = right. A skip is null and contributes no evidence. */
(function (scope) {
  'use strict';
  const compare = (a, b) => a > b ? 0 : a < b ? 2 : 1;
  const strategies = [
    ['value', 'Fraction size', 'Compares the actual amounts.', (a,b,c,d) => compare(a*d,c*b)],
    ['top', 'Larger numerator', 'Chooses the bigger top number. Matching tops count as equal.', (a,b,c) => compare(a,c)],
    ['bottom', 'Larger denominator', 'Chooses the bigger bottom number. Matching bottoms count as equal.', (a,b,c,d) => compare(b,d)],
    ['small', 'Smaller denominator', 'Chooses the smaller bottom number, even if the top numbers differ.', (a,b,c,d) => compare(d,b)],
    ['gap', 'Fewer missing pieces', 'Compares the number of pieces missing from a whole, regardless of size.', (a,b,c,d) => compare(d-c,b-a)],
    ['mixed', 'Unpredictable choices', 'Gives each answer equal weight.', () => null]
  ].map(([id, name, description, predict], i) => ({id, name, description, predict, i}));
  const noise = 0.12, prior = [.18,.18,.18,.18,.18,.10];
  const limit = 8, threshold = .90, minimumBF = 100;
  const text = ([n,d]) => n+'/'+d;
  const answerText = (q,k) => k === null ? 'Skipped' : k === 1 ? 'Equal' : text(k===0 ? q.l : q.r);
  function item(a,b,c,d) {
    const l = [a,b], r = [c,d], p = strategies.map(s => s.predict(a,b,c,d));
    const key = [text(l),text(r)].sort().join('|');
    const likelihood = [0,1,2].map(k => p.map(v => v===null ? 1/3 : k===v ? 1-noise : noise/2));
    return {l,r,key,p,likelihood,truth:p[0],cost:b+d+Math.abs(b-d)*0.25};
  }
  const opening = item(2,3,3,8);
  function bankFor(maxD) {
    const fractions = [], result = [];
    for (let b=2;b<=maxD;b++) for(let a=1;a<b;a++) fractions.push([a,b]);
    for(let i=0;i<fractions.length;i++) for(let j=i+1;j<fractions.length;j++){
      const x=fractions[i],y=fractions[j];
      result.push((i*37+j*17)%7<3 ? item(...x,...y) : item(...y,...x));
    }
    return result.sort((a,b)=>a.cost-b.cost);
  }
  const bank = bankFor(10);
  function update(weights,q,k) {
    if(k===null) return weights.slice();
    if(![0,1,2].includes(k)) throw new RangeError('Unexpected answer');
    const w = weights.map((v,i)=>v*q.likelihood[k][i]);
    const total = w.reduce((a,b)=>a+b);
    return w.map(x=>x/total);
  }
  const posterior = rows => rows.reduce((w,{q,k})=>update(w,q,k), prior.slice());
  const entropy = p => -p.reduce((s,x)=>s+(x ? x*Math.log2(x) : 0),0);
  const hRule = entropy([1-noise,noise/2,noise/2]);
  // Mutual information I(strategy; response) = H(response) - E[H(response | strategy)].
  // The final model is uniform. All other likelihoods permute the same three values.
  function information(w,q) {
    const pred = [w[5]/3,w[5]/3,w[5]/3];
    for(let i=0;i<5;i++){
      for(let k=0;k<3;k++) pred[k]+=w[i]*q.likelihood[k][i];
    }
    return Math.max(0,entropy(pred)-(1-w[5])*hRule-w[5]*Math.log2(3));
  }
  const rank = w => strategies.map(s=>({...s, weight:w[s.i]})).sort((a,b)=>b.weight-a.weight);
  function assess(rows) {
    const w = posterior(rows), ranked = rank(w), lead = ranked[0];
    const count = rows.filter(r=>r.k!==null).length;
    // Posterior odds / prior odds = evidence for this rule against uniform guesses.
    const bf = (lead.weight / w[5]) / (prior[lead.i] / prior[5]);
    const certain = lead.i!==5 && lead.weight>=threshold && bf>=minimumBF;
    return {w,ranked,lead,bf,certain,count,done:certain||rows.length>=limit,lesson:certain?lead.i:5};
  }
  function select(rows, pool=bank) {
    const w=posterior(rows), used=new Set(rows.map(r=>r.q.key));
    let best=null, bits=-1;
    for(const q of pool){
      if(used.has(q.key)) continue;
      const gain=information(w,q);
      if(gain>bits+1e-10) { best=q; bits=gain; }
    }
    if(!best) throw new Error('No unused comparisons');
    return {q:best,bits};
  }
  // Choose an example that exposes the rule's limits, then hold out a different comparison.
  function lessonFor(rows) {
    const {lesson}=assess(rows), used=new Set(rows.map(r=>r.q.key));
    const candidates=bank.filter(q=>!used.has(q.key) && q.l[1]<=8 && q.r[1]<=8);
    const sameTop=q=>q.l[0]===q.r[0], sameBottom=q=>q.l[1]===q.r[1];
    const good = [
      q=>q.truth===1,
      q=>sameTop(q) && q.l[0]>1,
      q=>sameTop(q) && q.l[0]===1,
      q=>q.p[3]!==q.truth && !sameTop(q) && !sameBottom(q) && q.truth!==1,
      q=>q.p[4]===1 && q.truth!==1,
      q=>sameBottom(q)
    ][lesson];
    const example=candidates.find(good) || candidates.find(q=>q.p[lesson]!==q.truth) || candidates[0];
    const test=bank.find(q=>!used.has(q.key) && q.key!==example.key &&
      ![text(q.l),text(q.r)].some(t=>t===text(example.l)||t===text(example.r)) &&
      (lesson===0 ? q.truth===1 : lesson===5 ? q.truth!==1 && !sameBottom(q) :
        q.p[lesson]!==q.truth && q.truth!==1 && (lesson===4 || q.p[lesson]!==1)));
    return {lesson,example,test};
  }
  function evidence(rows) {
    return rows.map(({q,k},i)=>{
      const prev=posterior(rows.slice(0,i)), after=update(prev,q,k);
      return {left:text(q.l),right:text(q.r),choice:answerText(q,k),correct:answerText(q,q.truth),
        informationBits:information(prev,q),weights:Object.fromEntries(strategies.map(s=>[s.id,after[s.i]]))};
    });
  }
  const api={compare,strategies,noise,prior,limit,threshold,minimumBF,text,answerText,item,opening,bank,bankFor,
    update,posterior,entropy,information,rank,assess,select,lessonFor,evidence};
  if(typeof module==='object') module.exports=api;
  else scope.Halfstep=api;
})(globalThis);
