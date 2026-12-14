import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bound,components,registerTideglass} from '../tideglass-ui.js';
test('clamps numbers and provides documented defaults',()=>{
  for(const [input,want] of [[null,4],['',4],['nonsense',4],[Infinity,4],[-4,0],['99',10],['3.2',3.2]])assert.equal(bound(input,0,10,4),want);
});
test('registration is idempotent and preserves existing definitions',()=>{
 const map=new Map([['tide-current',class Existing{}]]),original=map.get('tide-current');
 const registry={get:k=>map.get(k),define:(k,v)=>{assert(!map.has(k));map.set(k,v)}};
 registerTideglass(registry);registerTideglass(registry);
 assert.equal(map.get('tide-current'),original);assert.deepEqual([...map.keys()].sort(),Object.keys(components).sort());
});
