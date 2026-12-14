import {execFileSync} from 'node:child_process';
import {readFileSync,mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {components,syncComponents} from './components.mjs';

await syncComponents(true);
const root=fileURLToPath(new URL('../',import.meta.url));
const version=JSON.parse(readFileSync(join(root,'package.json'),'utf8')).version;
const dist=join(root,'component-dist'), scratch=mkdtempSync(join(tmpdir(),'tideglass-component-consumers-'));
const npm=process.platform==='win32'?'npm.cmd':'npm';
const run=(bin,args,cwd)=>execFileSync(bin,args,{cwd,encoding:'utf8',stdio:['ignore','pipe','inherit']});
rmSync(dist,{recursive:true,force:true});mkdirSync(dist,{recursive:true});
const proofs=[];
try{
  for(const {slug,ctor,tag} of components){
    const name='@brajesh31-dev/tideglass-ui-'+slug;
    const [p]=JSON.parse(run(npm,['pack','./'+slug,'--pack-destination',dist,'--json','--ignore-scripts'],root));
    assert.equal(p.name,name);assert.equal(p.version,version);
    const actual=p.files.map(f=>f.path).sort();
    assert.deepEqual(actual,['LICENSE','NOTICE.md','README.md','index.html','package.json',slug+'.d.ts',slug+'.js','style.css'].sort());
    const tar=join(dist,p.filename), consumer=join(scratch,slug);mkdirSync(consumer);
    writeFileSync(join(consumer,'package.json'),'{"private":true,"type":"module"}\n');
    run(npm,['install',tar,'--offline','--ignore-scripts','--no-audit','--no-fund'],consumer);
    const verify=`import assert from 'node:assert/strict';
const tags=new Map();
globalThis.customElements={get:k=>tags.get(k),define:(k,v)=>{assert(!tags.has(k));tags.set(k,v)}};
const m=await import(${JSON.stringify(name)});
assert.deepEqual([...tags.keys()],[${JSON.stringify(tag)}]);
assert.equal(m[${JSON.stringify(ctor)}],tags.get(${JSON.stringify(tag)}));
m[${JSON.stringify('register'+ctor)}]();
assert.equal(tags.size,1);
`;
    run(process.execPath,['--input-type=module','--eval',verify],consumer);
    const sha=createHash('sha256').update(readFileSync(tar)).digest('hex');
    proofs.push(sha+'  '+p.filename);
    console.log(name+'@'+version+' → '+tag+' only; offline install verified');
  }
  writeFileSync(join(dist,'SHA256SUMS'),proofs.join('\n')+'\n');
}finally{rmSync(scratch,{recursive:true,force:true});}
