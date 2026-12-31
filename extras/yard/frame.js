// Один холст и события для демонстрации и встроенной иллюстрации.
class YardFrame extends HTMLElement {
 emit(type,detail={}){this.dispatchEvent(new CustomEvent('yard-'+type,{bubbles:true,composed:true,detail:{scene:this.sceneId,number:this.i+1,...detail}}))}
 effects(){cancelAnimationFrame(this.raf);const canvas=this.$('canvas');if(!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,canvas.width,canvas.height);
 this.frame.classList.toggle('still',document.hidden||!this.vis||!!this.dlg?.open||this.media.matches);
 if(document.hidden||!this.vis||this.media.matches||this.dlg?.open||this.fs||this.past||!this.isConnected)return;
 const k=this.effect,rain=k==='rain'||k==='glass',mist=k==='mist',water=k==='water',embers=k==='ember';
 const points=Array.from({length:rain?92:mist?8:40},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);let last=0;
 const draw=t=>{this.raf=requestAnimationFrame(draw);if(t-last<38)return;last=t;const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);t/=1000;
 for(const [x,y,z,phi] of points){let X=x*W,Y=y*H;
 if(rain){if(k==='glass'&&x<.58)continue;Y=(y+t*(.14+.26*z))%1*H;X=(x+1-Y/H*.05)%1*W;ctx.lineWidth=.45+z*.6;ctx.strokeStyle='rgba(195,215,222,'+(.10+z*.24)+')';ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-1,Y+3+13*z);ctx.stroke()}
 else if(mist){X+=W*.16*Math.sin(.28*t+phi);Y=H*(.18+.46*y+.09*Math.sin(.43*t+phi));let r=W*(.1+.2*z),p=ctx.createRadialGradient(X,Y,0,X,Y,r);p.addColorStop(0,this.greenMist?'#aaffc513':'#ce92ff15');p.addColorStop(1,'#c38dee00');ctx.fillStyle=p;ctx.fillRect(X-r,Y-r,r*2,r*2)}
 else if(water){ctx.fillStyle='rgba(255,221,157,'+(.17+.16*Math.sin(t*2+phi))+')';ctx.fillRect(W*(.69+.3*x)+6*Math.sin(t+phi),H*(.39+.10*y),3+12*z,1)}
 else{Y=(y+1-(t*(.006+z*.025)*(embers?2:1))%1)*H;X+=9*Math.sin(t*.6+phi);ctx.fillStyle='rgba('+(embers?'255,138,62,':'255,225,164,')+(.24+.23*Math.sin(t+phi))+')';ctx.beginPath();ctx.arc(X,Y,.4+z*1.35,0,Math.PI*2);ctx.fill()}
 }};this.raf=requestAnimationFrame(draw)}
 illuminate(t){
 if(this.media.matches||!this.frame.animate)return;
 const glint=document.createElement('i');glint.className='touch-light';
 glint.style.left=t[0]+'%';glint.style.top=t[1]+'%';this.frame.append(glint);
 const a=glint.animate([{opacity:0,transform:'scale(.1)'},{opacity:.75,offset:.24},{opacity:0,transform:'scale(1.6)'}],{duration:1250,easing:'ease-out'});a.onfinish=()=>glint.remove();
 }
}
