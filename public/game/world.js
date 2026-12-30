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
  const hd=(wide.matches||desktop)&&!['low','medium'].includes(prefs.quality);
  scene.style.setProperty('--wide',hd?`url('../hd/${mode==='yard'?'yard':'room'}.webp')`:'none');
  canvas.width=Math.min(innerWidth,1600);canvas.height=Math.min(innerHeight,1000);
  const active=!document.hidden&&moving()&&!document.querySelector('dialog[open]');
  document.body.classList.toggle('still',!active);
  if(active&&ctx)raf=requestAnimationFrame(draw);
}
export function paint(view,step,supports){
  mode=view.name==='fight'?'battle':view.name==='diary'||step===1||view.id==='step02-night'?'room':'yard';
  light=supports;
  scene.dataset.mode=mode;scene.style.setProperty('--light',String(supports/5));
  document.body.dataset.chapter=view.id||view.name;
  refresh();
}
window.addEventListener('pointermove',e=>{
  if(!moving()||!wide.matches||e.pointerType!=='mouse')return;
  scene.style.setProperty('--pan',`${(e.clientX/innerWidth-.5)*18}px`);
});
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
