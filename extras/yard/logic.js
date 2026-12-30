const paths={
leaf:'M12 21v-8M12 16Q2 16 3 6q9 0 9 10Zm0-4Q12 3 21 3q0 9-9 9Z M2 13a10 10 0 0 0 20 0',
grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
audio:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6M19 6q6 6 0 12',
bag:'M5 10a7 7 0 0 1 14 0v9q0 2-2 2H7q-2 0-2-2Z M9 4V3a3 2 0 0 1 6 0v1M8 21v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6 M10 9h4',
full:'M8 4H4v4m12-4h4v4M8 20H4v-4m12 4h4v-4',close:'M6 6l12 12M18 6 6 18',right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',check:'M4 13l5 5L20 6',spark:'M12 1C11 9 9 11 1 12c8 1 10 3 11 11 1-8 3-10 11-11C15 11 13 9 12 1Z'};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const btn=(a,t,c='',l='')=>'<button type="button" class="'+c+'" data-a="'+a+'" '+(l?'aria-label="'+l+'" title="'+l+'"':'')+'>'+t+'</button>';
const flash={10:8,12:6,13:4,14:4,16:0,17:7,18:4,19:0};
const pad=n=>String(n).padStart(2,'0');
const key='yard-scenes-v1';
const items=[[11,0],[12,1],[14,0],[15,1],[16,0]];
const ids=files.map(f=>f.replace(/\.webp$/,''));
const gloss=[[62,53],[51,36],[51,60],[41,45],[57,46],[49,23],[78,19],[58,18],[84,14],[53,44],[70,10],[44,44],[44,43],[46,38],[69,53],[23,7],[76,37],[36,43],[82,15],[54,63]];
function soundscape(el){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return;
 const c=new AC(),src=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();
 const b=c.createBuffer(1,c.sampleRate*4,c.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 src.buffer=b;src.loop=true;src.connect(f);f.connect(v);v.connect(c.destination);f.type='lowpass';v.gain.value=0;src.start();
 return {c,change(kind){let wet=['water','glass','rain'].includes(kind);f.frequency.setTargetAtTime(wet?1750:450,c.currentTime,.25);v.gain.setTargetAtTime(wet?.084:.06,c.currentTime,.3)},
 tap(){let a=c.createBufferSource(),g=c.createGain(),p=c.createBiquadFilter();a.buffer=b;p.frequency.value=720;a.connect(p);p.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.32,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.095);a.start();a.stop(c.currentTime+.1)}};
}
class Yard extends HTMLElement{
 static get observedAttributes(){return ['scene']}
 constructor(){super();this.attachShadow({mode:'open'});this.onKey=this.onKey.bind(this);this.hide=()=>{if(this.audio){if(document.hidden)this.audio.c.suspend();else this.audio.c.resume().catch(()=>{})}this.effects()}}
 connectedCallback(){
 this.emb=this.localName==='yard-picture';this.$=s=>this.shadowRoot.querySelector(s);
 this.data={i:0,done:[]};this.fs=false;this.pick=-1;this.open=false;
 if(!this.emb&&!this.hasAttribute('ephemeral'))try{let v=JSON.parse(localStorage.getItem(key));if(v&&Number.isInteger(v.i)&&v.i>=0&&v.i<20&&Array.isArray(v.done))this.data=v}catch{}
 this.i=this.index(this.getAttribute('scene'))??this.data.i;
 this.shadowRoot.innerHTML='<style>'+css+'</style><div class="app '+(this.emb?'embedded':'')+'">'+
 (this.emb?'':'<header><div class="brand">'+icon('leaf')+'Свой путь</div>'+btn('sound',icon('mute'),'ico','Включить звуки')+btn('menu',icon('grid')+'Сцены','pill')+'</header>')+
 '<div class="art"><div class="fill"></div><div class="frame"><img draggable="false" alt=""><canvas aria-hidden="true"></canvas><div class="glow"></div><div class="spots"></div></div>'+btn('then','Вспомнить','memory')+btn('view',icon('full'),'ico view','Только картинка')+'</div>'+
 (this.emb?'':'<main class="side"><div class="page" aria-live="polite"></div></main><footer><div class="bar"></div><nav class="steps" aria-label="Кадры шага"></nav></footer>')+
 '<dialog aria-label="Подробности"><div class="sheet"></div></dialog></div>';
 this.el=this.$('.app');this.dlg=this.$('dialog');this.stage=this.$('.art');this.frame=this.$('.frame');
 if(this.clicked)this.shadowRoot.removeEventListener("click",this.clicked);this.clicked=e=>{if(this.emb)e.stopPropagation();const b=e.target.closest('button');if(b)this.handle(b.dataset.a);else if(e.target===this.dlg)this.dlg.close();else if(this.fs&&this.stage.contains(e.target))this.handle('view')};
 this.dlg.onclose=()=>{if(this.emb){this.pick=-1;this.marks()}this.effects()};
 this.shadowRoot.addEventListener("click",this.clicked);this.obs=new ResizeObserver(()=>this.fit());this.obs.observe(this.stage);
 this.media=matchMedia('(prefers-reduced-motion: reduce)');this.media.addEventListener('change',this.hide);
 this.vis=true;this.io=new IntersectionObserver(a=>{this.vis=a[0].isIntersecting;this.effects()});this.io.observe(this);
 document.addEventListener('visibilitychange',this.hide);
 if(!this.emb){document.addEventListener('keydown',this.onKey);
 this.stage.ontouchstart=e=>{this.start=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null};
 this.stage.ontouchend=e=>{if(!this.start||e.touches.length)return;let dx=e.changedTouches[0].clientX-this.start[0],dy=e.changedTouches[0].clientY-this.start[1];this.start=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)this.go(this.i+Math.sign(-dx))}}
 this.go(this.i);
 }
 disconnectedCallback(){this.obs?.disconnect();this.io?.disconnect();cancelAnimationFrame(this.raf);this.media?.removeEventListener('change',this.hide);document.removeEventListener('keydown',this.onKey);document.removeEventListener('visibilitychange',this.hide);this.audio?.c.close();this.audio=null}
 attributeChangedCallback(k,o,v){if(o!==v&&this.isConnected&&this.stage)this.go(this.index(v)??0)}
 index(v){if(!v)return null;const p=ids.indexOf(v);if(p>=0)return p;return Number.isInteger(+v)&&+v>=1&&+v<=20?+v-1:null}
 onKey(e){if(this.dlg.open||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
 if(e.key==='Escape'){if(this.fs)this.handle('view');else if(this.past)this.handle('then');else if(this.pick>=0)this.handle('cancel')}
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();this.go(this.i+(e.key==='ArrowRight'?1:-1))}}
 save(){if(this.emb||this.hasAttribute('ephemeral'))return;this.data.i=this.i;try{localStorage.setItem(key,JSON.stringify(this.data))}catch{}}
 emit(type,detail={}){this.dispatchEvent(new CustomEvent('yard-'+type,{bubbles:true,composed:true,detail:{scene:ids[this.i],number:this.i+1,...detail}}))}
 get row(){return scenes[this.i]}
 get supports(){let set=new Set();for(const k of this.data.done){const [i,j]=String(k).split('-');const a=scenes[i]?.[3]?.[j]?.[6];if(a)set.add(a)}return set}
 done(j){return this.data.done.includes(this.i+'-'+j)}
 go(i){if(!Number.isInteger(i)||i<0||i>19)return;if(this.dlg.open)this.dlg.close();this.frame.querySelectorAll('.touch-light').forEach(t=>t.remove());this.i=i;this.pick=-1;this.save();
 this.past=false;this.stage.classList.remove('past');this.$('.memory').hidden=!(i in flash);this.$('.memory').textContent='Вспомнить';const img=this.$('.frame img');img.alt=this.row[0];img.src=urls[i];this.stage.style.setProperty('--image','url("'+urls[i]+'")');
 this.frame.classList.remove('in');void this.frame.offsetWidth;this.frame.classList.add('in');
 let g=this.$('.glow').style;g.setProperty('--x',gloss[i][0]+'%');g.setProperty('--y',gloss[i][1]+'%');g.setProperty('--flame',this.row[2]==='mist'?'#9460ce75':'#ffc16877');
 this.render();this.fit();this.effects();this.audio?.change(this.row[2]);this.emit('scene');this.el.scrollTop=0}
 fit(){const w=this.stage.clientWidth,h=this.stage.clientHeight;if(!w||!h)return;
 const ratio=[1,3,5,7].includes(this.past?flash[this.i]:this.i)?1:2/3;
 const size=Math.min(w,h*ratio);this.frame.style.width=size+'px';this.frame.style.height=size/ratio+'px';
 const c=this.$('canvas');c.width=Math.round(size);c.height=Math.round(size/ratio)}
 effects(){cancelAnimationFrame(this.raf);const canvas=this.$('canvas');if(!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,canvas.width,canvas.height);
 if(document.hidden||!this.vis||this.media.matches||this.dlg.open||this.fs||this.past||!this.isConnected)return;
 const k=this.row[2],rain=k==='rain'||k==='glass',mist=k==='mist',water=k==='water',embers=k==='ember';
 const points=Array.from({length:rain?92:mist?8:40},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);let last=0;
 const draw=t=>{this.raf=requestAnimationFrame(draw);if(t-last<38)return;last=t;const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);t/=1000;
 for(const [x,y,z,phi] of points){let X=x*W,Y=y*H;
 if(rain){if(k==='glass'&&x<.58)continue;Y=(y+t*(.14+.26*z))%1*H;X=(x+1-Y/H*.05)%1*W;ctx.lineWidth=.45+z*.6;ctx.strokeStyle='rgba(195,215,222,'+(.10+z*.24)+')';ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-1,Y+3+13*z);ctx.stroke()}
 else if(mist){X+=W*.16*Math.sin(.28*t+phi);Y=H*(.18+.46*y+.09*Math.sin(.43*t+phi));let r=W*(.1+.2*z),p=ctx.createRadialGradient(X,Y,0,X,Y,r);p.addColorStop(0,this.i===1?'#aaffc513':'#ce92ff15');p.addColorStop(1,'#c38dee00');ctx.fillStyle=p;ctx.fillRect(X-r,Y-r,r*2,r*2)}
 else if(water){ctx.fillStyle='rgba(255,221,157,'+(.17+.16*Math.sin(t*2+phi))+')';ctx.fillRect(W*(.69+.3*x)+6*Math.sin(t+phi),H*(.39+.10*y),3+12*z,1)}
 else{Y=(y+1-(t*(.006+z*.025)*(embers?2:1))%1)*H;X+=9*Math.sin(t*.6+phi);ctx.fillStyle='rgba('+(embers?'255,138,62,':'255,225,164,')+(.24+.23*Math.sin(t+phi))+')';ctx.beginPath();ctx.arc(X,Y,.4+z*1.35,0,Math.PI*2);ctx.fill()}
 }};this.raf=requestAnimationFrame(draw)}
 illuminate(t){
 if(this.media.matches||!this.frame.animate)return;
 const glint=document.createElement('i');glint.className='touch-light';
 glint.style.left=t[0]+'%';glint.style.top=t[1]+'%';this.frame.append(glint);
 const a=glint.animate([{opacity:0,transform:'scale(.1)'},{opacity:.75,offset:.24},{opacity:0,transform:'scale(1.6)'}],{duration:1250,easing:'ease-out'});a.onfinish=()=>glint.remove();
 }
 marks(){this.$('.spots').innerHTML=this.row[3].map((p,j)=>'<button type="button" class="mark '+(this.done(j)?'done ':'')+(this.pick===j?'active':'')+'" style="left:'+p[0]+'%;top:'+p[1]+'%;--delay:-'+j*.86+'s" data-a="spot-'+j+'" aria-label="'+p[2]+'" title="'+p[2]+'"><b>'+(this.done(j)?icon('check'):'')+'</b></button>').join('')}
 detail(){const p=this.row[3][this.pick];const ok=this.done(this.pick);
 return '<h1>'+p[2]+'</h1><p>'+(ok?p[5]:p[3])+'</p><div class="detail">'+btn('cancel',icon('left'),'ico','Вернуться к кадру')+(ok?btn('cancel',icon('check')+(p[6]?'Опора найдена':'К сцене'),'act'):btn('do',p[4]+icon('right'),'act'))+'</div>'}
 render(){this.marks();if(this.emb){if(this.pick>=0)this.sheet(this.detail());return}
 const i=this.i,s=i<10?0:1,spots=this.row[3],count=spots.filter((p,j)=>this.done(j)).length;
 const meta='<div class="meta">Шаг 0'+(s+1)+' · '+(s?'Надежда':'Признание')+'<span class="num">'+pad(i%10+1)+' / 10</span></div>';
 this.$('.page').innerHTML=meta+(this.pick<0?'<h1>'+this.row[0]+'</h1><p>'+this.row[1]+'</p><div class="quest">'+icon('spark')+(count===spots.length?'Все детали открыты':count?'Открыто '+count+' из '+spots.length:'Коснись огоньков на картинке')+'</div><div class="trail">'+spots.map((p,j)=>btn('spot-'+j,(this.done(j)?icon('check'):'<i></i>')+p[2],'chip')).join('')+'</div>':this.detail());
 this.$('.side').scrollTop=0;
 this.$('.bar').innerHTML=btn('bag',icon('bag')+'Опоры '+this.supports.size+'/5','bag')+btn('prev',icon('left'),'back','Назад')+btn('next',(i===19?'Итоги':i===9?'Шаг 2':'Дальше')+icon('right'),'next');
 this.$('.back').disabled=i===0;
 if(this.tabSide===s){this.$('.steps').querySelectorAll('button').forEach((el,n)=>el.classList.toggle('current',n===i%10));return}this.tabSide=s;this.$('.steps').innerHTML=urls.slice(s*10,s*10+10).map((u,n)=>btn('go-'+(n+s*10),'<img src="'+u+'" alt="">',n===i%10?'current':'',scenes[n+s*10][0])).join('')}
 sheet(s){this.$('.sheet').innerHTML=s;if(!this.dlg.open)this.dlg.showModal();this.dlg.scrollTop=0;this.effects();this.$('dialog button')?.focus({preventScroll:true})}
 head(t){return '<div class="row"><h2>'+t+'</h2>'+btn('close',icon('close'),'ico','Закрыть')+'</div>'}
 menu(s){this.sheet(this.head('Сцены')+'<div class="tabs">'+['1. Признание','2. Надежда'].map((a,i)=>btn('tab-'+i,a,i===s?'selected':'')).join('')+'</div><div class="grid">'+urls.slice(s*10,s*10+10).map((u,j)=>{let n=j+s*10;return btn('go-'+n,'<img alt="" src="'+u+'"><small>'+pad(j+1)+'</small>'+scenes[n][0],'tile '+(n===this.i?'current':''))}).join('')+'</div>')}
 bag(end=false){const set=this.supports;
 this.sheet(this.head(end?'До рассвета':'Мои опоры')+'<p>'+(end?(set.size?'К утру я запомнил, что помогло мне продержаться эту ночь.':'За окном светает. Я вспоминаю, кто был рядом со мной на этой неделе.'):'Открывай детали второго шага. К каждой опоре можно вернуться, нажав на неё здесь.')+'</p>'+
 items.map(([i,j])=>{let p=scenes[i][3][j];return btn('item-'+i+'-'+j,'<img src="'+urls[i]+'" alt=""><span>'+p[6]+'<small>'+(set.has(p[6])?'В рюкзаке':'Открыть эпизод')+'</small></span>'+icon(set.has(p[6])?'check':'right'),'item')}).join('')+
 (end?btn('go-0','К началу истории'+icon('right'),'next'):'')+(!this.emb&&this.data.done.length?btn('reset','Сбросить находки','quest'):''));
 if(end)this.emit('end',{supports:[...set]})}
 handle(a){if(!a)return;const [k,p,q]=a.split('-');const n=+p;
 if(k!=='sound')this.audio?.tap();
 if(k==='then'||(this.past&&k!=='sound')){
 this.past=!this.past;
 this.stage.classList.toggle('past',this.past);this.$('.memory').textContent=this.past?'К настоящему':'Вспомнить';
 let j=this.past?flash[this.i]:this.i;
 const photo=this.$('.frame img');photo.src=urls[j];photo.alt=scenes[j][0];
 this.stage.style.setProperty('--image','url("'+urls[j]+'")');
 this.frame.classList.remove('in');void this.frame.offsetWidth;this.frame.classList.add('in');
 this.fit();this.effects();if(k==='then')return;
 }
 switch(k){
 case 'menu':this.menu(this.i<10?0:1);break;
 case 'tab':this.menu(n);break;
 case 'close':this.dlg.close();break;
 case 'bag':this.bag();break;
 case 'reset':this.sheet(this.head('Сбросить находки?')+'<p>Все отметки в этой истории исчезнут. Это не затронет дневник и прохождение в приложении.</p>'+btn('confirm','Сбросить','next')+btn('close','Отмена','quest'));break;
 case 'confirm':this.data.done=[];this.go(0);break;
 case 'go':this.go(n);break;
 case 'prev':this.go(this.i-1);break;
 case 'next':if(this.i<19)this.go(this.i+1);else this.bag(true);break;
 case 'view':this.fs=!this.fs;this.el.classList.toggle('plain',this.fs);this.stage.classList.toggle('clear',this.fs);this.$('.view').innerHTML=icon(this.fs?'close':'full');this.$('.view').setAttribute('aria-label',this.$('.view').title=this.fs?'Вернуться':'Только картинка');this.effects();break;
 case 'item':this.go(n);this.handle('spot-'+q);break;
 case 'spot':this.pick=this.pick===n?-1:n;this.render();if(this.pick>=0){this.emit('inspect',{point:n,label:this.row[3][n][2]});if(!this.emb)this.$('.act').focus({preventScroll:true})}break;
 case 'cancel':if(this.emb){this.dlg.close();break}this.pick=-1;this.render();break;
 case 'do':{if(this.pick<0)break;if(!this.done(this.pick))this.data.done.push(this.i+'-'+this.pick);this.save();let t=this.row[3][this.pick];this.illuminate(t);this.emit('action',{point:this.pick,label:t[4],support:t[6]||null});this.render();if(!this.emb)this.$('.act').focus({preventScroll:true});break}
 case 'sound':{const b=this.$('[data-a=sound]');if(this.audio){this.audio.c.close();this.audio=null}else{try{this.audio=soundscape(this);if(!this.audio)throw Error();this.audio.c.resume().catch(()=>{});this.audio.change(this.row[2])}catch{this.sheet(this.head('Звук недоступен')+'<p>Этот браузер не поддерживает воспроизведение звуков. Все сцены доступны без них.</p>');break}}b.innerHTML=icon(this.audio?'audio':'mute');b.setAttribute('aria-label',b.title=this.audio?'Выключить звуки':'Включить звуки');break}
 }}}
if(!customElements.get('yard-story'))customElements.define('yard-story',Yard);
if(!customElements.get('yard-picture'))customElements.define('yard-picture',class extends Yard{});
