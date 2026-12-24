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
 page='projects';
 all('.disk').forEach((el,j)=>el.classList.toggle('last-open',j===i));
 pc?.change('projects',i);
}
function selectDisk(i){
 if(document.body.classList.contains('using-crt'))return;
 if(page!=='projects'&&page!=='home')pageTo('home');
 projectAt(i);
 window.openMonitor('promo');
}
$('.disks').innerHTML=projects.map(([name,repo,info,tech,hue,type],i)=>
 '<div class="work-row" style="--disk:'+hue+'">'+
 '<button class="disk" aria-label="Запустить '+name+'" aria-describedby="description-'+i+'" aria-haspopup="dialog" data-disk="'+i+'">'+
 '<span class="number">0'+(i+1)+'</span><i class="swatch"></i><b>'+name+'</b><small>'+type+'</small><svg><use href="#play"/></svg></button>'+
 '<a class="source" href="https://github.com/Lodusz/'+repo+'" target="_blank" rel="noopener" aria-label="Код '+name+' на GitHub" title="'+name+' · '+tech+'"><svg><use href="#code"/></svg></a>'+
 '<span hidden id="description-'+i+'">'+info+' '+tech+'</span></div>').join('');
for(const button of all('.disk')){
 const preview=()=>{if(!document.body.classList.contains('using-crt'))pc?.preview(+button.dataset.disk)};
 button.onpointerenter=e=>{if(e.pointerType==='mouse')preview()};
 button.onpointerleave=()=>pc?.preview(null);
 button.onfocus=()=>{if(button.matches(':focus-visible'))preview()};
 button.onblur=()=>pc?.preview(null);
}
function pageTo(next,remember=true){
 if(!['home','projects','skills','contact'].includes(next))next='home';
 const hash='#'+next;
 if(remember&&location.hash!==hash)history.pushState(null,'',hash);
 page=next;
 contactDisplay.connect(page==='contact'?()=>pc?.redrawContact?.():null);
 const profile=page==='projects'||page==='home';
 all('.text section').forEach(el=>el.hidden=el.id!==(profile?'home':page)+'-panel');
 all('nav a').forEach(el=>{
  if(el.dataset.view===(profile?'projects':page))el.setAttribute('aria-current','page');
  else el.removeAttribute('aria-current');
 });
 if(page==='projects')projectAt(current);
 else{
  all('.disk').forEach(el=>el.classList.remove('last-open'));
  pc?.change(page,current);
 }
 document.title=profile?'Maxim Mindavletov — Backend Developer':(page==='skills'?'Опыт и стек':'Контакты')+' — Maxim Mindavletov';
 if(remember){
  const active=$('.text section:not([hidden])');
  active.tabIndex=-1;
  active.focus({preventScroll:true});
 }
 if(window.scrollY>0)window.scrollTo({top:0,behavior:'instant'});
}
history.scrollRestoration='manual';
function readRoute(){
 const [view,id]=location.hash.slice(1).split('/');
 if(view==='projects'&&id)current=Math.max(0,projects.findIndex(item=>item[1]===id));
 pageTo(view==='projects'&&!id?'home':view,false);
}
window.addEventListener('popstate',()=>{
 if(document.body.classList.contains('using-crt')){
  exitMonitor(false);
  if(page==='projects')history.replaceState(null,'','#projects/'+projects[current][1]);
  return;
 }
 readRoute();
 if(history.state?.monitor&&page==='projects')window.openMonitor('promo',false);
});
if(history.state?.monitor)history.replaceState(null,'',location.href);

function switchIcon(btn,id,label){btn.title=label;btn.setAttribute('aria-label',label);btn.querySelector('use').setAttribute('href','#'+id)}
function applyTheme(night){
 document.body.classList.toggle('night',night);
 switchIcon($('#lightKey'),night?'sun':'moon',night?'Светлая тема':'Тёмная тема');
 pc?.light(night);
 repaintSignature();
}
function displayAngle(deg){
 const value=Math.round(deg);
 $('#angle').value=value;
 $('#degrees').textContent=value+'°';
 $('.ruler').style.setProperty('--angle',((value+180)/3.6)+'%');
}
$('#angle').oninput=e=>pc?.rotate?.(+e.target.value);
// The supplied song is fetched only after a listener presses play.
const track=$('#track'),musicControls=all('[data-music]');
track.volume=.28;
let trackNotice;
function musicState(){
 const playing=!track.paused&&!track.ended;
 for(const control of musicControls){
  const action=playing?'Поставить музыку на паузу':'Включить музыку';
  control.setAttribute('aria-pressed',String(playing));
  control.setAttribute('aria-label',action+' — Kanye West, I Wonder');
  control.querySelector('use').setAttribute('href',playing?'#pause-track':'#play');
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
  if(view==='projects'){
   pageTo('home');
   $('.work').scrollIntoView({block:'nearest',behavior:reduceMotion.matches?'instant':'smooth'});
  }else pageTo(view);
 }
 if(disk!==undefined)selectDisk(+disk);
 if(tab){
  all('.tab').forEach(el=>el.setAttribute('aria-pressed',el===b));
  $('#jobs').hidden=tab!=='jobs';$('#stack').hidden=tab!=='stack';
 }
 if(b.id==='lightKey'){
  const night=!document.body.classList.contains('night');
  applyTheme(night);
  try{localStorage.setItem('lodusz-theme',night?'night':'day')}catch{}
 }
 if(b.id==='soundKey'){
  sound=!sound;
  b.setAttribute('aria-pressed',sound);
  switchIcon(b,sound?'speaker-on':'speaker-off',sound?'Выключить звуки интерфейса':'Включить звуки интерфейса');
 }
 if(b.id==='reset')pc?.reset();
 if(b.id==='copy'){
  const msg=$('#copied');
  clearTimeout(copyTimer);
  try{await navigator.clipboard.writeText('@continuzzz');msg.textContent='Скопировано';contactDisplay.copied()}
  catch{msg.textContent='@continuzzz';window.getSelection().selectAllChildren(msg)}
  copyTimer=setTimeout(()=>msg.textContent='',3000);
 }
 tickSound();
});
function updateTime(){
 const now=new Date(),offset=-now.getTimezoneOffset();
 $('#local-time').textContent=now.toTimeString().slice(0,8);
 $('#zone').textContent='UTC'+(offset>=0?'+':'−')+Math.floor(Math.abs(offset)/60)+(offset%60?':'+String(Math.abs(offset%60)).padStart(2,'0'):'');
}
updateTime();
setInterval(()=>{if(!document.hidden)updateTime()},1000);

// One line of real text. CSS rolls each letter through the same clipped line.
for(const label of all('#name,.logo > span')){
 const name=label.textContent;
 if(label.id==='name')label.setAttribute('aria-label',name);
 label.classList.add('rolling-name');
 const step=Math.min(18,210/(name.length-1));
 label.replaceChildren(...Array.from(name,(char,index)=>{
  const letter=document.createElement('span');
  letter.textContent=char;
  letter.setAttribute('aria-hidden','true');
  letter.style.setProperty('--delay',Math.round(index*step)+'ms');
  return letter;
 }));
}

// Render a single string in a stable slot. Each control keeps its accessible name.
for(const label of all('nav a span,.disk b,#musicKey span')){
 const button=label.parentElement,original=label.textContent;
 const chars=Array.from(original),letters=chars.filter(c=>c!==' ');
 const project=button.classList.contains('disk');
 const duration=project?(letters.length<=5?340:295):250;
 const frames=project?7:6;
 if(button.closest('nav'))button.setAttribute('aria-label',original);
 let timer;
 function clear(){
  clearTimeout(timer);
  if(label.classList.contains('mixing')){
   label.textContent=original;
   label.classList.remove('mixing');
   label.style.removeProperty('width');
  }
 }
 function mix(){
  clear();
  if(reduceMotion.matches||button.disabled||letters.length<2)return;
  const width=label.getBoundingClientRect().width;
  if(!width)return;
  label.style.width=width+'px';
  label.classList.add('mixing');
  let frame=0;
  function sweep(){
   if(frame===frames){clear();return}
   const group=Math.min(letters.length,frame%2?3:letters.length<=5?2:4);
   const from=Math.round((letters.length-group)*frame/(frames-1));
   const sequence=letters.slice();
   const part=sequence.splice(from,group);
   const step=1+frame%(group-1);
   sequence.splice(from,0,...part.slice(step),...part.slice(0,step));
   let i=0;
   label.textContent=chars.map(c=>c===' '?c:sequence[i++]).join('');
   frame++;
   // Schedule each visible step, even when WebGL is busy rendering a preview.
   timer=setTimeout(sweep,duration/frames);
  }
  sweep();
 }
 button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')mix()});
 button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))mix()});
 for(const type of ['pointerleave','pointercancel','blur','click'])button.addEventListener(type,clear);
}

// A small orbital wire sculpture next to the name. It rests between gestures.
function signature(){
 const art=$('#knot'),ctx=art.getContext('2d');
 let frame=0,turn=0,target=0;
 function draw(){
  ctx.clearRect(0,0,216,172);
  ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue('--signal').trim();ctx.lineWidth=2.8;
  const sin=Math.sin,cos=Math.cos;
  for(let i=0;i<36;i++){
   const a=i/36*2*Math.PI;
   ctx.beginPath();
   for(let j=0;j<=42;j++){
    const b=j/42*2*Math.PI;
    const r=65+(27+6*sin(3*a+turn))*cos(b);
    const x=r*cos(a),y=r*sin(a),z=36*sin(b)+19*Math.sin(2*a+turn);
    const rot=-.45+.22*sin(turn);
    const h=y*.51+z*.86;
    ctx.lineTo(108+x*cos(rot)-h*sin(rot),86+x*sin(rot)+h*cos(rot));
   }
   ctx.stroke();
  }
 }
 function spin(){
  turn+=(target-turn)*.085;
  draw();
  if(Math.abs(target-turn)>.002)frame=requestAnimationFrame(spin);
  else frame=0;
 }
 function animate(){if(!reduceMotion.matches&&!frame)frame=requestAnimationFrame(spin)}
 $('.byline').onpointerenter=()=>{target+=Math.PI;animate()};
 $('.byline').onpointermove=e=>{if(e.pointerType==='mouse'){target+=e.movementX*.009;animate()}};
 draw();
 return draw;
}
const repaintSignature=signature();
// Retain the same project demos on browsers without hardware acceleration.
function fallback(){
 if(document.body.classList.contains('no-gl'))return;
 pc=null;
 document.body.classList.add('no-gl');
 $('#model').hidden=true;
 $('#fallback').hidden=false;
 $('.hint').hidden=true;
 const glass=$('#lite-screen'),base=$('#lite-pc');
 let face=0,peek=null;
 function refresh(){
  $('#lite-disks').innerHTML='<svg viewBox="0 0 40 40"><path fill="var(--disk-color)" d="M3 3h29l5 5v29H3z"/><path fill="#dddcd5" d="M11 3h18v11H11z"/><path fill="#25252b" d="M21 5h5v7h-5z"/><path fill="#fffbed" d="M8 19h24v16H8z"/><text x="20" y="32" fill="#222" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold">0'+(current+1)+'</text></svg>';
  base.classList.toggle('has-disk',page==='projects');
  base.style.setProperty('--disk-color',projects[current][4]);
  const home=['<i class="lite-smile"></i>','MAXIM OS<br>&gt; HELLO, WORLD_','GO + JAVA'][face];
  const preview=['25:00','EVO<br>MESSENGER','MINI CLOUD','TASK BOT'][peek??current];
  if(page==='contact')glass.replaceChildren(contactDisplay.canvas);
  else glass.innerHTML=peek!==null?preview:page==='projects'?'<small>A:/PROJECTS/0'+(current+1)+'</small>'+preview+'<small>▶ ЗАПУСТИТЬ</small>':
   page==='skills'?'GO + JAVA<br>2GIS':home;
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
  if(page==='projects')window.openMonitor('promo');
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
if(location.hash)readRoute();
