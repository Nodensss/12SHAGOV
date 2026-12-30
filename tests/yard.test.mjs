import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const url = path => new URL('../' + path, import.meta.url);
const read = path => readFile(url(path), 'utf8');
const json = async path => JSON.parse(await read(path));

test('20 кадров, 42 метки и 8 воспоминаний соответствуют исходникам и действующим главам', async () => {
  const { bindings, frames } = await json('public/game/data/yard.json');
  assert.deepEqual(bindings, await json('extras/yard/scene-map.json'));
  const { chapters } = await json('public/game/data/episodes.json');
  const used = new Set();
  for (const [id, mapping] of Object.entries(bindings)) {
    const item = chapters.find(ch => ch.id === id);
    assert.ok(item, id);
    const chapter = await json('public/game/data/' + item.file);
    for (const [scene, key] of Object.entries(mapping)) {
      if (item.type) assert.equal(scene, '*');
      else assert.ok(chapter.scenes[scene], id + '/' + scene);
      used.add(key);
      const frame = frames[key];
      assert.ok(frame, key);
      if (frame.fromLine) assert.ok(JSON.stringify(chapter.scenes[scene]).includes('"' + frame.fromLine + '"'));
      if (frame.memory) assert.ok(Object.values(bindings[frame.memoryRequires]).includes(frame.memory));
    }
  }
  const ids = (await readdir(url('extras/yard-mobile/art/'))).filter(f => f.endsWith('.webp')).sort().map(f => f.slice(0,-5));
  assert.equal(ids.length, 20);
  assert.deepEqual([...used].sort(), ids);
  assert.deepEqual(Object.keys(frames), ids);
  const source = runInNewContext(await read('extras/yard/scenes.js') + '\nJSON.stringify(scenes)');
  const scenes = JSON.parse(source);
  const memories = {10:8, 12:6, 13:4, 14:4, 16:0, 17:7, 18:4, 19:0};
  let points = 0, bytes = 0;
  for (const [i, id] of ids.entries()) {
    const frame = frames[id];
    assert.equal(frame.memory, ids[memories[i]]);
    assert.equal(frame.effect, scenes[i][2]);
    const coords = point => point.slice(0, 2);
    assert.deepEqual(frame.points.map(coords), scenes[i][3].map(coords), id);
    for (const [x, y, ...texts] of frame.points) {
      assert.ok([x,y].every(n => n > 0 && n < 100));
      assert.ok(texts.length === 4 && texts.every(t => t.trim()));
      points++;
    }
    const file = await readFile(url('public/game/art/' + id + '.webp'));
    assert.deepEqual(file, await readFile(url('extras/yard-mobile/art/' + id + '.webp')));
    bytes += file.length;
  }
  assert.equal(points, 42);
  assert.equal(bytes, 474096);
  assert.doesNotMatch(await read('public/game/yard.js'), /yard-story|AudioContext|localStorage|data:image/);
});
