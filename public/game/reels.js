import {desktop, prefs} from './platform.js';
import {morning, phone, replies, courtyardFrames, episode} from './data/reels.js';

const button=(action,label,primary=false)=>`<button data-reel="${action}" ${primary?'class="accent"':''}>${label}</button>`;
const back={messages:'lock',calls:'lock',photos:'lock',notes:'lock',chat:'messages',mirror:'chat',clear:'chat'};

function condensation(canvas, reveal) {
  const ctx=canvas.getContext('2d');
  const w=canvas.width=canvas.clientWidth, h=canvas.height=canvas.clientHeight;
  const fog=ctx.createLinearGradient(0,0,w,h);
  fog.addColorStop(0,'#546673c9');fog.addColorStop(.65,'#c7dedcb0');fog.addColorStop(1,'#6c838dc2');
  ctx.fillStyle=fog;ctx.fillRect(0,0,w,h);
  for(let i=0;i<12000;i++) {
    const x=Math.random()*w,y=Math.random()*h,r=i<180?Math.random()*2.5:.6;
    ctx.fillStyle=i<180?'#25303b38':'#fff2';ctx.fillRect(x,y,r,r*1.6);
    ctx.fillStyle='#fff5';ctx.fillRect(x,y+r*1.6,r,.7);
  }
  ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineWidth=w*.18;
  let last,distance=0;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=[e.offsetX,e.offsetY]};
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId)||!last)return;
    const x=e.offsetX,y=e.offsetY;
    ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(x,y);ctx.stroke();
    distance+=Math.hypot(x-last[0],y-last[1]);last=[x,y];
    if(distance>w*.29){last=null;reveal()}
  };
}

export function openReels({mode,opener,game,sound,persist,moving,visit}) {
  const movie=mode.startsWith('movie'), yard=mode==='yard';
  const line=(game.chapters['step01-only-once']?.line??0)+1;
  const frames=movie?episode(game,Number(mode.at(-1))):yard?courtyardFrames(game):morning.filter(f=>f[4]<=line);
  const dialog=document.createElement('dialog');
  dialog.className='reels';dialog.setAttribute('aria-label',movie?'Мой сериал':yard?'Истории двора':'По кругу');
  document.body.append(dialog);dialog.showModal();
  const controller=new AbortController(), options={signal:controller.signal};
  const token=Date.now(), ambience=sound.ambienceName;
  const side=yard?'yard':'room';
  const hd=(desktop || (matchMedia('(min-width:960px) and (hover:hover)').matches && navigator.onLine && !navigator.connection?.saveData)) && !['low','medium'].includes(prefs.quality);
  dialog.style.setProperty('--side',`url('${hd?'../hd/':'./art/wide-'}${side}.webp')`);
  let screen=mode,index=0,reply=null,archive=0,paused=false,timer,deadline,remaining=6700;
  const sequence=()=>screen===mode && mode!=='lock' && frames.length>0;
  const playing=()=>movie && !paused && moving() && !document.hidden;
  function close(fromBack=false) {
    clearTimeout(timer);controller.abort();dialog.close();dialog.remove();
    if(!fromBack && history.state?.reels===token) history.back();
    opener.focus({preventScroll:true});sound.ambience(ambience);
  }
  history.pushState({reels:token},'');
  addEventListener('popstate',()=>close(true),options);
  dialog.oncancel=e=>{e.preventDefault();close()};
  function pause(value) {
    paused=value;
    const quiet=paused || screen==='clear' || (screen==='chat' && reply===3) || (screen==='feed' && index===3);
    sound.ambience(quiet?null:ambience);
    dialog.classList.toggle('still',paused||!moving());
    if(timer){clearTimeout(timer);timer=null;remaining=Math.max(0,deadline-performance.now())}
    const control=dialog.querySelector('[data-reel=pause]');
    if(control)control.textContent=paused?'Продолжить':'Пауза';
    if(playing() && frames.length){
      deadline=performance.now()+remaining;
      timer=setTimeout(()=>{timer=null;if(index<frames.length-1)step(1);else pause(true)},remaining);
    }
  }
  function step(delta){
    if(!sequence()||index+delta<0||index+delta>=frames.length)return;
    index+=delta;render();
  }
  function controls(){
    const last=index===frames.length-1;
    let html='<div class="reel-row">'+(index?button('prev','← Назад'):'');
    if(!last)html+=button('next','Дальше ↑',true);
    if(movie)html+=button('repeat','Сначала',last);
    if(!yard&&!movie&&last&&line>=7)html+=button('exit','Выйти из круга',true);
    html+='</div>';
    if(yard)html+=button('visit',game.chapters[frames[index][4]]?.done?'Вернуться в место':'Открыть место',true);
    else if(!movie){
      if(line>=5)html+=button('lock','Рассмотреть телефон');
      html+=button('exit','Продолжить обычным способом');
    }
    return html;
  }
  function phoneControls(){
    switch(screen){
      case 'lock':return `<div class="reel-apps">${['messages','calls','photos','notes'].map(key=>button(key,phone[key][1])).join('')}</div>`;
      case 'messages':return button('chat','Я · Внутренний голос →',true);
      case 'photos':return button('archive',archive?'Эта неделя':'Неделей раньше');
      case 'notes':return button('archive',archive?'К сегодняшней записи':'Приблизить прошлую запись');
      case 'chat':return reply===null?replies.map(([line],i)=>button('say'+i,line)).join(''):
        `<p class="sent">${replies[reply][0]}</p><p>${replies[reply][1]}</p>`+button('mirror','Поднять глаза',true)+button('other','Выбрать другой ответ');
      case 'mirror':return button('clear','Протереть зеркало',true)+button('exit','Пропустить');
      case 'clear':return button('exit','Вернуться к истории',true);
      default:return '';
    }
  }
  function render(){
    clearTimeout(timer);timer=null;remaining=6700;
    const focus=document.activeElement?.dataset.reel;
    const seq=sequence(), dark=screen==='chat'&&reply===3;
    const reflection=dark||screen==='mirror'||screen==='clear';
    const [art,tag,title,text]=phone[screen]||frames[index]||['scene-yard','Мой сериал','Пока нет кадров.','Вернитесь к главам.'];
    const rain=art==='scene-rain-stop'||art==='scene-river';
    const label=movie?'Мой сериал · 0'+mode.at(-1):yard?'02 / Истории двора':seq?'01 / Только один раз':'Телефон героя · 7%';
    const previous=back[screen] || (screen==='lock' && mode==='feed'?'feed':null);
    const warm=movie&&index===frames.length-1 || yard&&game.chapters[frames[index][4]]?.done;
    dialog.dataset.screen=screen;
    dialog.classList.toggle('motion',moving());
    dialog.style.setProperty('--shot',`url('./art/${art}.webp')`);
    dialog.classList.toggle('warm',!!warm);
    dialog.innerHTML=`<section class="reel-card ${seq?'sequence':''} ${reflection?'reflection':''} ${archive?'archive':''}">
      <div class="reel-art"></div><div class="reel-glow"></div>
      ${yard&&!warm?`<div aria-hidden="true" class="prop prop-${index}"><i></i><i></i><i></i></div>`:''}
      ${reflection?'<div class="silhouette"></div>':particles(rain)}
      ${screen==='mirror'?'<canvas aria-label="Запотевшее зеркало"></canvas>':''}
      ${seq&&!movie&&!yard&&(index===0||index===4)?`<i class="ink ${index?'marked':''}"></i>`:''}
      <header>${seq?`<div class="segments">${frames.map((_,i)=>`<i class="${i<=index?'seen':''}"></i>`).join('')}</div>`:''}
      <div class="reel-row"><small>${label}</small>${previous?button(previous,'Назад'):''}${moving()?button('pause','Пауза'):''}${button('exit','Выход')}</div></header>
      <section class="reel-copy" aria-live="polite" tabindex="-1">
        <small>${tag}${seq?`　${index+1} / ${frames.length}`:''}</small>
        ${dark?'':`<h2>${title}</h2>${text?`<p>${text}</p>`:''}`}
        ${['photos','notes'].includes(screen)?`<small>${archive?'Прошлая неделя':'Эта неделя'} · Понедельник</small>`:''}
        ${seq?controls():phone[screen]?phoneControls():button('exit','К главам')}
      </section></section>`;
    const copy=dialog.querySelector('.reel-copy');
    dialog.firstElementChild.classList.toggle('long',scrollable(copy));
    if(screen==='mirror')condensation(dialog.querySelector('canvas'),()=>act('clear'));
    if(seq&&!movie&&!yard&&!index&&!paused)sound.play('write');
    pause(paused);
    const target=focus&&dialog.querySelector(`[data-reel="${focus}"]`);
    (target||dialog.querySelector('.reel-copy')).focus({preventScroll:true});
  }
  function act(action){
    if(action==='exit')return close();
    if(action==='pause')return pause(!paused);
    if(action==='visit'){close();visit(frames[index][4]);return}
    if(action==='prev'||action==='next')return step(action==='prev'?-1:1);
    if(action==='repeat'){paused=false;index=0}
    else if(action==='archive')archive=1-archive;
    else if(action==='other')reply=null;
    else if(action.startsWith('say')){reply=Number(action.at(-1));game.reelReply=reply;persist()}
    else {screen=action;archive=0;if(screen==='messages')reply=null}
    render();
  }
  dialog.onclick=e=>{const action=e.target.closest('button')?.dataset.reel;if(action)act(action)};
  const scrollable=target=>{const box=target.closest('.reel-copy');return box&&box.scrollHeight>box.clientHeight+1};
  dialog.onkeydown=e=>{
    if(!sequence()||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();step(1);return}
    if(!['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)||scrollable(e.target))return;
    e.preventDefault();step(['ArrowDown','ArrowRight'].includes(e.key)?1:-1);
  };
  let start,wheelEnd=0,delta=0,locked=false;
  dialog.onpointerdown=e=>{start=sequence()&&e.isPrimary&&!e.target.closest('button')&&!scrollable(e.target)?e:null};
  dialog.onpointercancel=()=>{start=null};
  dialog.onpointerup=e=>{
    if(!start||start.pointerId!==e.pointerId)return;
    const y=start.clientY-e.clientY,x=start.clientX-e.clientX;start=null;
    if(Math.abs(y)>Math.max(42,Math.abs(x)))step(Math.sign(y));
  };
  dialog.onwheel=e=>{
    if(!sequence()||scrollable(e.target)||e.ctrlKey)return;
    e.preventDefault();const now=performance.now();
    if(now>wheelEnd){locked=false;delta=0}
    wheelEnd=now+560;delta+=e.deltaY*(e.deltaMode?20:1);
    if(!locked&&Math.abs(delta)>30){locked=true;step(Math.sign(delta))}
  };
  const freeze=()=>pause(true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()},options);
  addEventListener('pagehide',freeze,options);
  addEventListener('resize',()=>{
    const copy=dialog.querySelector('.reel-copy');
    dialog.firstElementChild.classList.toggle('long',scrollable(copy));
  },options);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{paused=true;render()},options);
  render();
}

function particles(rain){
  return `<div aria-hidden="true" class="${rain?'drizzle':'motes'}">`+Array.from({length:rain?54:15},()=>{
    const z=Math.random();
    return `<i style="left:${Math.random()*105}%;opacity:${.1+.4*z};animation-duration:${rain?1.4-z:8+6*z}s;animation-delay:-${Math.random()*12}s"></i>`;
  }).join('')+'</div>';
}
