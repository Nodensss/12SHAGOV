import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {normalizeGame} from '../public/game/engine.js';
import {courtyardFrames, episode, morning, phone, places, replies} from '../public/game/data/reels.js';

const done={done:true};
const legacy={version:1, chapters:{'step01-only-once':done,'trial01-trap':done},journal:{secret:{text:'Личный текст',draft:'Черновик'}}};

test('Старое сохранение не добавляет мнимых ответов, мест или выборов',()=>{
  const game=normalizeGame(legacy);
  assert.deepEqual(episode(game,2),[]);
  assert.deepEqual(episode(game,1).map(f=>f[0]),['scene-morning-phone','1-09-trap','scene-morning-phone']);
  for(const reelReply of [-1,4,0.5,'1',null])assert.equal(normalizeGame({...legacy,reelReply}).reelReply,undefined);
  assert.deepEqual(episode(normalizeGame({}),1),[]);
});

test('Обе ветки Двери и все ответы: монтаж использует только пройденные места',()=>{
  for(const enter of [true,false])for(const reelReply of replies.keys()){
    const game=normalizeGame({...legacy,reelReply});
    game.chapters['step01-door']={done:true,choices:{'s2-porch.choice':'s2-porch.choice.'+(enter?'enter':'stay')}};
    for(const key of ['night','river','morning','lena'])game.chapters['step02-'+key]=done;
    const before=structuredClone(game);
    const frames=episode(game,2);
    assert.equal(frames[1][2],replies[reelReply][0]);
    assert.equal(frames[2][2],enter?'Я вошёл.':'Я остался снаружи.');
    assert.deepEqual(frames.slice(3,-1).map(f=>f[4]),['step02-lena','step02-river']);
    assert.doesNotMatch(JSON.stringify(frames),/Личный текст|Черновик/);
    assert.deepEqual(game,before);
  }
});

test('Все кадры доступны без сети, до посещения нет лиц, рисунка и рюкзака',()=>{
  const sw=readFileSync('public/sw.js','utf8');
  const game=normalizeGame(legacy);
  assert.ok(courtyardFrames(game).every(f=>f[0].startsWith('scene-')));
  for(const place of places) game.chapters[place[4]]=done;
  for(const [art] of [...morning,...Object.values(phone),...places,...courtyardFrames(game),...episode(game,1)]){
    const path=`./game/art/${art}.webp`;
    assert.ok(existsSync('public/'+path));assert.ok(sw.includes(path),path);
  }
});
