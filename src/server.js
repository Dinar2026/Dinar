import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
import {calculatePayroll} from './payroll.js';
const root=join(fileURLToPath(new URL('.',import.meta.url)),'..');
const pub=join(root,'public'); const port=Number(process.env.PORT||4173);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const send=(res,status,data,type='application/json; charset=utf-8')=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'});res.end(type.startsWith('application/json')?JSON.stringify(data):data)};
const server=http.createServer(async(req,res)=>{
 try{
  if(req.method==='GET'&&req.url==='/api/health')return send(res,200,{status:'ok',version:'0.4.0'});
  if(req.method==='POST'&&req.url==='/api/payroll/calculate'){
   let raw='';for await(const c of req){raw+=c;if(raw.length>100000)throw Error('Petición demasiado grande');}
   let body;try{body=JSON.parse(raw||'{}')}catch{return send(res,400,{error:'JSON no válido'});}
   try{return send(res,200,calculatePayroll(body))}catch(e){return send(res,400,{error:e.message})}
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,{error:'Método no permitido'});
  const pathname=req.url==='/'?'/index.html':decodeURIComponent((req.url||'/').split('?')[0]);
  const safe=normalize(pathname).replace(/^([.][.][/\\\\])+/, '').replace(/^[/\\\\]+/,'');
  const file=join(pub,safe);if(!file.startsWith(pub))return send(res,403,{error:'Acceso denegado'});
  const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(req.method==='HEAD'?undefined:data);
 }catch(e){send(res,404,{error:'No se encuentra el recurso: '+e.message})}
});
server.listen(port,'127.0.0.1',()=>console.log(`DINAR 0.4.2 en http://localhost:${port}`));
