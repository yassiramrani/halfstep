const $=sel=>document.querySelector(sel), app=$('#app')
let session=JSON.parse(sessionStorage.getItem('halfstep')||'null'),state,last='',busy=false,timer,errorTimer
const phase={lobby:'Waiting room',question:'Class question',review:'Evidence review',before:'First check',strips:'Partner studio',after:'Fresh check',results:'Class report'}
const btn=(label,action,value='',cls='')=>`<button class="${cls}" data-action="${action}" data-val="${value}">${label}</button>`
const frac=v=>`<span class="frac"><b>${v.split('/')[0]}</b><b>${v.split('/')[1]}</b></span>`
const pair=q=>q.l+' or '+q.r
const tag=s=>'<div class="tag">'+s+'</div>'
const strip=([n,m],kind='')=>`<div class="strip ${kind}">${Array.from({length:m},(_,i)=>'<i class="'+(i<n?'paint':'')+'"></i>').join('')}</div>`
const tell=msg=>{clearTimeout(errorTimer);$('#note').textContent=msg;errorTimer=setTimeout(()=>$('#note').textContent='',4500)}
function home(){
 $('#info').textContent='Fraction studio'
 app.innerHTML=`<div class="welcome"><div>${tag('Live classroom · Ages 8+')}<h1>Same answer.<br><span>Different thinking.</span></h1><p>Find out why two learners chose the same fraction. Ask one question together, then build a shared proof.</p>
 <div class="buttons">${btn('Create a room','create','','primary')}${btn('Try a simulated class','demo')}</div></div>
 <div class="art">${Art.marks}<div class="speech">${frac('2/3')}<small>or</small>${frac('3/8')}<strong>?</strong></div><div class="friends">${Art.friend(0)}${Art.friend(1)}</div></div></div>
 <form id="join"><div><h2>Joining a class?</h2><p>Use the six digits on the board. No names needed.</p></div><input aria-label="Room code" placeholder="Room code" inputmode="numeric" maxlength="6" required pattern="[0-9]{6}"><button class="primary">Join room →</button></form>
 <footer>Teacher-led activity · Rooms expire after 90 minutes · No student accounts</footer>`
 $('#join').onsubmit=e=>{e.preventDefault();send({action:'join',code:$('input').value})}
}
function choices(v,interactive){
 const items=[v.q.l,'Equal',v.q.r]
 return '<div class="choices">'+items.map((s,i)=>{
  const t=i===1?'<b>Equal</b>':frac(s)
  return interactive?btn(t,'answer',i,'option'):`<div class="option">${t}<small>${v.choices[i]} vote${v.choices[i]===1?'':'s'}</small></div>`
 }).join('')+'</div>'
}
function student(v){
 const box=(title,body)=>`<div class="panel centered">${tag(v.alias+' · '+phase[v.phase])}<h1>${title}</h1>${body}</div>`
 if(v.phase==='lobby')return box('You’re in!',Art.friend(0)+'<p>Remember your nickname. The first pair will appear here.</p>')
 if(v.phase==='review'||v.sent)return box(v.sent?'Response saved':'Check the board',Art.friend(1)+'<p>What made you choose? Keep your idea in mind for the discussion.</p>')
 if(v.phase==='results')return box('Compare your checks',v.results.map(x=>`<h3>${x.name} · ${pair(x.q)}</h3><p>You chose ${x.choice}. The answer is ${x.correct}.</p>`).join('')+'<p>Explain one comparison using equal-size pieces.</p>')
 if(v.phase!=='strips')return box('Which is larger?',choices(v,true)+btn('Skip this one','answer','skip','plain')+'<p>Choose Equal if they cover the same amount.</p>')
 const b=v.board
 if(!b.target)return box(b.canBuild?'Build the first strip':'Your partner is building',b.canBuild?'<p>Choose a partition. Leave one piece empty.</p>'+[2,3,4].map(m=>btn(strip([m-1,m])+(m-1)+'/'+m,'build',m,'build')).join(''):'<p>When the strip arrives, you’ll match it with smaller pieces.</p>')
 const [n,m]=b.target
 let top=strip(b.target)+'<h3>'+n+'/'+m+'</h3>'
 if(b.match)return box('Same amount!',top+strip(b.match,'gold')+`<h3>${2*n}/${2*m}</h3><p>Each piece became two smaller pieces. The shaded length stayed the same. Why did both numbers double?</p>`)
 return box(b.canMatch?'Match this amount':'Can you explain it?',top+(b.canMatch?'<p>How many of '+2*m+' pieces cover the same length?</p>'+strip([0,2*m],'gold')+'<div class="buttons">'+Array.from({length:2*m-1},(_,i)=>btn(i+1,'match',i+1)).join('')+'</div>'+(b.attempts?'<p>Try again. Count two small pieces for each shaded piece.</p>':''):'<p>Your partner is matching the strip. Tell them how the size of one piece changes.</p>'))
}
function groups(v){
 const rules=[...new Set(v.people.map(x=>x.rule))]
 return '<h2>Working groups</h2><p>Private suggestions only. Ask learners to explain before acting.</p>'+rules.map(rule=>`<h3>${rule}</h3>`+v.people.filter(x=>x.rule===rule).map(s=>`<details><summary>${s.alias} · ${s.count} answers</summary>${s.top.map(([k,w])=>'<p>'+k+' · '+(100*w).toFixed(1)+'%</p>').join('')}${s.history.map(([q,k])=>'<div>'+pair(q)+' → '+k+'</div>').join('')}${s.alternative?'<p>Individual probe · '+pair(s.alternative)+'</p>':''}</details>`).join('')).join('')
}
function review(v){
 const r=v.recs
 return `<h2>Which pair next?</h2><p>Balanced gives equal weight to the class mean and the lowest group average. Higher expected information means more chance to separate explanations.</p>`+
 (v.round<8?['balanced','mean'].map(k=>`<div class="pick"><div><b>${k==='mean'?'Class mean':'Balanced'} · ${pair(r[k].q)}</b><p>Mean ${r[k].mean.toFixed(3)} bits · Lowest group ${r[k].floor.toFixed(3)} bits</p></div>${btn('Ask '+k,k,r[k].q.key,k==='balanced'?'primary':'')}</div>`).join('')+
 `<details><summary>Override the recommendation</summary><p>One unused example per prediction pattern.</p><select aria-label="Choose pair">${r.options.map(o=>'<option value="'+o.q.key+'">'+pair(o.q)+'</option>').join('')}</select>${btn('Ask selected','custom')}</details>`:'<p>Eight questions complete. Move to the lesson.</p>')+
 '<p>Confirm to pair neighboring learners by suggested rule. An odd learner gets both roles. You can start with unresolved evidence.</p>'+btn('Confirm groups & start checks','confirm','','primary')
}
function dashboard(v){
 const owner=v.role==='teacher',r=v.summary
 let content='',side='',action='',heading=phase[v.phase]
 if(v.phase==='lobby'){
  heading='Room '+v.code
  content=(v.synthetic?'<h2>Six simulated learners</h2><p>Use Play responses during each activity. Five follow fixed rules and one skips. The final checks are scripted.</p>':'<p>Open this address on the same network and enter the room code.</p><h2>'+location.origin+'</h2>')+Art.friend(0)
  side=owner&&'<h2>'+v.total+' joined</h2>'+v.people?.map(s=>'<div class="name">'+s.alias+'</div>').join('')
  action=v.total?btn('Start first question','advance','','primary'):'<p>Waiting for learners…</p>'
 }else if(v.q){
  heading='Which is larger?'
  content=choices(v,false)+'<p>'+v.received+' of '+v.total+' responded · '+v.choices[3]+' skipped</p>'
  side=owner?groups(v):''
  action=v.phase==='review'&&owner?review(v):btn('Review answers','advance','','primary')
 }else if(v.phase==='strips'){
  heading='Make the lengths match'
  content='<p>One partner builds. The other doubles the number of pieces without changing the shaded length.</p><h2>'+r.matched+' of '+r.pairs+' boards matched</h2>'
  if(owner)side='<h2>Partner boards</h2>'+v.boards.map(b=>'<h3>'+b.names.join(' + ')+'</h3>'+(b.target?strip(b.target)+strip(b.match||[0,b.target[1]*2],'gold')+'<p>'+(b.match?'Matched':'Matching')+' · '+b.attempts+' tries</p>':'Choosing a partition')).join('')
  action=btn('Start fresh check','advance','','primary')
 }else if(v.phase==='results'){
  heading='What changed?'
  content=`<div class="numbers"><div>Before<b>${r.before} / ${r.paired}</b></div><div>After<b>${r.after} / ${r.paired}</b></div></div><p>Correct among ${r.paired} learners with both answers. ${r.missing} unpaired. Missing before: ${r.missingBefore}. Missing after: ${r.missingAfter}.</p><p>Different questions, one attempt each. This cannot establish learning.</p>`
  action=btn('Download aggregate JSON','export','','primary')
  side='<h2>Talk it through</h2><p>How did splitting the pieces help you compare the amounts?</p><h3>'+r.matched+' of '+r.pairs+' boards matched</h3>'
 }else{
  heading=v.phase==='before'?'Think on your own':'One more comparison'
  content='<p>Answer on your device. No hints or discussion yet.</p><h2>'+v.received+' of '+v.total+' responded</h2>'+Art.friend(1)
  action=btn(v.phase==='before'?'Open partner studio':'Show paired results','advance','','primary')
  if(owner)side='<h2>Response check</h2>'+v.people.map(s=>'<p>'+s.alias+' · '+(s.sent?'Saved':'Waiting')+'</p>').join('')
 }
 const replay=v.synthetic&&['question','before','after','strips'].includes(v.phase)?btn('Play responses','replay'):''
 return `<div class="${owner?'layout':'project'}"><div><div class="panel centered">${tag(phase[v.phase]+(v.q?' · Round '+v.round:''))}<h1>${heading}</h1>${content}</div>${owner?'<div class="panel controls">'+replay+action+'</div>':''}</div>${owner?'<aside class="panel">'+side+'</aside>':''}</div>`
}
function render(v){
 const hash=JSON.stringify(v)
 if(hash===last)return
 last=hash;state=v
 const open=[...document.querySelectorAll('details[open] summary')].map(x=>x.textContent)
 const focus=document.activeElement?.dataset?.action
 $('#info').innerHTML=(v.synthetic?'<b class="badge">Simulation</b> ':'')+'Room '+v.code+' · '+v.total+' joined '+(v.role==='teacher'?'<a href="#screen/'+v.code+'/'+v.screen+'" target="_blank" rel="noopener">Projector ↗</a>'+btn('Erase room','erase','','plain'):btn('Leave','leave','','plain'))
 app.innerHTML=v.role==='student'?student(v):dashboard(v)
 document.querySelectorAll('details').forEach(d=>d.open=open.includes(d.querySelector('summary').textContent))
 if(focus)document.querySelector('[data-action="'+focus+'"]')?.focus({preventScroll:true})
}
function leave(){session=null;last='';state=null;sessionStorage.removeItem('halfstep');history.replaceState(null,'','/');home()}
async function send(d){
 if(busy){if(d.action!=='state'){const seq=state?.seq;setTimeout(()=>{if(session&&state?.seq===seq)send(d)},80)}return}
 busy=true
 const prior=session
 try{
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...session,seq:state?.seq,...d}),signal:AbortSignal.timeout(6000)})
  const v=await res.json()
  if(prior!==session)return
  if(v.error){
   if(/expired/.test(v.error)&&session)leave()
   tell(v.error);return
  }
  if(d.action==='erase')return leave()
  if(v.id){tell('');session={code:v.code,id:v.id};sessionStorage.setItem('halfstep',JSON.stringify(session));delete v.id}
  if(v.phase!==state?.phase)window.scrollTo(0,0)
  render(v)
 }catch{tell('Connection interrupted. Check the room before retrying.')}
 finally{busy=false}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]')
 if(!b)return
 const {action:a,val}=b.dataset
 if(a==='leave')return leave()
 if(a==='erase'&&!confirm('Erase the room and all its responses?'))return
 if(a==='export'){
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(state.report,null,2)],{type:'application/json'}));link.download='halfstep-'+(state.synthetic?'simulation':'aggregate')+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);return
 }
 if(a==='demo'||a==='create')return send({action:'create',demo:a==='demo'})
 if(['balanced','mean','custom'].includes(a))return send({action:'next',method:a,key:a==='custom'?$('select').value:val})
 if(a==='advance'&&state.phase!=='lobby'&&
 (state.phase==='strips'?state.summary.matched<state.summary.pairs:state.received<state.total)&&!confirm('Some responses are missing. Continue anyway?'))return
 send({action:a,k:val==='skip'?null:Number(val),denom:Number(val),n:Number(val)})
})
if(location.hash.startsWith('#screen/')){
 const [,code,id]=location.hash.split('/')
 session={code,id};sessionStorage.setItem('halfstep',JSON.stringify(session));history.replaceState(null,'','/')
}
if(session)send({action:'state'});else home()
setInterval(()=>{if(session&&!busy)send({action:'state'})},850)


