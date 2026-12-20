const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{randomInt}=require('node:crypto')
const {room,join,dispatch,snapshot}=require('./rooms')
function server(){
 const rooms=new Map()
 function clean(){for(const [code,r] of rooms)if(Date.now()>=r.expires)rooms.delete(code)}
 const timer=setInterval(clean,15000);timer.unref()
 const srv=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
  if(req.url!=='/api'){
   const file=req.url==='/'?'index.html':req.url.slice(1)
   if(!/^(index\.html|app\.js|art\.js|style\.css|assets\/[a-z-]+\.(woff2|svg))$/.test(file))return res.writeHead(404).end()
   const type={js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2'}[file.split('.').pop()]
   return fs.readFile(path.join(__dirname,'public',file),(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':type}).end(data))
  }
  res.setHeader('Content-Type','application/json')
  try{
   if(req.method!=='POST'||req.headers['content-type']!=='application/json'||(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host))throw Error('Invalid request')
   let raw=''
   for await(const chunk of req){raw+=chunk;if(raw.length>4096)throw Error('Body too large')}
   const d=JSON.parse(raw);clean()
   if(d.action==='create'){
    if(rooms.size>=64)throw Error('Room limit reached')
    let code;do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
    const r=room(code,d.demo===true)
    if(r.synthetic)for(let i=0;i<6;i++)join(r)
    rooms.set(code,r)
    return res.end(JSON.stringify({id:r.owner,...snapshot(r,r.owner)}))
   }
   const r=rooms.get(d.code)
   if(!r)throw Error('Room closed or expired')
   if(d.action==='join'){
    if(r.synthetic)throw Error('Replay rooms only use simulated learners')
    const s=join(r);return res.end(JSON.stringify({id:s.id,...snapshot(r,s.id)}))
   }
   if(d.action==='erase'&&d.id===r.owner){rooms.delete(d.code);return res.end('{}')}
   res.end(JSON.stringify(dispatch(r,d.id,d)))
  }catch(e){res.writeHead(400).end(JSON.stringify({error:e instanceof SyntaxError||e instanceof TypeError?'Invalid request':e.message}))}
 })
 srv.on('close',()=>{clearInterval(timer);rooms.clear()})
 return srv
}
if(require.main===module){
 const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||4190)
 server().listen(port,host,()=>console.log('Halfstep Live listening on http://'+host+':'+port))
}
module.exports=server
