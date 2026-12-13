/* A paired, reproducible policy comparison, using simulated responses only. */
const M=require('../src/model');
const fs=require('node:fs'),path=require('node:path');
const seed=20261213, perRule=1000;
let x=seed;
function random() {
  x=(Math.imul(1664525,x)+1013904223)>>>0;
  return x/4294967296;
}
function session(strategy,draws,policy,slip){
  const rows=[];
  for(let t=0;t<M.limit;t++){
    let q=M.opening;
    if(t>0 && policy==='active') q=M.select(rows).q;
    if(t>0 && policy==='random'){
      const available=M.bank.filter(p=>!rows.some(r=>r.q.key===p.key));
      q=available[Math.floor(draws[t].choice*available.length)];
    }
    const k=strategy===5 ? Math.floor(3*draws[t].u) :
      (q.p[strategy]+(draws[t].u<slip/2?1:draws[t].u<slip?2:0))%3;
    rows.push({q,k});
    const state=M.assess(rows);
    if(state.done) return {label:state.certain?state.lead.i:null,n:rows.length};
  }
}
const results=[];
for(const [scenario,rules,slip] of [['stable',[0,1,2,3,4],.12],['noisier',[0,1,2,3,4],.25],['random answers',[5],null]]){
  const policies=['active','random'].map(policy=>({scenario,slip,policy,sessions:0,correct:0,wrong:0,abstained:0,questions:0}));
  for(const s of rules){
    for(let i=0;i<perRule;i++){
      const draws=Array.from({length:M.limit},()=>({choice:random(),u:random()}));
      for(const p of policies){
        const result=session(s,draws,p.policy,slip);
        p.sessions++;
        p.questions+=result.n;
        if(result.label===null) p.abstained++;
        else if(result.label===s) p.correct++;
        else p.wrong++;
      }
    }
  }
  for(const p of policies){
    p.meanQuestions=p.questions/p.sessions;
    p.recovery=p.scenario==='random answers'?null:p.correct/p.sessions;
    p.falseLabelRate=p.wrong/p.sessions;
    p.abstentionRate=p.abstained/p.sessions;
    results.push(p);
  }
}
console.table(results);
const output={notice:'Synthetic policy test only. No student observations or learning outcomes.',seed,perRule,
  threshold:M.threshold,minimumBF:M.minimumBF,limit:M.limit,pool:M.bank.length,results};
if(process.argv.includes('--write')) fs.writeFileSync(path.resolve(__dirname,'../docs/evaluation.json'),JSON.stringify(output,null,2)+'\n');
