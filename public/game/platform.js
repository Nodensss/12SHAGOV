import {normalizeGame,saveGame} from './engine.js';
export const desktop = location.protocol === 'yard:';
export const prefs = {quality:'auto',scale:100,motion:true,volume:.8,ambienceVolume:1,effectsVolume:1};
try {Object.assign(prefs,JSON.parse(localStorage.getItem('yard-options')))} catch {}
function apply(){
  document.documentElement.style.fontSize = `${17*prefs.scale/100}px`;
  document.documentElement.dataset.quality = prefs.quality;
  document.documentElement.dataset.motion = prefs.motion?'on':'off';
  try {localStorage.setItem('yard-options',JSON.stringify(prefs))} catch {}
}
apply();
function fullscreen(){
  (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});
}
window.addEventListener('keydown',e=>{if(e.key==='F11'&&!desktop&&document.fullscreenEnabled){e.preventDefault();fullscreen()}});
export function readBackup(source){
  const raw=JSON.parse(source);
  const dict=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  if(raw?.version!==1||!['chapters','journal','fights'].every(k=>dict(raw[k])))throw Error('version');
  for(const key of ['chapters','journal','fights']){
    for(const [id,value] of Object.entries(raw[key])){
      if(!dict(value)||!id||id in Object.prototype)throw Error('entry');
      if(key==='journal'&&['text','draft'].some(k=>value[k]!==undefined&&(typeof value[k]!=='string'||value[k].length>20000)))throw Error('note');
    }
  }
  const next=normalizeGame(raw);
  if(raw.battle&&!next.battle)throw Error('battle');
  return next;
}
export function settings(game,replace,soundEngine){
  const panel=document.createElement('dialog');
  panel.className='yard-panel';
  panel.innerHTML=`<form method="dialog"><h2>Настройки</h2>
  <label>Графика <select name="quality"><option value="auto">Авто</option><option value="low">Низкое</option><option value="medium">Среднее</option><option value="high">Высокое</option><option value="ultra">Ультра</option></select></label>
  <label>Масштаб <input type="range" name="scale" min="85" max="150" step="5"></label>
  <label><input name="motion" type="checkbox"> Движение</label>
  <button type="button" class="g-btn" id="audio"></button>
  <label>Общая громкость <input type="range" name="volume" min="0" max="1" step="0.05"></label>
  <label>Окружение <input type="range" name="ambienceVolume" min="0" max="1" step="0.05"></label>
  <label>Эффекты <input type="range" name="effectsVolume" min="0" max="1" step="0.05"></label>
  ${document.fullscreenEnabled?'<button type="button" class="g-btn" id="full">На весь экран / в окно</button>':''}
  <p>Файл содержит личные записи открытым текстом. Храните его в безопасном месте.</p>
  <button type="button" class="g-btn" id="download">Сохранить копию</button>
  <label>Восстановить из копии<input name="backup" type="file" accept=".json"></label>
  <output role="status"></output><button class="g-btn g-primary">Закрыть</button></form>`;
  const form=panel.querySelector('form');
  for(const key of ['quality','scale','motion','volume','ambienceVolume','effectsVolume']){
    const input=form.elements[key],field=key==='motion'?'checked':'value';input[field]=prefs[key];
    input.oninput=()=>{prefs[key]=input.type==='range'?input.valueAsNumber:input[field];apply();soundEngine.configure(prefs)};
  }
  const sound=document.querySelector('[data-sound-label]');
  const audio=form.querySelector('#audio');audio.textContent=sound.textContent;
  audio.onclick=()=>{sound.click();audio.textContent=sound.textContent};
  if(document.fullscreenEnabled) form.querySelector('#full').onclick=fullscreen;
  form.querySelector('#download').onclick=()=>{
    const a=document.createElement('a');a.download='yard.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(game)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  form.elements.backup.onchange=async e=>{
    const f=e.target.files[0]; if(!f)return;
    try {
      if(f.size>16000000)throw Error();
      const next=readBackup(await f.text());
      if(!confirm('Заменить прогресс и дневник данными из файла?'))return;
      if(!saveGame(next))throw Error();replace(next);location.reload();
    }catch{form.querySelector('output').textContent='Не удалось восстановить копию. Проверьте файл и место.'}
  };
  panel.onclose=()=>panel.remove();document.body.append(panel);panel.showModal();
}
