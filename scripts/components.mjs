import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

export const components=Object.freeze([
  {
    "slug": "current",
    "ctor": "TideCurrent",
    "tag": "tide-current"
  },
  {
    "slug": "depth",
    "ctor": "TideDepth",
    "tag": "tide-depth"
  },
  {
    "slug": "ping",
    "ctor": "TidePing",
    "tag": "tide-ping"
  },
  {
    "slug": "trench",
    "ctor": "TideTrench",
    "tag": "tide-trench"
  },
  {
    "slug": "progress",
    "ctor": "TideProgress",
    "tag": "tide-progress"
  },
  {
    "slug": "buoys",
    "ctor": "TideBuoys",
    "tag": "tide-buoys"
  }
]);
const start='// BEGIN AUTHORITATIVE COMPONENT',end='// END AUTHORITATIVE COMPONENT';
const root=new URL('../',import.meta.url);
const load=p=>readFile(new URL(p,root),'utf8');

export async function syncComponents(check=false){
  const core=(await load('core.js')).trimEnd(), sections=[];
  const helper=core.replace('export function bound(','function bound(');
  async function save(name,before,after){
    if(before===after)return;
    if(check)throw new Error(name+' is stale; run npm run build:components');
    await writeFile(new URL(name,root),after);
  }
  for(const {slug,ctor,tag} of components){
    const path=slug+'/'+slug+'.js',before=await load(path),i=before.indexOf(start),j=before.indexOf(end);
    if(i<0||j<i||before.lastIndexOf(start)!==i||before.lastIndexOf(end)!==j)throw new Error(path+' must have exactly one authoritative component section');
    const body=before.slice(i+start.length,j).trim(),func='register'+ctor;
    if(!body.startsWith('export class '+ctor+' extends TideElement{'))throw new Error('Unexpected component class in '+path);
    sections.push(body);
    const next='// Self-contained Tideglass component; sync shared helpers with npm run build:components.\n'+helper+'\n\n'+start+'\n'+body+'\n'+end+'\n\nexport function '+func+"(registry=globalThis.customElements){if(registry&&!registry.get('"+tag+"'))registry.define('"+tag+"',"+ctor+");}\n"+func+'();\n';
    await save(path,before,next);
  }
  const rootName='tideglass-ui.js',before=await load(rootName);
  const footer="export const components=Object.freeze({'tide-current':TideCurrent,'tide-depth':TideDepth,'tide-ping':TidePing,'tide-trench':TideTrench,'tide-progress':TideProgress,'tide-buoys':TideBuoys});\nexport function registerTideglass(registry=globalThis.customElements){if(!registry)return;for(const [name,ctor] of Object.entries(components))if(!registry.get(name))registry.define(name,ctor);}\nregisterTideglass();";
  const bundle='// Bundled from the six component files. Rebuild with npm run build:components.\n'+core+'\n\n'+sections.join('\n\n')+'\n\n'+footer+'\n';
  await save(rootName,before,bundle);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await syncComponents(process.argv.includes('--check'));
