const {randomBytes,randomInt}=require('node:crypto')
const M=require('./model'),{recommend}=require('./policy')
const token=()=>randomBytes(24).toString('hex')
const pair=q=>q&&({l:M.text(q.l),r:M.text(q.r),key:q.key})
const shown=v=>({q:pair(v.q),mean:v.mean,floor:v.floor,balanced:v.balanced})
const valid=(v,msg='Action unavailable')=>{if(!v)throw Error(msg)}
const alias=()=>['Maple','Otter','Coral','Finch','Moss','Lynx','Robin','Comet','Reed','Kiwi'][randomInt(10)]+' '+randomInt(10,100)
const score=rows=>M.assess(rows)
function evidence(s){
 const a=score(s.rows)
 return {alias:s.alias,rule:a.certain?a.lead.name:'Unresolved',count:a.count,top:a.ranked.slice(0,2).map(x=>[x.name,x.weight]),history:s.rows.map(({q,k})=>[pair(q),M.answerText(q,k)])}
}
function tally(r){
 const paired=r.people.filter(s=>s.before!=null&&s.after!=null)
 return {learners:r.people.length,paired:paired.length,missing:r.people.length-paired.length,
 before:paired.filter(s=>s.before===s.pre.truth).length,after:paired.filter(s=>s.after===s.post.truth).length,
 missingBefore:r.people.filter(s=>s.before==null).length,missingAfter:r.people.filter(s=>s.after==null).length,
 matched:r.pairs.filter(b=>b.match).length,pairs:r.pairs.length}
}
function checks(r,s,i){
 // Hold out equivalent fractions from the shared questions and common strip targets.
 const pool=M.bank.filter(q=>!r.used.has(q.key)&&q.truth===1&&q.l[1]>=4&&q.r[1]>=4&&q.key!=='3/4|6/8')
 const unequal=M.bank.filter(q=>!r.used.has(q.key)&&q.truth!==1&&q.l[1]>=4&&q.r[1]>=4&&q.p[1]!==q.truth); const equal=pool[i%pool.length],other=unequal[i%unequal.length]; const [pre,post]=i%2?[equal,other]:[other,equal]
 return {pre,post}
}
function room(code,synthetic=false,policy='balanced'){
 const r={code,synthetic,policy,owner:token(),screen:token(),expires:Date.now()+90*60000,people:[],phase:'lobby',round:0,seq:0,used:new Set(),pairs:[],log:[],answers:new Map()}
 return r
}
function join(r){
 valid(r.phase==='lobby','Joining has closed. Ask your teacher for the next room.')
 valid(r.people.length<48,'Room full')
 let name
 do{name=alias()}while(r.people.some(s=>s.alias===name))
 const s={alias:name,id:token(),rows:[]}
 r.people.push(s)
 return s
}
function ask(r,q,method){
 r.phase='question';r.q=q;r.round++;r.seq++;r.answers.clear();r.used.add(q.key)
 r.log.push({round:r.round,asked:pair(q),method})
 r.recs=null
}
function finishRound(r){
 for(const s of r.people)s.rows.push({q:r.q,k:r.answers.get(s)??null})
 r.recs=recommend(r.people.map(s=>s.rows),r.used)
 Object.assign(r.log.at(-1),{received:r.answers.size,choices:counts(r),mean:shown(r.recs.mean),balanced:shown(r.recs.balanced)})
 r.phase='review';r.seq++
}
function counts(r){return [0,1,2,null].map(k=>[...r.answers.values()].filter(x=>x===k).length)}
function advance(r,d){
 const {phase}=r
 if(phase==='lobby'){
  valid(r.people.length,'Waiting for a learner')
  return ask(r,M.opening,'opening')
 }
 if(phase==='question')return finishRound(r)
 if(phase==='review'){
  if(d.action==='next'){
   valid(r.round<M.limit)
   const pick=r.recs.items.find(x=>x.q.key===d.key)
   valid(pick,'Pick an unused comparison')
   return ask(r,pick.q,d.method==='mean'&&pick.q===r.recs.mean.q?'mean':pick.q===r.recs.balanced.q?'balanced':'teacher')
  }
  valid(d.action==='confirm','Confirm the groups first')
  const sorted=r.people.slice().sort((a,b)=>evidence(a).rule.localeCompare(evidence(b).rule))
  for(let i=0;i<sorted.length;i+=2){
   const a=sorted[i],b=sorted[i+1]||a,board={a,b,target:null,match:null,attempts:0}
   r.pairs.push(board);a.board=b.board=board
  }
  r.people.forEach((s,i)=>Object.assign(s,checks(r,s,i)))
  r.recs=null;r.phase='before'
 }else if(phase==='before'){r.phase='strips'}
 else if(phase==='strips'){r.phase='after'}
 else if(phase==='after'){r.phase='results'}
 else throw Error('Activity is complete')
 r.answers.clear();r.seq++
}
function interact(r,s,d){
 if(r.phase==='strips'){
  const b=s.board
  if(d.action==='build'){
   valid(s===b.a&&!b.target&&[2,3,4].includes(d.denom))
   b.target=[d.denom-1,d.denom]
  }else{
   valid(d.action==='match'&&s===b.b&&b.target&&!b.match)
   const [n,m]=b.target
   valid(Number.isInteger(d.n)&&d.n>0&&d.n<2*m)
   b.attempts++
   if(d.n*m===n*2*m)b.match=[d.n,2*m]
  }
  return
 }
 valid(d.action==='answer'&&['question','before','after'].includes(r.phase))
 valid([0,1,2,null].includes(d.k),'Invalid answer')
 valid(!r.answers.has(s),'Answer already saved')
 r.answers.set(s,d.k)
 if(r.phase!=='question')s[r.phase]=d.k
}
function snapshot(r,id){
 const owner=r.owner===id,screen=r.screen===id,s=r.people.find(x=>x.id===id)
 valid(owner||screen||s,'Session expired')
 const v={phase:r.phase,code:r.code,seq:r.seq,round:r.round,total:r.people.length,synthetic:r.synthetic,expires:r.expires}
 if(['question','review'].includes(r.phase))v.q=pair(r.q)
 if(s){
  Object.assign(v,{role:'student',alias:s.alias,sent:r.answers.has(s),choice:r.answers.get(s)})
  if(['before','after'].includes(r.phase))v.q=pair(s[r.phase==='before'?'pre':'post'])
  if(r.phase==='strips'){
   const b=s.board
   v.board={canBuild:s===b.a,canMatch:s===b.b,target:b.target,match:b.match,attempts:b.attempts}
  }
  if(r.phase==='results')v.results=[['Before',s.pre,s.before],['After',s.post,s.after]].map(([name,q,k])=>({name,q:pair(q),correct:M.answerText(q,q.truth),choice:M.answerText(q,k??null)}))
  return v
 }
 v.role=owner?'teacher':'projector'
 v.received=r.answers.size
 if(v.q)v.choices=counts(r)
 if(r.phase==='results'||r.phase==='strips')v.summary=tally(r)
 if(!owner)return v
 v.screen=r.screen
 v.people=r.people.map(s=>({...evidence(s),sent:r.answers.has(s)}))
 if(r.recs){
  const {mean,balanced,individual,items}=r.recs
  v.recs={mean:shown(mean),balanced:shown(balanced),options:items.map(shown)}
  v.people.forEach((x,i)=>x.alternative=pair(individual[i]))
 }
 if(r.phase==='strips')v.boards=r.pairs.map(b=>({names:[...new Set([b.a.alias,b.b.alias])],target:b.target,match:b.match,attempts:b.attempts}))
 if(r.phase==='results')v.report={synthetic:r.synthetic,summary:v.summary,rounds:r.log}
 return v
}
function dispatch(r,id,d){
 valid(r&&Date.now()<r.expires,'Room closed or expired')
 if(d.action==='state')return snapshot(r,id)
 valid(d.seq===r.seq,'Round changed. Refreshing…')
 if(id===r.owner){
  if(d.action==='replay'){
   valid(r.synthetic)
   const rules=[1,2,1,2,0,5]
   r.people.forEach((s,i)=>{
    if(r.phase==='strips'){
     if(s===s.board.a&&!s.board.target)interact(r,s,{action:'build',denom:3})
    }else if(!r.answers.has(s)){
     const q=r.phase==='question'?r.q:r.phase==='before'?s.pre:s.post
     valid(q&&['before','after','question'].includes(r.phase))
     interact(r,s,{action:'answer',k:r.phase==='after'?q.truth:q.p[rules[i]]})
    }
   })
   if(r.phase==='strips')for(const b of r.pairs)if(!b.match)interact(r,b.b,{action:'match',n:2*b.target[0]})
  }else{
   valid(['advance','next','confirm'].includes(d.action))
   advance(r,d)
  }
 }else{
  const s=r.people.find(x=>x.id===id)
  valid(s,'Only a room member can answer')
  interact(r,s,d)
 }
 return snapshot(r,id)
}
module.exports={room,join,dispatch,snapshot,tally}


