import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const files=['index.html','model.js','play.js','paint.js'].map(n=>'src/levels/orchard/'+n)
 .concat(['details','heroes','mill','stage'].map(n=>'assets/concepts/orchard/'+n+'.png'),'assets/vikings173/rest.png');
export function orchardServer(){
 return http.createServer(async(req,res)=>{
  let name=req.url.split('?')[0].slice(1);
  if(!name){res.writeHead(302,{location:'/src/levels/orchard/index.html?skin=imagegen90'});return res.end()}
  if(!files.includes(name)){res.writeHead(404);return res.end()}
  try{
   const data=await readFile(new URL('../../'+name,import.meta.url));
   res.writeHead(200,{'Content-Type':name.endsWith('.js')?'text/javascript':name.endsWith('.png')?'image/png':'text/html; charset=utf-8','Cache-Control':'no-store'});
   res.end(data);
  }catch{res.writeHead(500);res.end()}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.PORT||4178);
 orchardServer().listen(port,'127.0.0.1',()=>console.log('Orchard at http://127.0.0.1:'+port));
}
