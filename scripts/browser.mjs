import {createServer} from 'node:http';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url)).replace(/\/$/,'');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
 try{const raw=new URL(req.url,'http://localhost').pathname;const dest=resolve(root,'.'+(raw==='/'?'/index.html':decodeURIComponent(raw)));
 if(!dest.startsWith(root+sep)){res.writeHead(403).end();return;}
 const suffix=dest.slice(dest.lastIndexOf('.'));res.setHeader('Content-Type',mime[suffix]??'text/plain; charset=utf-8');res.end(await readFile(dest));
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const profile=await mkdtemp(join(tmpdir(),'tg-chrome-'));
try{
 const url='http://127.0.0.1:'+server.address().port+'/test/browser.html';
 const args=['--headless','--disable-dev-shm-usage','--disable-gpu','--force-prefers-reduced-motion','--window-size=400,900','--virtual-time-budget=3500','--user-data-dir='+profile,'--no-first-run','--disable-background-networking','--dump-dom', url];
 if(process.env.CI||process.getuid?.()===0||process.env.TIDE_BROWSER_NO_SANDBOX==='1')args.unshift('--no-sandbox');
 const result=await new Promise((resolve,reject)=>{
 const p=spawn(process.env.CHROME_PATH||'chromium',args,{stdio:['ignore','pipe','pipe']});let out='',err='';
 const timeout=setTimeout(()=>p.kill('SIGKILL'),15000);
 p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>err+=d);
 p.once('error',e=>{clearTimeout(timeout);reject(e)});p.once('close',code=>{clearTimeout(timeout);resolve({out,err,code})});
 });
 assert.equal(result.code,0,result.err.slice(-2000));
 const output=result.out.match(/<output id="result"[^>]*>(.*?)<\/output>/s)?.[1]??result.out.slice(-1200);
 assert.equal(output,'PASS',output);
 console.log('Browser: six controls, keyboard behavior, responsive gallery, and reduced motion passed.');
}finally{server.close();await rm(profile,{recursive:true,force:true});}
