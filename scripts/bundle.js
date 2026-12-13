const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const uri=(f,type)=>'data:'+type+';base64,'+fs.readFileSync(path.join(root,f)).toString('base64');
const style=read('src/style.css').replace(/\.\.\/(assets\/[\w-]+\.woff2)/g,(_,file)=>uri(file,'font/woff2'));
const source=read('index.html')
  .replaceAll('assets/mark.svg',uri('assets/mark.svg','image/svg+xml'))
  .replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+style+'</style>')
  .replace(/\s*<script src=[^>]+><\/script>/g,'')
  .replace('</body>',()=>['model','art','app'].map(f=>'<script>\n'+read('src/'+f+'.js')+'\n</script>').join('\n')+'</body>')
  .replace('</html>',()=>['nunito','bricolage-grotesque','kalam'].map(f=>'<!--\n'+read('assets/'+f+'-LICENSE.txt').replaceAll('--','–')+'\n-->').join('\n')+'</html>');
const target=path.resolve(process.argv[2]||path.join(root,'Halfstep.html'));
fs.writeFileSync(target,source);
console.log('Created '+target);
