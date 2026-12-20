const M=require('./model'),{recommend}=require('./policy')
const seed=20261220
let state=seed
const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/2**32)
const classes=100,size=12,budget=7
const total={seed,classesPerMix:classes,size,budget,mixes:{}}
for(const [name,rules] of Object.entries({mixed:[0,1,2,3,4,0,1,2,3,4,5,5],skewed:[1,1,1,1,1,1,1,1,0,2,3,4],guessing:Array(size).fill(5),switching:Array.from({length:size},(_,i)=>i%5)})){
 const initial=()=>({correct:0,falseSuggestion:0,unresolved:0,questions:0,minorityCorrect:0})
 const row=total.mixes[name]={mean:initial(),balanced:initial(),differentRounds:0}
 for(let c=0;c<classes;c++){
  const draws=Array.from({length:budget},()=>rules.map(()=>random()))
  const sequences=[]
  for(const method of ['mean','balanced']){
   const rows=rules.map(()=>[]),used=new Set(),seq=[]
   for(let i=0;i<budget;i++){
    const q=i?recommend(rows,used)[method].q:M.opening
    seq.push(q.key);used.add(q.key);row[method].questions++
    rules.forEach((s,j)=>{
     if(name==='switching'&&i>=3)s=(s+1)%5
     const v=q.p[s],u=draws[i][j]
     const k=s===5?Math.floor(3*u):u<.88?v:(v+(u<.94?1:2))%3
     rows[j].push({q,k})
    })
   }
   sequences.push(seq)
   rows.forEach((rs,j)=>{
    const a=M.assess(rs),truth=name==='switching'?(rules[j]+1)%5:rules[j]
    if(!a.certain)row[method].unresolved++
    else if(a.lead.i===truth){
     row[method].correct++
     if(name==='skewed'&&j>=8)row[method].minorityCorrect++
    }else row[method].falseSuggestion++
   })
  }
  row.differentRounds+=sequences[0].filter((k,i)=>sequences[1][i]!==k).length
 }
}
console.log(JSON.stringify(total,null,2))
