const M=require('./model')
// All pairs in a bucket give the same predicted answers under every model.
// Score only the first unused representative (lowest visual cost).
const buckets=new Map()
for(const q of M.bank){
 const key=q.p.join()
 if(!buckets.has(key))buckets.set(key,[])
 buckets.get(key).push(q)
}
function recommend(histories,used){
 const students=histories.map(rows=>M.assess(rows))
 const groups=new Map()
 students.forEach((s,i)=>{
  const key=s.lead.weight>=.5?s.lead.id:'unclear'
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(i)
 })
 const items=[]
 for(const list of buckets.values()){
  const q=list.find(x=>!used.has(x.key))
  if(!q)continue
  const gains=students.map(s=>M.information(s.w,q))
  const mean=gains.reduce((a,b)=>a+b,0)/gains.length
  const floor=Math.min(...[...groups.values()].map(ids=>ids.reduce((s,i)=>s+gains[i],0)/ids.length))
  items.push({q,mean,floor,balanced:(mean+floor)/2,gains})
 }
 const order=k=>(a,b)=>Math.abs(b[k]-a[k])>1e-10?b[k]-a[k]:a.q.cost-b.q.cost
 const mean=items.slice().sort(order('mean'))[0]
 const balanced=items.sort(order('balanced'))[0]
 const individual=students.map((s,i)=>items.reduce((a,b)=>a.gains[i]>=b.gains[i]-1e-10?a:b).q)
 return {mean,balanced,individual,items}
}
module.exports={recommend}
