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
 $('#architecture').hidden=repo!=='evo-messenger';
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
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#console').open&&!document.body.classList.contains('entering'))pageTo('home')});
function fallback(){
 $('#model').hidden=true;$('#fallback').hidden=false;$('.hint').hidden=true;
 $('#fallback img').src='pc.png';
}
try{pc=workstation($('#model'));$('#model').addEventListener('webglcontextlost',fallback)}
catch(e){console.error(e);fallback()}
