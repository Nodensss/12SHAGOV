import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir,readFile,stat} from 'node:fs/promises';
import {normalizeGame} from '../public/game/engine.js';

test('HD budget, manifest and mobile offline isolation',async()=>{
  const {budget,files}=JSON.parse(await readFile('hd/manifest.json'));
  assert.deepEqual((await readdir('hd')).filter(f=>f!=='manifest.json').sort(),Object.keys(files).sort());
  for(const [name,bytes] of Object.entries(files))assert.equal((await stat('hd/'+name)).size,bytes);
  assert.ok(Object.values(files).reduce((a,b)=>a+b,0)<=budget);
  const sw=await readFile('public/sw.js','utf8');
  assert.doesNotMatch(sw,/\.\/hd\//);
  for(const asset of ['platform.js','world.js','world.css','themes.js','art/wide-room.webp','art/wide-yard.webp'])assert.ok(sw.includes('./game/'+asset));
});
test('optional album remains bounded and cannot introduce file paths',()=>{
  assert.deepEqual(normalizeGame({pictures:['../bad','1-01-only-once',null,'1-01-only-once']}).pictures,['1-01-only-once']);
  assert.equal(normalizeGame({}).pictures,undefined);
});
