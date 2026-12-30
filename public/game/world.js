import {themes} from "./themes.js";
import {prefs,desktop} from './platform.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const wide=matchMedia('(min-width: 960px) and (hover:hover)');
const scene=document.createElement('div');
scene.id='world';scene.setAttribute('aria-hidden','true');scene.innerHTML='<div></div><canvas></canvas>';
document.body.prepend(scene);
const canvas=scene.lastChild,ctx=canvas.getContext('2d');
let raf,last=0,mode='',light=0;
const particles=Array.from({length:190},()=>[Math.random(),Math.random(),Math.random()]);
export const moving=()=>prefs.motion&&!reduced.matches&&prefs.quality!=='low';
function draw(t){
  raf=requestAnimationFrame(draw);
  if(t-last<(prefs.quality==='ultra'?15:32))return;last=t;
  const w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  const rain=mode==='yard'&&light<3,fire=mode==='battle';
  let count=rain?150:60;
  if(prefs.quality==='auto'||prefs.quality==='medium')count/=2;
  for(let i=0;i<count;i++){
    const [x,y,z]=particles[i];
    const depth=.35+z*.65;
    const v=(y+t*depth*(rain?.00065:-.00003))%1;
    const a=w*x+(rain?-v*36:15*Math.sin(t*.0005+y*7)),b=h*((1+v)%1);
    ctx.globalAlpha=depth*(rain?.27:.24+.2*Math.cos(t*.002+x*50));
    if(rain){ctx.strokeStyle='#c2dcff';ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a-1,b+depth*18);ctx.stroke()}
    else{ctx.fillStyle=fire?'#ff8c56':'#ffd78a';ctx.fillRect(a,b,depth*3,depth*3)}
  }
}
function refresh(){
  cancelAnimationFrame(raf);
  const hd=(desktop||wide.matches&&navigator.onLine&&!navigator.connection?.saveData)&&!['low','medium'].includes(prefs.quality);
  scene.style.setProperty('--wide',hd?`url('../hd/${mode==='yard'?'yard':'room'}.webp')`:'none');
  const auto=prefs.quality==='auto'||prefs.quality==='medium';
  const ratio=Math.min(1,(auto?960:1600)/innerWidth,(auto?600:1000)/innerHeight);
  const width=Math.round(innerWidth*ratio),height=Math.round(innerHeight*ratio);
  if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;
  ctx?.clearRect(0,0,width,height);
  const active=!document.activeElement?.matches("textarea")&&!document.hidden&&moving()&&!document.querySelector('dialog[open]');
  document.body.classList.toggle('still',!active);
  if(active&&ctx)raf=requestAnimationFrame(draw);
}
export function paint(view,step,supports){
  const theme=themes[step];
  for(const [key,val] of [["--sage",theme?.[1]],["--panel",theme?.[2]]])document.body.style.setProperty(key,val||"");
  document.body.dataset.theme=theme?.[0]||"";
  mode=view.name==="fight"?"battle":view.name==="diary"||view.id==="step02-night"?"room":theme?.[3]||"yard";
  light=supports;
  scene.dataset.mode=mode;scene.style.setProperty('--light',String(supports/5));
  document.body.dataset.chapter=view.id||view.name;
  refresh();
}
window.addEventListener('pointermove',e=>{
  if(!moving()||!wide.matches||e.pointerType!=='mouse')return;
  scene.style.setProperty('--pan',`${(e.clientX/innerWidth-.5)*18}px`);
});
document.addEventListener("focusin",e=>{if(e.target.matches("textarea"))refresh()});
document.addEventListener("focusout",e=>{if(e.target.matches("textarea"))refresh()});
window.addEventListener('resize',refresh);reduced.addEventListener('change',refresh);
document.addEventListener('visibilitychange',refresh);
new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-quality','data-motion']});
new MutationObserver(refresh).observe(document.body,{childList:true});

const pulses={
  will:['#84cbff','scale(.6)','scale(1.3)'],
  pause:['#96e8cf','scale(.45)','scale(1.15)'],
  call:['#f5ba66','scale(.01,1) rotate(60deg)','scale(.06,3) rotate(60deg)'],
  truth:['#fafaff','skewX(25deg)','skewX(-35deg)'],
  group:['#efca87','scale(.5)','scale(.9)'],
  admit:['#c9adff','rotate(0) scale(.8)','rotate(45deg) scale(1.6)']
};
export function impact(id,before,after){
  const foe=document.querySelector('.g-foe');
  if(!foe||!moving())return;
  const [color,start,end]=pulses[id]||pulses.will;
  const ring=document.createElement('span');ring.className='pulse '+id;ring.style.color=color;
  foe.append(ring);
  const effect=ring.animate([{transform:start,opacity:.8},{transform:end,opacity:0}],{duration:id==='pause'?1100:550,easing:'ease-out'});
  effect.onfinish=()=>ring.remove();
  const img=foe.querySelector('img');
  if(before.foe>after.foe)img.animate([{transform:'scale(.94) translateX(4px)'},{transform:'none'}],{duration:260});
  if(after.log.some(l=>l.hit==='you')) document.querySelector('.g-bar-you')?.animate([{translate:'-3px'},{translate:'3px'},{translate:'0'}],{delay:200,duration:210});
  if(!before.open&&after.open)foe.animate([{boxShadow:'0 0 0 3px #d5afff'},{boxShadow:'0 0 40px 18px #9865ce00'}],{duration:800});
}

export function mapCamera(map){
  if(!map)return;
  const layer=document.createElement('div');layer.className='map-layer';
  layer.append(...map.childNodes);map.append(layer);
  const controls=document.createElement('div');controls.className='camera-tools';
  controls.innerHTML='<button aria-label="Отдалить">−</button><button aria-label="Вернуть центр">Центр</button><button aria-label="Приблизить">+</button>';
  map.after(controls);
  let zoom=1,x=0,y=0,drag=null;
  const clamp=(v,n)=>Math.max(-n,Math.min(n,v));
  function update(delta=0){
    zoom=Math.max(1,Math.min(2,zoom+delta));
    x=clamp(x,map.clientWidth*(zoom-1)/2);y=clamp(y,map.clientHeight*(zoom-1)/2);
    layer.style.transform=`translate(${x}px,${y}px) scale(${zoom})`;
    layer.style.touchAction=zoom>1?'none':'pan-y';
  }
  controls.children[0].onclick=()=>update(-.25);controls.children[1].onclick=()=>update(-1);controls.children[2].onclick=()=>update(.25);
  layer.onwheel=e=>{if(!e.ctrlKey&&!e.metaKey&&document.activeElement?.closest('.g-courtyard')){e.preventDefault();update(-Math.sign(e.deltaY)*.1)}};
  layer.tabIndex=0;layer.setAttribute('aria-label','Панорама двора. Колесо — масштаб, стрелки — перемещение.');
  layer.onpointerdown=e=>{if(!e.target.closest('button')&&zoom>1){drag=[e.clientX-x,e.clientY-y];layer.setPointerCapture(e.pointerId)}};
  layer.onpointermove=e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];update()}};
  layer.onlostpointercapture=()=>{drag=null};
  layer.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();x+=e.key==='ArrowRight'?-35:e.key==='ArrowLeft'?35:0;y+=e.key==='ArrowDown'?-35:e.key==='ArrowUp'?35:0;update()};
  layer.onfocusin=e=>{if(e.target.matches('button')&&zoom>1){x=(map.clientWidth/2-e.target.offsetLeft)*zoom;y=(map.clientHeight/2-e.target.offsetTop)*zoom;update()}};
}

// Optional room observations are presentation only. They never access the save.
export function detailButton(header,detail,play){
  if(!header||!detail)return;
  const [name,note,path]=detail;
  const button=document.createElement('button');button.className='detail-button';
  button.textContent=name;button.title='Рассмотреть: '+name;
  header.insertBefore(button,header.querySelector('.g-sound'));
  button.onclick=()=>{
    const modal=document.createElement('dialog');modal.className='yard-panel observation';
    modal.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path/></svg><h2></h2><p></p><button class="g-btn g-primary">Вернуться</button>';
    modal.querySelector('path').setAttribute('d',path);
    modal.querySelector('h2').textContent=name;modal.querySelector('p').textContent=note;
    const state='detail-'+performance.now();
    const back=()=>modal.close();
    modal.querySelector('button').onclick=back;
    modal.onclose=()=>{
      removeEventListener('popstate',back);
      if(history.state?.detail===state)history.back();
      modal.remove();button.focus({preventScroll:true});
    };
    document.body.append(modal);modal.showModal();play();
    history.pushState({detail:state},'');addEventListener('popstate',back);
  };
}
