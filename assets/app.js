const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const projects=[
 ['Такт','tact','Таймер для работы и отдыха. Закрепляется поверх окон и сворачивается в трей.','C# · WPF · .NET','#637e69','Таймер'],
 ['Evo Messenger','evo-messenger','Чат на WebSocket. Проследи путь сообщения от отправки до доставки.','Go · Gin · Kafka · PostgreSQL','#708587','Мессенджер'],
 ['Mini Cloud','go-mini-cloud','S3-хранилище. Загружает файл по частям и находит дубликаты.','Go · Streaming I/O · WAL','#8c9069','Хранилище'],
 ['Task Bot','bot-tg-order','Telegram-бот для заказов. Добавь заказ в очередь и отметь его выполненным.','Go · Telegram Bot API · Docker','#887c8d','Бот']
];
let pc,page='home',current=0,audio,sound=false;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
function tickSound(){
 if(!sound||!window.AudioContext)return;
 audio??=new AudioContext();
 const tone=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
 tone.type='triangle';tone.connect(v);v.connect(audio.destination);
 tone.frequency.setValueAtTime(810,t);tone.frequency.exponentialRampToValueAtTime(158,t+.065);
 v.gain.setValueAtTime(.085,t);v.gain.exponentialRampToValueAtTime(.0001,t+.078);
 tone.start(t);tone.stop(t+.08)
}

function projectAt(i){
 current=i;
 pc?.mount?.(i);
 pc?.change('projects',i);
}
function selectDisk(i){
 if(document.body.classList.contains('using-crt'))return;
 projectAt(i);
 window.openMonitor('promo');
}
$('.disks').innerHTML=projects.map(([name,repo,info,tech],i)=>
 '<div class="work-row">'+
 '<button class="disk" aria-label="Запустить '+name+'" aria-describedby="description-'+i+'" aria-haspopup="dialog" data-disk="'+i+'">'+
 '<b data-code>'+name+'</b><small data-code>Демо</small></button>'+
 '<a class="source" href="https://github.com/Lodusz/'+repo+'" target="_blank" rel="noopener" aria-label="Код '+name+' на GitHub" title="'+name+' · '+tech+'"><span data-code>Код</span></a>'+
 '<span hidden id="description-'+i+'">'+info+' '+tech+'</span></div>').join('');
for(const button of all('.disk')){
 const preview=()=>{if(!document.body.classList.contains('using-crt'))pc?.preview(+button.dataset.disk)};
 button.onpointerenter=e=>{if(e.pointerType==='mouse')preview()};
 button.onpointerleave=()=>pc?.preview(null);
 button.onfocus=()=>{if(button.matches(':focus-visible'))preview()};
 button.onblur=()=>pc?.preview(null);
}
// The page scrolls normally. Only the single workstation and its backdrop are fixed.
const sections=all('.text section'),stage=$('#stage'),wash=$('.wash');
const views=sections.map(panel=>panel.id.replace('-panel',''));
const compact=matchMedia('(max-width: 800px) and (min-height:511px), (max-aspect-ratio: 1/1)');
const clamp01=n=>Math.min(1,Math.max(0,n));
const ease=n=>{n=clamp01(n);return n*n*(3-2*n)};
let stops=[],active=-1;

function setView(index){
 if(index===active)return;
 active=index;
 page=views[index];
 document.body.dataset.view=page;
 contactDisplay.connect(page==='contact'?()=>pc?.redrawContact?.():null);
 for(const link of all('nav a')){
  if(link.dataset.view===page)link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current');
 }
 pc?.change(page,current);
}
// Preserve native scrolling (including touch and keyboard). Smooth the camera,
// without snapping the reader to a specific page or intercepting the wheel.
let scrollFrame=0,position=0,lastTime=0,lastScroll=0;
let printPosition=0;
function measure(){
 fitTitles();
 const distance=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 const old=stops.at(-1);
 stops=views.map((_,k)=>distance*k/(views.length-1));
 if(old&&Math.abs(distance-old)>2){
  window.scrollTo({top:position*distance/(views.length-1),behavior:'instant'});
 }
 compose(true);
}
function compose(immediate=false,now=performance.now()){
 cancelAnimationFrame(scrollFrame);
 scrollFrame=0;
 if(document.body.classList.contains('using-crt'))return;
 const target=clamp01(scrollY/stops.at(-1))*(views.length-1);
 const previous=position;
 const delta=Math.min(35,Math.max(1,now-lastTime));
 lastTime=now;
 if(immediate||reduceMotion.matches||Math.abs(position-target)<.0006)position=target;
 else position+=(target-position)*(1-Math.exp(-delta/72));
 let moving=position!==target;
 const still=immediate||now-lastScroll>140;
 if(!still&&!reduceMotion.matches)moving=true;
 const i=Math.min(Math.floor(position),views.length-2);
 const fraction=position-i;
 const next=i+(fraction>=.5?1:0);
 const t=reduceMotion.matches?next-i:ease((fraction-.235)/.53);
 const mix=nums=>nums[i]+(nums[i+1]-nums[i])*t;
 const arc=Math.sin(Math.PI*t);
 const x=compact.matches?50:mix([62,28,68,50]);
 stage.style.setProperty('--cx',x+'vw');
 stage.style.setProperty('--drop',(compact.matches?0:arc*5.2)+'svh');
 wash.style.transform='translate3d(0,'+(104*(1-mix([0,1,0,0])))+'%,0)';
 // Finish the nearest legible composition if scrolling pauses. Nothing
 // writes to scrollTop here, and reversing direction rewinds the same masks.
 const resting=still&&position===target;
 const edge=Math.min(fraction,1-fraction);
 const rest=edge<.29?Math.round(position):i+.5;
 // When a finger starts moving again, never scrub backwards to catch up
 // with a finished reveal. Wait until the physical scroll passes it.
 const forward=position>previous||position===previous&&target>position;
 const scrub=forward?Math.max(printPosition,position):Math.min(printPosition,position);
 const goal=reduceMotion.matches?next:resting?rest:scrub;
 if(immediate||reduceMotion.matches||Math.abs(printPosition-goal)<.0008)printPosition=goal;
 else{
  printPosition+=(goal-printPosition)*(1-Math.exp(-delta/(resting?99:18)));
  moving=true;
 }
 const chapter=Math.min(views.length-2,Math.floor(printPosition));
 spread(chapter,printPosition-chapter);
 sections.forEach((section,k)=>{
  const d=printPosition-k;
  const show=reduceMotion.matches?next===k:Math.abs(d)<.405;
  if(!show&&section.style.visibility==='hidden')return;
  const progress=reduceMotion.matches?0:clamp01((Math.abs(d)-.075)/.33);
  if(show)rolls[k](progress*Math.sign(d));
  section.style.visibility=show?'visible':'hidden';
  section.inert=!show||progress>.25;
  if(show){
   const shift=-Math.sign(d)*progress*progress*(compact.matches?9:24);
   section.style.transform='translate3d(0,'+shift+'svh,0)';
  }
 });
 if(moving)scrollFrame=requestAnimationFrame(t=>compose(false,t));
 setView(next);
 // A shallow orbit over the keyboard and a reverse arc at the next turn.
 const swing=Math.sin(t*Math.PI*2);
 pc?.frame?.(mix([-.399,.22,-.56,-.035])+swing*[-.14,.16,-.09][i],
  mix([.015,.035,.245,.008])+arc*[.26,.10,-.11][i],arc,t);
}
window.addEventListener('scroll',()=>{
 lastScroll=performance.now();
 if(!scrollFrame)compose();
},{passive:true});
window.addEventListener('scrollend',()=>{
 if(document.body.classList.contains('using-crt')||!stops.length)return;
 const hash='#'+views[Math.round(clamp01(scrollY/stops.at(-1))*(views.length-1))];
 if(hash!==location.hash.split('/')[0]&&(location.hash||hash!=='#home'))history.replaceState(null,'',hash);
});
window.addEventListener('resize',measure);
reduceMotion.addEventListener('change',measure);
const layoutObserver=new ResizeObserver(measure);
layoutObserver.observe($('.page'));
function pageTo(next,remember=true){
 const index=Math.max(0,views.indexOf(next));
 const hash='#'+views[index];
 if(remember&&location.hash!==hash)history.pushState(null,'',hash);
 const smooth=remember&&!reduceMotion.matches;
 window.scrollTo({top:stops[index],behavior:smooth?'smooth':'instant'});
 if(!smooth)compose(true);
}
history.scrollRestoration='manual';
function readRoute(){
 const [view,id]=location.hash.slice(1).split('/');
 if(view==='projects'&&id)current=Math.max(0,projects.findIndex(item=>item[1]===id));
 pageTo(view,false);
}
window.addEventListener('popstate',()=>{
 if(document.body.classList.contains('using-crt')){
  exitMonitor(false);
  return;
 }
 readRoute();
 if(history.state?.monitor&&page==='projects'){projectAt(current);window.openMonitor('promo',false)}
});
if(history.state?.monitor)history.replaceState(null,'',location.href);
function applyTheme(night){
 document.body.classList.toggle('night',night);
 $('#lightKey').setAttribute('aria-checked',night);
 pc?.light(night);
}
// The supplied song is fetched only after a listener presses play.
const track=$('#track'),musicControls=all('[data-music]');
track.volume=.28;
let trackNotice;
function musicState(){
 const playing=!track.paused&&!track.ended;
 sound=playing;
 for(const control of musicControls){
  const action=playing?'Поставить музыку на паузу':'Включить музыку';
  control.setAttribute('aria-pressed',String(playing));
  control.setAttribute('aria-label',action+' — Kanye West, I Wonder');
  control.querySelector('use')?.setAttribute('href',playing?'#pause-track':'#play');
 }
}
function musicFailure(){
 const notice=$('#trackStatus');
 notice.textContent='Не удалось воспроизвести I Wonder. Попробуй ещё раз.';
 notice.hidden=false;
 clearTimeout(trackNotice);
 trackNotice=setTimeout(()=>notice.hidden=true,4200);
 musicState();
}
track.addEventListener('play',musicState);
track.addEventListener('pause',musicState);
track.addEventListener('ended',musicState);
async function toggleMusic(){
 $('#trackStatus').hidden=true;
 if(!track.paused){track.pause();return}
 if(track.error)track.load();
 try{await track.play()}catch(err){if(err.name!=='AbortError')musicFailure()}
}

let copyTimer;
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,a');if(!b)return;
 if(b.hasAttribute('data-music')){toggleMusic();return}
 const {view,disk,tab}=b.dataset;
 if(view){
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  e.preventDefault();
  pageTo(view);
 }
 if(disk!==undefined)selectDisk(+disk);
 if(tab){
  all('.tab').forEach(el=>el.setAttribute('aria-pressed',el===b));
  $('#jobs').hidden=tab!=='jobs';$('#stack').hidden=tab!=='stack';
  pc?.showSkills(tab);
 }
 if(b.id==='lightKey'){
  const night=!document.body.classList.contains('night');
  applyTheme(night);
  try{localStorage.setItem('lodusz-theme',night?'night':'day')}catch{}
 }
 if(b.id==='copy'){
  const msg=$('#copied');
  clearTimeout(copyTimer);
  try{await navigator.clipboard.writeText('@continuzzz');msg.textContent='Скопировано';contactDisplay.copied()}
  catch{msg.textContent='@continuzzz';window.getSelection().selectAllChildren(msg)}
  copyTimer=setTimeout(()=>msg.textContent='',3000);
 }
 tickSound();
});
// Keep the real string in the layout. Decode just a narrow band of letters
// on a second layer so the link target and accessible name never move.
function decoder(label){
 const original=label.textContent;
 const chars=Array.from(original);
 const glyphs='01<>{}[]*+/=%$#';
 const hit=label.closest('button,a,h1')||label;
 let frame=0;
 function clear(){
  cancelAnimationFrame(frame);
  frame=0;
  label.removeAttribute('data-mix');
 }
 function mix(){
  if(frame||reduceMotion.matches||label.closest('[data-scan]'))return;
  const start=performance.now(),duration=260+Math.min(chars.length*9,205);
  let prev=-1;
  function paint(time){
   const ratio=(time-start)/duration;
   if(ratio>=1){clear();return}
   const n=Math.floor(ratio*duration/39);
   if(n!==prev){
    prev=n;
    const edge=Math.floor(ratio*(chars.length+3));
    const code=chars.map((c,i)=>i<edge-2||i>edge+1||c===' '?c:glyphs[Math.floor(Math.random()*glyphs.length)]).join('');
    label.dataset.mix=code;
   }
   frame=requestAnimationFrame(paint);
  }
  paint(start);
 }
 hit.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')mix()});
 hit.addEventListener('focus',()=>{if(hit.matches(':focus-visible'))mix()});
 hit.addEventListener('pointercancel',clear);
 hit.addEventListener('click',clear);
 return clear;
}
// Keep the text selectable. Only the short display lines have a second,
// tighter rhythm within each word. Paragraphs keep their native line breaks.
const decoders=new WeakMap();
all('[data-code], #stack dt, #stack dd, article p').forEach(label=>{
 label.setAttribute('data-code','');
 decoders.set(label,decoder(label));
});
function segment(label){
 const pieces=[];
 const display=label.matches('.intro [data-code],.disk b,h2,.networks a>span');
 const text=label.textContent;
 label.replaceChildren();
 for(const token of text.split(/(\s+)/)){
  if(!token)continue;
  if(token.trim()===''){label.append(token);continue}
  const word=document.createElement('span');
  word.className='syllables';
  for(const chunk of display?token.match(/.{1,3}/gu):[token]){
   const mask=document.createElement('span'),face=document.createElement('span');
   mask.className='type-mask';
   face.className='type-face';
   face.textContent=chunk;
   mask.append(face);word.append(mask);
   pieces.push(face);
  }
  label.append(word);
 }
 return pieces;
}
const rolls=sections.map(section=>{
 const labels=[...section.querySelectorAll('[data-code]')];
 const rows=[...section.querySelectorAll('.work-row,.tabs')];
 const stackStart=labels.findIndex(item=>item.closest('#stack'));
 const length=stackStart<0?labels.length:stackStart;
 const tracks=labels.map((label,i)=>{
  const original=label.textContent;
  const pieces=segment(label);
  const words=[...label.childNodes];
  label.textContent=original;
  const order=i>=length?(i-length+2)/(labels.length-length+1):i/Math.max(1,length-1);
  const row=label.closest('.work-row');
  const index=row?(Math.floor(i/3)+i%3*.23)/3.46:order;
  let previous=0;
  return amount=>{
   const offset=amount<0?1-index:index;
   const wave=clamp01((Math.abs(amount)-.45*offset)/.55);
   const sign=Math.sign(amount);
   if(previous===wave*sign)return;
   if(!previous){
    decoders.get(label)();
    label.replaceChildren(...words);
   }
   previous=wave*sign;
   label.toggleAttribute('data-scan',wave>0);
   if(!wave){
    label.textContent=original;
    return;
   }
   for(let j=0;j<pieces.length;j++){
    const u=j/Math.max(1,pieces.length-1);
    const p=ease((wave-.45*(sign<0?1-u:u))/.55);
    const curl=Math.sin(Math.PI*p);
    pieces[j].style.transform=p===0?'':
     'translate3d(0,'+(-sign*112*p)+'%,0) rotateX('+(sign*58*p)+'deg) scaleY('+(1+.36*curl)+')';
   }
  };
 });
 return amount=>{
  for(const draw of tracks)draw(amount);
  rows.forEach((row,i)=>{
   const order=amount<0?rows.length-1-i:i;
   const p=ease((Math.abs(amount)-.4*order/rows.length)/.6);
   row.style.setProperty('--rule',1-p);
  });
 };
});

// The space between sections is a typographic spread, behind the actual
// computer. Each glyph shares the scroll clock with the text masks.
const titles=all('nav [data-code]').map(label=>{
 const band=document.createElement('div');
 band.className='chapter';
 band.setAttribute('aria-hidden','true');
 const name=label.textContent.toUpperCase();
 const letters=Array.from(name,(char,j)=>{
  const glyph=document.createElement('span');
  glyph.textContent=char;
  if(['КТ','НТ','СТ'].includes(name.slice(j,j+2)))glyph.style.paddingRight='.102em';
  band.append(glyph);
  return glyph;
 });
 wash.after(band);
 return {band,letters};
});
function fitTitles(){
 for(const {band} of titles){
  const width=innerWidth-2*parseFloat(getComputedStyle($('header')).left);
  const height=Math.min(innerHeight*.245,width*.21);
  band.style.transform='scale('+width/band.offsetWidth+','+height/band.offsetHeight+')';
 }
}
document.fonts.ready.then(fitTitles);
function spread(index,fraction){
 titles.forEach(({band,letters},i)=>{
  const show=!reduceMotion.matches&&i===index&&fraction>.275&&fraction<.725;
  if(!show){
   if(band.style.visibility!=='hidden')band.style.visibility='hidden';
   return;
  }
  band.style.visibility='visible';
  letters.forEach((glyph,j)=>{
   const x=j/(letters.length-1);
   const delay=(i===1?1-x:x)*.09;
   const enter=ease((fraction-.275-delay)/.125);
   const leave=ease((fraction-.51-delay)/.125);
   const y=1-enter-leave;
   const bend=Math.sin(Math.PI*y);
   glyph.style.transform='translate3d(0,'+(y*118)+'%,0) scaleY('+(1+.68*Math.abs(bend))+') skewX('+(-bend*5)+'deg)';
  });
 });
}
// Retain the same project demos on browsers without hardware acceleration.
function fallback(){
 if(document.body.classList.contains('no-gl'))return;
 pc=null;
 document.body.classList.add('no-gl');
 $('#model').hidden=true;
 $('#fallback').hidden=false;
 const glass=$('#lite-screen'),base=$('#lite-pc');
 let face=0,peek=null,inserted=false;
 function refresh(){
  $('#lite-disks').innerHTML='<svg viewBox="0 0 40 40"><path fill="var(--disk-color)" d="M3 3h29l5 5v29H3z"/><path fill="#dddcd5" d="M11 3h18v11H11z"/><path fill="#25252b" d="M21 5h5v7h-5z"/><path fill="#fffbed" d="M8 19h24v16H8z"/><text x="20" y="32" fill="#222" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold">0'+(current+1)+'</text></svg>';
  base.classList.toggle('has-disk',inserted);
  base.style.setProperty('--disk-color',projects[current][4]);
  const home=['<i class="lite-smile"></i>','MAXIM OS<br>&gt; HELLO, WORLD_','GO + JAVA'][face];
  const preview=['25:00','EVO<br>MESSENGER','MINI CLOUD','TASK BOT'][peek??current];
  if(page==='contact')glass.replaceChildren(contactDisplay.canvas);
  else glass.innerHTML=peek!==null?preview:page==='projects'?'<small>A:/PROJECTS/0'+(current+1)+'</small>'+preview+'<small>▶ ЗАПУСТИТЬ</small>':
   page==='skills'?($('#stack').hidden?'КАРЬЕРА<br>2ГИС':'СТЕК<br>GO + JAVA'):home;
  glass.setAttribute('aria-label',page==='projects'?'Запустить '+projects[current][0]:page==='contact'?'Открыть Telegram':page==='skills'?'Опыт и технологии':'Сменить изображение');
 }
 $('#lite-lamp').onclick=e=>{e.stopPropagation();$('#lightKey').click()};
 $('#lite-disks').onclick=()=>selectDisk(page==='projects'?(current+1)%projects.length:0);
 glass.onpointermove=e=>{
  if(page!=='contact'||e.pointerType!=='mouse')return;
  const r=glass.getBoundingClientRect();
  contactDisplay.point((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
 };
 glass.onpointerleave=()=>contactDisplay.point();
 glass.onclick=()=>{
  if(page==='projects')selectDisk(current);
  else if(page==='home'){face=(face+1)%3;refresh()}
  else if(page==='contact')$('#telegram').click();
  else $('.tab[aria-pressed=false]').click();
 };
 for(const row of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']){
  const line=document.createElement('div');
  for(const key of row){
   const cap=document.createElement('button');
   cap.textContent=key;
   cap.onclick=()=>{if(page==='home'||page==='projects')window.monitorKey?.(key)};
   line.append(cap);
  }
  $('#lite-keys').append(line);
 }
 pc={
  preview(i){peek=i;refresh()},
  change(){peek=null;window.monitorKey?.();refresh()},
  reset(){face=0;refresh()},
  mount(){inserted=true},
  showSkills:refresh,
  light(){},
  zoom(on,mode,done){
   base.getAnimations().forEach(a=>a.cancel());
   if(!base.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){done();return}
   const r=glass.getBoundingClientRect(),b=base.getBoundingClientRect();
   const target=Math.min(innerWidth*.93,innerHeight*1.18);
   const cx=r.x+r.width/2,cy=r.y+r.height/2;
   base.style.transformOrigin=(cx-b.x)+'px '+(cy-b.y)+'px';
   const zoom='translate('+(innerWidth/2-cx)+'px,'+(innerHeight/2-cy)+'px) scale('+target/r.width+')';
   const animation=base.animate([{transform:'none'},{transform:zoom}],{
    duration:on?850:560,direction:on?'normal':'reverse',fill:'forwards',easing:'ease-in-out'
   });
   animation.onfinish=()=>{if(!on)animation.cancel();done()};
  }
 };
 refresh();
 window.restoreMonitor?.();
}
try{
 if(new URLSearchParams(location.search).get('mode')==='lite')fallback();
 else{
  pc=workstation($('#model'));
  $('#model').addEventListener('webglcontextlost',fallback,{once:true});
 }
}catch(e){console.warn('3D unavailable, using lightweight view.',e);fallback()}
try{if(localStorage.getItem('lodusz-theme')==='night')applyTheme(true)}catch{}
measure();
if(location.hash)readRoute();
