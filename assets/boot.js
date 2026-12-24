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

 function target(rect){
  if(typeof pc==='object'&&pc?.bootScreen)return pc.bootScreen(rect);
  const lite=document.getElementById('lite-screen').getBoundingClientRect();
  if(lite.width)return {transform:'translate('+(lite.left-rect.left)+'px,'+(lite.top-rect.top)+'px) scale('+
    lite.width/rect.width+','+lite.height/rect.height+')'};
 }

 // The display texture is already painted by the first Three.js frame.
 after(940,()=>{
  let face=target(screen.getBoundingClientRect())?.face;
  const smile=document.querySelector('#lite-screen .lite-smile');
  if(!face&&smile){
   face=document.createElement('div');
   face.append(smile.cloneNode(true));
  }
  if(!face)return;
  face.className='boot-face';
  screen.append(face);
  boot.querySelector('.boot-prompt').animate([{opacity:1},{opacity:0}],{duration:115,fill:'forwards'});
  boot.addEventListener('close',()=>face.remove(),{once:true});
 });
 after(1210,()=>{
  if(!screen.animate||motion.matches){close();return}
  const rect=screen.getBoundingClientRect(),end=target(rect);
  if(!end){
   boot.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).onfinish=close;
   return;
  }
  window.addEventListener('resize',close,options);
  const timing={duration:820,easing:'cubic-bezier(.58,.02,.12,1)'};
  // Keep the computer behind the glass during the crossfade, even on wide screens.
  const center=new DOMPoint(rect.width/2,rect.height/2);
  const dest=center.matrixTransform(new DOMMatrix(end.transform));
  const shift='translate('+(center.x-dest.x/dest.w)+'px,'+(center.y-dest.y/dest.w)+'px)';
  const desk=document.getElementById('stage').animate([{transform:shift},{transform:'none'}],timing);
  boot.addEventListener('close',()=>desk.cancel(),{once:true});
  const fade=(el,delay,time)=>el.animate([{opacity:1},{opacity:0}],{duration:time,delay,fill:'forwards'});
  fade(boot.querySelector('button'),0,150);
  fade(boot.querySelector('.boot-paper'),305,425);
  fade(screen,625,195);
  screen.animate([{transform:'none'},{transform:end.transform}],timing).onfinish=close;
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
  if(!boot.open||ms>1250)return;
  requestAnimationFrame(reflect);
  if(ms-last<32)return;
  last=ms;
  const t=ms*.0019;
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
