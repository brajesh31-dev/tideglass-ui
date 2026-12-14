import {cp,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {components,syncComponents} from './components.mjs';
await syncComponents(true);
const out=new URL('../_pages/',import.meta.url);
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
for(const p of ['index.html','demo.js','demo.css','art','docs','tideglass-ui.js','tideglass-ui.d.ts','README.md','NOTICE.md','LICENSE','CHANGELOG.md','llms.txt','llm.txt','SUPPORT.md']){
 await cp(new URL('../'+p,import.meta.url),new URL(p,out),{recursive:true});
}
for(const {slug} of components){
 await cp(new URL('../'+slug+'/',import.meta.url),new URL(slug+'/',out),{recursive:true});
}
let commit=process.env.GITHUB_SHA;
if(!commit){try{commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()}catch{commit='local'}}
const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
await writeFile(new URL('version.json',out),JSON.stringify({commit,version:pkg.version})+'\n');
await writeFile(new URL('.nojekyll',out),'');
