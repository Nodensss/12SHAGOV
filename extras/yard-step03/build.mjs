// node extras/yard-step03/build.mjs [output.html]
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=(path,enc='utf8')=>fs.readFileSync(new URL(path,import.meta.url),enc);
const json=p=>JSON.parse(read(p));
const game='../../public/game/';
const old=json(game+'data/yard.json').frames;
const {bindings,frames}=json('step03.json'), all={...old,...frames};
const pics={}, wheels=[], used=new Set();
let finale;
for(const [id,mapping] of Object.entries(bindings)){
  const chapter=json(game+'data/chapters/'+id+'.json');
  assert.equal(chapter.id,id);
  const k=id.replace('step03-','s3-');
  if(k!=='s3-decision'){
    const w=chapter.scenes[k+'-wheel'];
    assert.equal(w.parts.length,3);
    w.parts.forEach(p=>w.zones.forEach(z=>assert(p.options.some(o=>o.zone===z.id))));
    wheels.push(w);
  } else {
    finale=chapter.scenes[k+'-choice'].choice.options.map(o=>({label:o.label,text:chapter.scenes[o.next].lines.map(l=>l.text).join(' ')}));
  }
  for(const [scene,key] of Object.entries(mapping)){
    const s=chapter.scenes[scene], f=frames[key];
    assert(f && s && s.type==='story',scene);
    if(f.fromLine)assert(s.lines.some(l=>l.id===f.fromLine),f.fromLine);
    assert.equal(f.points.length,2);
    for(const [x,y,...rest] of f.points)assert(x>0 && x<100 && y>0 && y<100 && rest.length===4 && rest.every(Boolean));
    assert(all[f.memory] && f.memoryRequires);
    used.add(key);
  }
}
assert.equal(used.size,10);
assert.equal(Object.keys(frames).length,10);
assert.equal(wheels.length,5);
const memories={};
for(const key of used){
  const mem=frames[key].memory;
  memories[mem]=all[mem];
  for(const id of [key,mem]){
    const path=(frames[id]?'mobile/':'../yard-mobile/art/')+id+'.webp';
    pics[id]='data:image/webp;base64,'+read(path,'base64');
  }
}
const src=read(game+'yard.js');
const component=src.replace(/const artURL = .*?\nconst pictureUrl = .*?;/,'const pictureUrl = id => window.pics[id];');
assert(component.includes('window.pics[id]'));
const data=JSON.stringify({frames,memories,wheels,finale,pics}).replace(/</g,'\\u003c');
const out=read('demo.html').replace('/*DATA*/',()=> 'Object.assign(window,'+data+');').replace('/*COMPONENT*/',()=>component);
fs.writeFileSync(process.argv[2]||'12SHAGOV-Step03.html',out);
console.log('10 frames, 20 points, 5 steering scenes, '+finale.length+' endings validated.');
