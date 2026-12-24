const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const projects=[
 ['Такт','tact','Карманный помодоро-таймер. Закрепляется поверх окон, прячется в трей и отмечает конец сессии тремя нотами.','C# · WPF · .NET','#ff5923'],
 ['Evo Messenger','evo-messenger','Мессенджер с отдельными сервисами чата и авторизации. Сообщения идут через WebSocket, события между сервисами — через Kafka.','Go · Gin · Kafka · PostgreSQL','#3b67c5'],
 ['Mini Cloud','go-mini-cloud','S3-совместимое хранилище. Сервер записывает файл по частям и в том же потоке вычисляет контрольную сумму для поиска дубликатов.','Go · Streaming I/O · WAL','#20846d'],
 ['Task Bot','bot-tg-order','Бот для управления задачами в Telegram. Можно добавить задачу, посмотреть весь список и убрать выполненное одной кнопкой.','Go · Telegram Bot API · Docker','#e4a126']
];
let pc,page='home',current=0,audio,sound=false;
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
 const [name,repo,info,tech]=projects[current];
 $('#project').innerHTML='<h2>'+name+'</h2><p>'+info+'</p><div class="tech">'+tech+'</div>';
 $('#repo').href='https://github.com/Lodusz/'+repo;
 all('.disk').forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
 pc?.change('projects',current)
}
function projectNext(){projectAt((current+1)%projects.length)}
$('.disks').innerHTML=projects.map(([name,repo,info,tech,hue],i)=>
 '<button class="disk" title="'+name+'" aria-label="'+name+'" data-disk="'+i+'"><svg viewBox="0 0 40 40"><path fill="'+hue+'" d="M3 3h29l5 5v29H3z"/><path fill="#dddcd5" d="M11 3h18v11H11z"/><path fill="#25252b" d="M21 5h5v7h-5z"/><path fill="#fffbed" d="M8 19h24v16H8z"/><text x="20" y="32" fill="#222" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold">0'+(i+1)+'</text></svg></button>').join('');
function pageTo(next){
 page=next;
 all('section').forEach(el=>el.hidden=el.id!==page);
 all('nav button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.view===page||(page==='skills'&&el.dataset.view==='home')));
 if(page==='projects')projectAt(current);else pc?.change(page,current);
 if(window.scrollY>0)window.scrollTo({top:0,behavior:'instant'});
}
function switchIcon(btn,id,label){btn.title=label;btn.setAttribute('aria-label',label);btn.querySelector('use').setAttribute('href','#'+id)}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,a');if(!b)return;
 const {view,disk,tab}=b.dataset;
 if(view)pageTo(view);
 if(disk!==undefined)projectAt(+disk);
 if(tab){
  all('.tab').forEach(el=>el.setAttribute('aria-pressed',el===b));
  $('#jobs').hidden=tab!=='jobs';$('#stack').hidden=tab!=='stack';
 }
 if(b.id==='lightKey'){
  const night=document.body.classList.toggle('night');
  switchIcon(b,night?'sun':'moon',night?'Дневной режим':'Ночной режим');pc?.light(night)
 }
 if(b.id==='soundKey'){
  sound=!sound;switchIcon(b,sound?'sound':'mute',sound?'Выключить звук':'Включить звук')
 }
 if(b.id==='reset')pc?.reset();
 if(b.id==='next')projectNext();
 if(b.id==='copy'){
  try{await navigator.clipboard.writeText('@continuzzz');b.textContent='Скопировано!'}
  catch{b.textContent='@continuzzz';const selection=window.getSelection();selection.selectAllChildren(b)}
  setTimeout(()=>b.textContent='Скопировать ник',2400);
 }
 tickSound()
});
// Retain the same project demos on browsers without hardware acceleration.
function fallback(){
 if(document.body.classList.contains('no-gl'))return;
 pc=null;
 document.body.classList.add('no-gl');
 $('#model').hidden=true;
 $('#fallback').hidden=false;
 $('.hint').hidden=true;
 const glass=$('#lite-screen'),base=$('#lite-pc');
 let face=0;
 function refresh(){
  $('#lite-disks').innerHTML=$('.disk').innerHTML;
  base.classList.toggle('has-disk',page==='projects');
  base.style.setProperty('--disk-color',projects[current][4]);
  const home=['<i class="lite-smile"></i>','MAXIM OS<br>&gt; HELLO, WORLD_','GO + JAVA'][face];
  const preview=['25:00','EVO<br>MESSENGER','MINI CLOUD','TASK BOT'][current];
  glass.innerHTML=page==='projects'?'<small>A:/PROJECTS/0'+(current+1)+'</small>'+preview+'<small>▶ ЗАПУСТИТЬ</small>':
   page==='contact'?'@continuzzz':page==='skills'?'GO + JAVA<br>2GIS':home;
  glass.setAttribute('aria-label',page==='projects'?'Запустить '+projects[current][0]:'Сменить изображение');
 }
 $('#lite-lamp').onclick=()=>$('#lightKey').click();
 $('#lite-disks').onclick=()=>page==='projects'?projectNext():pageTo('projects');
 glass.onclick=()=>{
  if(page==='projects')window.openMonitor('promo');
  else if(page==='home'){face=(face+1)%3;refresh()}
  else pageTo('home');
 };
 for(const row of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']){
  const line=document.createElement('div');
  for(const key of row){
   const cap=document.createElement('button');
   cap.textContent=key;
   cap.onclick=()=>{if(page==='home')window.monitorKey?.(key)};
   line.append(cap);
  }
  $('#lite-keys').append(line);
 }
 pc={
  change(){window.monitorKey?.();refresh()},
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
