// A brief reflection on the glass, then hand the picture to the actual CRT.
(()=>{
 const boot=document.getElementById('boot');
 if(!boot.open)return;
 const screen=boot.querySelector('.boot-screen');
 const flow=boot.querySelector('.boot-flow');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const close=()=>boot.close();
 const after=(time,fn)=>setTimeout(()=>{if(boot.open)fn()},Math.max(0,boot.startedAt+time-performance.now()));
 const listeners=new AbortController();
 const options={signal:listeners.signal};
 motion.addEventListener('change',close,options);
 window.addEventListener('hashchange',close,options);
 window.addEventListener('pagehide',close,options);
 boot.onclose=()=>{
  listeners.abort();
  boot.remove();
 };

 // Simulated telemetry for a Go real-time bidding service.
 const throughput=boot.querySelector('.boot-log strong');
 after(1650,()=>throughput.textContent='48,104 rps');
 after(1880,()=>throughput.textContent='48,372 rps');

 function pullBackLite(rect){
  const base=document.getElementById('lite-pc');
  const r=document.getElementById('lite-screen').getBoundingClientRect();
  if(!r.width)return;
  const b=base.getBoundingClientRect();
  const x=r.left+r.width/2,y=r.top+r.height/2;
  const dx=rect.left+rect.width/2-x,dy=rect.top+rect.height/2-y;
  const start='translate('+dx+'px,'+dy+'px) scale('+rect.width/r.width+')';
  const shot=base.animate([{transform:start},{transform:'none'}],{
   duration:1120,delay:200,easing:'ease-in-out',fill:'backwards'
  });
  base.style.transformOrigin=(x-b.left)+'px '+(y-b.top)+'px';
  shot.onfinish=close;
  return ()=>{shot.cancel();base.style.removeProperty('transform-origin')};
 }

 after(2090,()=>{
  if(!screen.animate||motion.matches){close();return}
  const rect=screen.getBoundingClientRect();
  const stop=typeof pc==='object'&&pc?.pullBack?pc.pullBack(rect,close):pullBackLite(rect);
  if(!stop){
   boot.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).onfinish=close;
   return;
  }
  boot.addEventListener('close',stop,{once:true});
  window.addEventListener('resize',close,options);
  boot.classList.add('revealing');
  // Crossfade while both screens are aligned, before the camera starts moving.
  const fade=(el,ms)=>el.animate([{opacity:1},{opacity:0}],{duration:ms,easing:'ease-in-out',fill:'forwards'});
  fade(boot.querySelector('button'),140);
  fade(boot.querySelector('.boot-paper'),365);
  fade(screen,235);
 });

 // Sample a strip of silver and sage at varying heights to get ripples.
 // A small 2D canvas keeps the effect independent from WebGL and the scene.
 const ctx=flow.getContext('2d',{alpha:false});
 if(!ctx)return;
 const {width:w,height:h}=flow;
 const ramp=ctx.createLinearGradient(0,0,w,0);
 for(const [at,color] of [
  [0,'#1d2826'],[.27,'#0e1616'],[.38,'#263831'],[.46,'#91a399'],[.49,'#eff8ee'],
  [.52,'#95b3a5'],[.56,'#243831'],[.6,'#101917'],[.69,'#384b46'],[.74,'#b4c6bc'],
  [.76,'#fcfff5'],[.77,'#c7dfcb'],[.79,'#455d52'],[.85,'#111815'],[1,'#76877f']
 ])ramp.addColorStop(at,color);
 ctx.fillStyle=ramp;
 ctx.fillRect(0,0,w,1);
 const palette=new Uint32Array(ctx.getImageData(0,0,w,1).data.buffer);
 const image=ctx.createImageData(w,h),pixels=new Uint32Array(image.data.buffer);
 const {sin,cos}=Math;
 let last=-100;
 function reflect(now){
  const ms=now-boot.startedAt;
  if(!boot.open||ms>2200)return;
  requestAnimationFrame(reflect);
  if(ms-last<32)return;
  last=ms;
  const t=ms*.00155;
  for(let y=0;y<h;y++){
   const v=y/h,phase=cos(v*5.2+t)*1.5;
   for(let x=0;x<w;x++){
    const u=x/w;
    const wave=sin(4.6*u+t+phase)+.35*cos(9*u-3*v-t);
    const fold=sin(3.4*v+3.1*u+.6*wave-t*.5);
    const a=.1+.43*v+.17*u*u+.24*v*wave-.19*fold;
    pixels[y*w+x]=palette[Math.max(0,Math.min(w-1,Math.floor(w*a)))];
   }
  }
  ctx.putImageData(image,0,0);
 }
 reflect(performance.now());
})();
