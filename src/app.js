(() => {
  'use strict';
  const M=window.Halfstep, {icon,friend,marks}=window.Art;
  const $=s=>document.querySelector(s), main=$('#main'), dialog=$('dialog');
  const frac=([n,d])=>`<span class="fraction" role="img" aria-label="${n} over ${d}"><span>${n}</span><span>${d}</span></span>`;
  const pct=w=>w>0 && w<.005?'&lt;1%':w<1 && w>.995?'&gt;99%':Math.round(100*w)+'%';
  const button=(action,label,cls='',more='')=>`<button class="${cls}" data-do="${action}" ${more}>${label}</button>`;
  const primary=(act,label)=>button(act,label+icon('arrow'),'primary');
  const glyph=(name,label,act)=>button(act,icon(name)+label,'secondary');
  const heading=(a,b='',desc='')=>`<div class="heading"><h1>${a}${b?' <span>'+b+'</span>':''}</h1>${desc?'<p>'+desc+'</p>':''}</div>`;
  const conf=(q,k)=>k===1?'Equal':frac(k===0?q.l:q.r);
  const question=q=>`${M.text(q.l)} or ${M.text(q.r)}`;
  const countRight=rows=>rows.filter(({q,k})=>q.truth===k).length;
  const students=['Pip','Bo'];
  // Synthetic behavior is isolated here. Neither inference nor lesson selection sees the student id.
  function simulate(strategy) {
    const rows=[];
    for(let i=0;i<M.limit;i++){
      const q=i===0?M.opening:M.select(rows).q;
      rows.push({q,k:q.p[strategy]});
      if(M.assess(rows).done) break;
    }
    return rows;
  }
  const actors=[simulate(1),simulate(2)];
  const starters=[M.item(3,4,4,7),M.item(2,5,1,2),M.item(4,9,3,5),M.item(5,8,2,3),M.item(4,5,6,9)];
  let mode='demo', step=0, phase='questions', rows=[], current=starters[0], transfer=null;
  let openIndex=0, detailActor=0, returnTo=null;
  const lessonText=[
    ['Same amount, different pieces','Draw extra cuts through both strips. The number of pieces changes, but the filled length stays the same.'],
    ['Count and size both matter','The top numbers match. The pieces have different sizes. Follow the ends of the colored strips to compare the amounts.'],
    ['More cuts, smaller pieces','The bottom number tells us how many pieces share a whole. When we take one piece, more cuts leave us less.'],
    ['Count the pieces, too','Bigger pieces can help, but how many you take matters too. Compare the full lengths you shaded.'],
    ['Look at the missing length','Both strips are missing the same number of pieces. Are those pieces the same size? Compare the empty lengths.'],
    ['Start with one whole','Imagine two strips of the same length. With equal-sized pieces, the strip with more colored pieces reaches farther.']
  ];
  document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
  function board(q) {
    return `<div class="frame"><div class="board"><div>Which fraction is larger?</div>
      <div class="problem">${frac(q.l)} <span>or</span> ${frac(q.r)}</div>
      <span class="chalk"></span><span class="eraser"></span></div></div>`;
  }
  function figure(i,row,show) {
    return `<div class="actor a${i}"><div class="speech" aria-label="${students[i]} chose ${M.answerText(row.q,row.k)}">${conf(row.q,row.k)}</div>
      ${friend(i)}<span class="name">${students[i]}</span>
      ${show?'<div class="finding">'+M.assess(actors[i]).lead.name+'</div>':''}</div>`;
  }
  function strategyNotes(i) {
    const w=M.assess(actors[i]);
    return `<article class="mini"><div class="identity">${friend(i)}<div><b>${students[i]}</b>
      <h2>${w.lead.name}</h2></div></div><p>${w.lead.description}</p>
      ${strips(M.lessonFor(actors[i]).example)}<h3>${lessonText[w.lesson][0]}</h3><p>${lessonText[w.lesson][1]}</p></article>`;
  }
  function demo() {
    const a=actors[0][step<2?step:actors[0].length-1], b=actors[1][step<2?step:actors[1].length-1];
    const intro=[
      ['Same answer.','Different thinking.','Pip and Bo both chose the smaller fraction. Can one more question tell us why?'],
      ['Now they','disagree.','Pip sees matching top numbers. Bo points to the bigger bottom number. Let’s check that pattern.'],
      ['The patterns','hold up.','Three more checks, five answers each. Here’s the last pair the model chose.'],
      ['Two students,','two lessons.','Both started with 3/8. Each gets an example that challenges the pattern behind that choice.']
    ][step];
    const scenes=step===3?`<div class="pair lessons">${strategyNotes(0)}${strategyNotes(1)}</div>`:
      `<div class="scene ${step===2?'identified':''}">${marks}${board(a.q)}${figure(0,a,step===2)}${figure(1,b,step===2)}</div>`;
    const labels=['First answer','Follow-up','Check','Lessons'];
    return heading(...intro)+scenes+`<div class="controls">
      <div class="progress"><div class="dots" aria-hidden="true">${labels.map((m,i)=>'<i class="'+(i<=step?'on':'')+'"></i>').join('')}</div>
      <span>Step ${step+1} of 4 · ${labels[step]}</span></div>
      <div class="actionrow">${step?button('previous',icon('back'),'square','aria-label="Previous step"'):''}
      ${step===3?primary('practice','Try it yourself'):primary('next',['Ask a follow-up','Run 3 more checks','See both lessons'][step])}</div>
      ${glyph('chart','See the reasoning','evidence')}</div>
      <div class="demo-end">${step?glyph('refresh','Restart demo','replay'):''}</div>`;
  }
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  function strip(f,d,side) {
    const n=f[0]*d/f[1];
    return `<div class="strip"><b>${n}/${d}</b><div class="rail r${side}" role="img" aria-label="${n} of ${d} equal parts filled">
      ${Array.from({length:d},(_,i)=>'<i class="'+(i<n?'filled':'')+'"></i>').join('')}</div></div>`;
  }
  function strips(q,common=false) {
    const d=q.l[1]*q.r[1]/gcd(q.l[1],q.r[1]);
    return `<div class="strips">${strip(q.l,common?d:q.l[1],0)}${strip(q.r,common?d:q.r[1],1)}
      <div class="axis"><b>0</b><b>½</b><b>1</b></div></div>`;
  }
  const result=(q)=>q.truth===1?'Both fractions reach the same point.':M.answerText(q,q.truth)+' reaches farther to the right.';
  function exercise(q,isTest) {
    return heading(isTest?'Try a':'Which fraction is',isTest?'new pair.':'larger?',isTest?'Can you use the idea without the strips?':'Choose a fraction, or pick Equal if both show the same amount.')+
    `<div class="workspace"><div class="status">
      <span>${isTest?'Independent check':'Question '+(rows.length+1)+' of up to '+M.limit}</span>
      ${!isTest?'<div class="steps">'+Array.from({length:M.limit},(_,i)=>'<i class="'+(i<=rows.length?'on':'')+'"></i>').join('')+'</div>':''}</div>
      <div class="answers">${[0,1,2].map(k=>button('answer',conf(q,k)+'<small>'+(k+1)+'</small>','option','data-k="'+k+'" aria-label="'+M.answerText(q,k)+'"')).join('')}</div>
      <div class="row">${!isTest?button('skip','I’m not sure','secondary'):button('return','Review lesson','secondary')}
        ${rows.length&&!isTest?glyph('back','Undo last answer','undo'):''}</div></div>
      <div class="aside">${!isTest?'The next comparison depends on your answers. Feedback comes at the end.':'This question was held back during practice.'}</div>`;
  }
  function lesson() {
    const m=M.assess(rows), {example,lesson}=M.lessonFor(rows);
    const intro=m.certain?'Your answers most often fit this pattern. '+m.lead.description:'I couldn’t find one clear pattern. Let’s compare pieces of the same size.';
    return heading(lessonText[lesson][0],'',intro)+
      `<section class="workspace lab"><div class="row"><h2>${question(example)}?</h2>
      <button class="toggle" aria-pressed="false" data-do="cuts">${icon('split')} Match the pieces</button></div>
      <div id="bars">${strips(example)}</div><p id="readout" aria-live="polite">${lessonText[lesson][1]} ${result(example)}</p></section>
      <div class="bottom">${primary('test','Try a new pair')}${glyph('chart','See the reasoning','evidence')}</div>`;
  }
  function summary() {
    const {test}=M.lessonFor(rows), a=M.assess(rows), ok=transfer===test.truth;
    const review=rows.map(({q,k},i)=>`<tr><td>${i+1}</td><td>${question(q)}</td><td>${M.answerText(q,k)}</td><td>${M.answerText(q,q.truth)}</td></tr>`).join('');
    return heading(ok?'You got it.':'Let’s check the strips.','', 'You chose '+M.answerText(test,transfer)+'. '+result(test))+
      `<div class="workspace lab"><div class="row"><h2>${question(test)}?</h2><b>${ok?'Correct':'Review'}</b></div>
        ${strips(test)}
        <p>${a.certain?'Best fit before the lesson was “'+a.lead.name+'”.':'The initial answers were inconclusive.'} One new answer gives a clue, but it can’t establish mastery.</p>
        <details id="review"><summary>Review practice · ${countRight(rows)} correct, ${rows.length-a.count} skipped out of ${rows.length}</summary>
          <table><thead><tr><th>#</th><th>Question</th><th>You</th><th>Correct</th></tr></thead><tbody>${review}</tbody></table>
        </details></div>
      <div class="bottom">${primary('reset','New session')}${glyph('chart','See the reasoning','evidence')}
      ${glyph('download','Export data','export')}${glyph('print','Print report','print')}</div>`;
  }
  function practice() {
    if(phase==='questions') return exercise(current,false);
    if(phase==='lesson') return lesson();
    if(phase==='test') return exercise(M.lessonFor(rows).test,true);
    return summary();
  }
  function render(focus=true){
    document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do===mode)));
    main.innerHTML=mode==='demo'?demo():practice();
    $('#privacy').textContent=mode==='demo'?'Pip and Bo are simulated students.':'Your answers stay in this tab.';
    if(focus){ main.focus({preventScroll:true}); window.scrollTo(0,0); }
  }
  function panel(title,body) {
    $('#panel').innerHTML=`<div class="drawer-head"><h2 id="dialog-title">${title}</h2>
      ${button('close',icon('close'),'square','aria-label="Close" autofocus')}</div>${body}`;
    if(!dialog.open){ returnTo=document.activeElement; dialog.showModal(); }
    dialog.scrollTop=0;
  }
  function about() {
    panel('How Halfstep works',`<p>Two identical answers can come from very different rules. Halfstep picks a question that makes those rules easier to tell apart.</p>
      <h3>Class demo</h3><p>Pip always compares top numbers. Bo compares bottom numbers. They are fictional students. The model only sees their choices.</p>
      <h3>Try it yourself</h3><p>Answer up to eight comparisons. You can press 1, 2 or 3 to choose, or skip when unsure. You’ll get a visual lesson and a fresh question to check your thinking.</p>
      <h3>What the AI does</h3><p>A Bayesian model weighs five comparison rules and a random-choice alternative. It searches ${M.bank.length} possible pairs for the biggest expected reduction in uncertainty. For a specific suggestion, a rule needs 90% of the model weight and the answers must be at least 100 times as likely under that rule as under uniform guessing.</p>
      <p>The assumptions are hand-set. Students can switch strategies and the model can be wrong. Use the result to start a conversation. Avoid using it for grades.</p>
      <h3>On this device</h3><p>No network requests, accounts or saved histories. Refreshing clears the session. You can export your answers after the check.</p>
      ${primary('start','Try it yourself')}`);
  }
  function probe(r) {
    const best=M.select(r).q;
    const options=[best,M.item(1,4,2,5),M.item(1,3,2,3),M.item(3,4,4,6),M.item(3,5,3,7)];
    return options.filter((q,i)=>options.findIndex(p=>p.key===q.key)===i && !r.some(x=>x.q.key===q.key));
  }
  const activeRows=()=>mode==='demo'?actors[detailActor].slice(0,step<2?step+1:actors[detailActor].length):rows;
  function preview(index) {
    const r=activeRows(), q=probe(r)[index], s=M.assess(r);
    const compare=s.ranked.filter(h=>h.i!==5).slice(0,2);
    $('#insight').innerHTML=`<div class="gain"><b>${M.information(s.w,q).toFixed(3)} bits</b> expected information gain</div>
      ${compare.map(h=>'<div class="splitline"><span>'+h.name+'</span><b>'+M.answerText(q,q.p[h.i])+'</b></div>').join('')}
      <p>${q.p[compare[0].i]===q.p[compare[1].i]?'The two leading rules predict the same answer here.':'This question separates the two leading rules.'}</p>`;
  }
  function evidence() {
    const r=activeRows(), m=M.assess(r);
    const scores=m.ranked.map(h=>`<div class="score"><div class="splitline"><span>${h.name}</span><b>${pct(h.weight)}</b></div><div><i style="width:${h.weight*100}%"></i></div></div>`).join('');
    const showProbe=mode==='demo'?step<2:!m.done;
    panel('Model reasoning',`
      ${mode==='demo'?'<div class="switch">'+students.map((n,i)=>button('actor',n,'','data-i="'+i+'" aria-pressed="'+(i===detailActor)+'"')).join('')+'</div>':''}
      <p>After ${m.count} answer${m.count===1?'':'s'}, ${m.certain?'the best fit is <strong>'+m.lead.name.toLowerCase()+'</strong>.':'there isn’t enough evidence to settle on one rule.'}</p>
      ${scores}<p class="fine">These weights describe how well six simple models fit the answers. They don’t measure ability.</p>
      ${m.lead.i!==5?'<div class="bf"><b>'+m.bf.toFixed(1)+'×</b> as likely under the leading rule as under uniform guessing. We look for at least 100× and 90% model weight.</div>':''}
      ${showProbe?`<h3>What if we asked something else?</h3><label>Compare the model’s choice with another pair
        <select id="candidate">${probe(r).map((q,i)=>'<option value="'+i+'">'+question(q)+(i?'':' · AI choice')+'</option>').join('')}</select></label>
        <div id="insight" aria-live="polite"></div>`:''}
      <details><summary>Answers and correct comparisons</summary><table><thead><tr><th>Pair</th><th>Choice</th><th>Correct</th></tr></thead>
        <tbody>${r.map(({q,k})=>'<tr><td>'+question(q)+'</td><td>'+M.answerText(q,k)+'</td><td>'+M.answerText(q,q.truth)+'</td></tr>').join('')}</tbody></table></details>
      <details><summary>How the numbers work</summary><p>Each rule starts at 18%, with 10% for guessing. A rule assigns 88% to its predicted answer and 6% to each alternative. Guessing assigns a third to each. Multiply by the likelihood of the observed choice, then normalize. Skips leave weights unchanged.</p>
      <p>We score unused comparisons by expected entropy reduction in bits. A higher score means the possible answers are expected to reveal more about the rule. Easier denominators break ties. These assumptions have not been fitted to student data.</p></details>`);
    if(showProbe) preview(0);
  }
  function exportResults() {
    const {test,example}=M.lessonFor(rows), a=M.assess(rows);
    const data={version:1,setting:'individual practice',prior:M.prior,noise:M.noise,minimumBF:M.minimumBF,threshold:M.threshold,
      evidence:M.evidence(rows),suggestion:a.certain?a.lead.id:null,lesson:question(example),
      transfer:{left:M.text(test.l),right:M.text(test.r),choice:M.answerText(test,transfer),correct:M.answerText(test,test.truth)}};
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const link=document.createElement('a');link.href=url;link.download='halfstep-session.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function choose(k) {
    if(phase==='test' && k!==null){ transfer=k;phase='summary'; }
    else if(phase==='questions'){
      rows.push({q:current,k});
      if(M.assess(rows).done) phase='lesson';
      else current=M.select(rows).q;
    }
    render();
  }
  document.addEventListener('change',e=>{if(e.target.id==='candidate') preview(Number(e.target.value));});
  dialog.addEventListener('close',()=>{if(returnTo?.isConnected) returnTo.focus();});
  dialog.addEventListener('click',e=>{if(e.target===dialog && e.clientX<dialog.getBoundingClientRect().left)dialog.close();});
  document.addEventListener('keydown',e=>{
    if(!dialog.open && mode==='practice' && ['questions','test'].includes(phase) &&
      ['1','2','3'].includes(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey && !e.repeat) {
      e.preventDefault(); choose(Number(e.key)-1);
    }
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-do]'); if(!b)return;
    switch(b.dataset.do){
      case 'about':return about();
      case 'close':return dialog.close();
      case 'start':dialog.close();mode='practice';break;
      case 'demo':case 'practice':mode=b.dataset.do; break;
      case 'next':step=Math.min(step+1,3);break;
      case 'previous':step=Math.max(step-1,0);break;
      case 'replay':step=0;break;
      case 'actor':detailActor=Number(b.dataset.i);evidence();dialog.querySelector('[aria-pressed="true"]').focus();return;
      case 'evidence':detailActor=0;return evidence();
      case 'answer':return choose(Number(b.dataset.k));
      case 'skip':return choose(null);
      case 'undo':if(rows.length)current=rows.pop().q;break;
      case 'cuts':{
        const common=b.getAttribute('aria-pressed')==='false', ex=M.lessonFor(rows).example;
        b.setAttribute('aria-pressed',common);b.innerHTML=icon('split')+(common?'Original pieces':'Match the pieces');
        $('#bars').innerHTML=strips(ex,common);
        $('#readout').textContent=(common?'Now every piece is the same size. Compare the number of colored pieces. ':lessonText[M.lessonFor(rows).lesson][1]+' ')+result(ex);
        return;
      }
      case 'test':phase='test';break;
      case 'return':phase='lesson';break;
      case 'reset':rows=[];transfer=null;phase='questions';openIndex=(openIndex+1)%starters.length;current=starters[openIndex];break;
      case 'export':return exportResults();
      case 'print':$('#review').open=true;return window.print();
      default:return;
    }
    render();
  });
  render(false);
})();
