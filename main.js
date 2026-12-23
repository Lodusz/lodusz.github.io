const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const github='https://github.com/Lodusz';
const sections=all('main section');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const projects=[
 {id:'tact',name:'Такт',type:'pc',tech:'C# · WPF · .NET Framework',info:'Помодоро-таймер для Windows. Закрепляется поверх окон, сворачивается до узкой полоски и подаёт сигнал, когда пора отдохнуть.'},
 {id:'evo-messenger',name:'Evo Messenger',type:'mail',tech:'Go · Gin · WebSocket · Kafka · PostgreSQL',info:'Мессенджер с отдельными сервисами авторизации и чата. Для обмена сообщениями в реальном времени использую WebSocket, а для передачи событий между сервисами — Kafka.'},
 {id:'go-mini-cloud',name:'Mini Cloud',type:'folder',tech:'Go · Streaming I/O · WAL',info:'Объектное хранилище с S3-совместимым API. Сервер записывает файл по частям и в том же потоке вычисляет контрольную сумму, чтобы находить дубликаты.'},
 {id:'bot-tg-order',name:'Бот для задач',type:'file',tech:'Go · Telegram Bot API · Docker',info:'Список дел прямо в Telegram. Бот запрашивает название новой задачи, показывает текущий список и позволяет убрать выполненное с помощью кнопок в чате.'}
];
const roles=[
 {period:'Март 2025 — сейчас', company:'2ГИС', title:'Бэкенд-разработчик',summary:'Начал с Java, затем перешёл на Go. Работаю над высоконагруженными приложениями.'},
 {period:'2022–2024 · 2 года', company:'Университет', title:'Системный администратор'}
];
const skills=[
 ['Языки','Go (Golang), Java'],
 ['Базы данных','PostgreSQL, MySQL, Redis'],
 ['Брокеры сообщений','Kafka, RabbitMQ'],
 ['Мониторинг','ELK Stack, Grafana, Prometheus'],
 ['Тестирование','Postman, DevTools, Swagger'],
 ['Инфраструктура','GitLab, Docker, Docker Compose, Kubernetes (K8s)'],
 ['Командная работа','Jira, Confluence, Redmine, Mattermost'],
 ['ОС','Arch Linux']
];
const illustrations=[
 '<img src="takt.png" alt="Окно таймера Такт">',
 '<div aria-hidden="true" class="sample">'+icon('pc')+'<i class="wire"></i>'+icon('mail')+'<i class="wire"></i>'+icon('pc')+'</div>',
 '<div aria-hidden="true" class="sample cloud">'+icon('file')+'<em></em>'+icon('folder')+'</div>',
 '<div aria-hidden="true" class="sample bot"><span>Введите название задачи:</span><span>Выложить портфолио</span></div>'
];
const menu=[['about','pc','Обо мне'],['projects','folder','Проекты'],['contacts','mail','Контакты'],['github','github','GitHub'],['terminal','terminal','Терминал'],['bin','bin','Корзина']];
function shortcut([id,img,label],style){
 const content=icon(img)+'<span>'+label+'</span>';
 return id==='github'?'<a class="'+style+'" href="'+github+'" target="_blank" rel="noopener">'+content+'</a>':
 '<button class="'+style+'" '+($('#'+id)?'data-go':'data-popup')+'="'+id+'">'+content+'</button>';
}
$('#shortcuts').innerHTML=menu.map(item=>shortcut(item,'shortcut')).join('');
$('#items').innerHTML=menu.concat([['skills','file','Опыт и навыки']]).map(item=>shortcut(item,'item')).join('');
for(const el of all('b[data-icon]'))el.innerHTML=icon(el.dataset.icon);
function titlebar(img,title,popup=false){
 return '<div class="titlebar">'+icon(img)+'<strong>'+title+'</strong><div class="controls">'+
 (popup?'':'<button class="min" title="Свернуть" aria-label="Свернуть"></button><button class="max" aria-label="Развернуть" title="Развернуть"></button>')+
 '<button class="close" title="Закрыть" aria-label="Закрыть"></button></div></div>';
}
const popup=$('#popup');
const tasks=$('#tasks');
let active=0, selected=0;
for (const el of all('section .window')){
 el.insertAdjacentHTML('afterbegin',titlebar(el.dataset.icon,el.dataset.title));
}
function resetPosition(win){win.style.removeProperty('transform');win.dx=win.dy=0}
function taskbar(){
 const el=sections[active].querySelector('.window');
 tasks.innerHTML='<button data-task="main" class="'+(el.hidden||!popup.hidden?'':'active')+'">'+icon(el.dataset.icon)+'<span>'+el.dataset.title+'</span></button>';
 if(!popup.hidden)tasks.insertAdjacentHTML('beforeend','<button class="active" data-task="popup">'+icon(popup.dataset.icon)+'<span>'+popup.dataset.title+'</span></button>');
}
function closePopup(){
 if(popup.hidden)return;
 popup.hidden=true;popup.innerHTML='';taskbar();
}
function go(id){
 const sec=$('#'+id);if(!sec)return;
 closePopup();
 const el=sec.querySelector('.window');
 el.hidden=false;resetPosition(el);
 active=sections.indexOf(sec);taskbar();
 sec.scrollIntoView({block:'start'});
}
let scrollFrame=0;
addEventListener('scroll',()=>{
 if(scrollFrame)return;
 scrollFrame=requestAnimationFrame(()=>{
  scrollFrame=0;
  let idx=sections.findIndex(s=>s.getBoundingClientRect().bottom>innerHeight*.45);
  if(idx>=0&&idx!==active){active=idx;taskbar()}
  startMenu(false);
 });
},{passive:true});
function showProject(i){
 selected=i;
 const p=projects[i];
 $('#path').textContent='C:\\Users\\Lodusz\\'+p.id;
 all('#files button').forEach((btn,idx)=>btn.setAttribute('aria-pressed',idx===i));
 $('#preview').innerHTML=illustrations[i]+'<h2>'+p.name+'</h2><p>'+p.info+'</p><div class="tech">'+p.tech+'</div><a class="xp primary" href="'+github+'/'+p.id+'" target="_blank" rel="noopener">'+icon('github')+'Открыть на GitHub</a>';
}
$('#files').innerHTML=projects.map((p,i)=>'<button data-index="'+i+'">'+icon(p.type)+p.name+'</button>').join('');
showProject(0);
$('#files').onkeydown=e=>{
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 const dir=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;
 showProject((selected+dir+projects.length)%projects.length);
 all('#files button')[selected].focus({preventScroll:true});
};
function startMenu(open){
 $('#startMenu').hidden=!open;
 $('#start').setAttribute('aria-expanded',open);
}
const clock=$('#clock');
function updateClock(){
 const date=new Date();
 clock.textContent=date.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
 clock.title=date.toLocaleDateString('ru-RU',{dateStyle:'full'});
}
updateClock();setInterval(updateClock,10000);
function showPopup(id){
 const now=new Date();
 let title,img,content;
 if(id==='skills'){
  title='Опыт и навыки';img='file';
  content='<div class="tabs"><button data-pane="career" aria-pressed="true">Опыт работы</button><button data-pane="stack" aria-pressed="false">Стек</button></div>'+
   '<div class="pane" id="career">'+roles.map(r=>'<div class="role"><div>'+r.period+'</div><h3>'+r.company+'</h3><strong>'+r.title+'</strong>'+(r.summary?'<p>'+r.summary+'</p>':'')+'</div>').join('')+'</div>'+
   '<div class="pane" id="stack" hidden><dl>'+skills.map(([label,tools])=>'<dt>'+label+'</dt><dd>'+tools+'</dd>').join('')+'</dl></div>'+
   '<button class="xp primary" data-go="projects">Мои проекты</button>';
 }else if(id==='terminal'){
  title='Командная строка';img='terminal';
  content='<div id="output">Lodusz [Portfolio OS]\nВведите help для списка команд.\n\n</div><form><span>C:\\Users\\Lodusz&gt;&nbsp;</span><input aria-label="Команда" maxlength="70" autocomplete="off" spellcheck="false" autocapitalize="off"></form>';
 }else if(id==='bin'){
  title='Корзина';img='bin';content='<h3>Удалённые файлы</h3><p>final_final_v7.zip<br>идея_на_пять_минут.txt<br>старый_дизайн.psd</p><button class="xp" id="emptyBin">Очистить корзину</button>';
  if(binEmpty)content='<p>Корзина пуста.</p>';
 }else{
  title='Дата и время';img='pc';
  content='<h3>'+clock.title+'</h3><p>'+clock.textContent+' · '+Intl.DateTimeFormat().resolvedOptions().timeZone+'</p><div id="calendar"></div>';
 }
 popup.dataset.icon=img;popup.dataset.title=title;
 popup.innerHTML=titlebar(img,title,true)+'<div class="inside '+(id==='terminal'?'term':'')+'">'+content+'</div>';
 resetPosition(popup);popup.hidden=false;taskbar();
 if(id==='terminal')initTerminal();
 if(id==='clock'){
  const first=new Date(now.getFullYear(),now.getMonth(),1),days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
  const cells=['Пн','Вт','Ср','Чт','Пт','Сб','Вс',...Array((first.getDay()+6)%7).fill(''),...Array.from({length:days},(_,i)=>i+1)];
  $('#calendar').innerHTML=cells.map(d=>d===now.getDate()?'<strong>'+d+'</strong>':'<span>'+d+'</span>').join('');
 }
}
function initTerminal(){
 const input=$('.term input'), out=$('#output');
 input.focus({preventScroll:true});
 $('.term').onclick=()=>input.focus();
 $('.term form').onsubmit=e=>{
  e.preventDefault();
  const cmd=input.value.trim().toLowerCase();
  input.value='';
  out.textContent+='C:\\Users\\Lodusz> '+cmd+'\n';
  const actions={about:'about',projects:'projects',contact:'contacts'};
  if(Object.hasOwn(actions,cmd))return go(actions[cmd]);
  if(cmd==='exit')return closePopup();
  if(cmd==='stars')return startStars();
  if(cmd==='clear'||cmd==='cls')out.textContent='';
  else out.textContent+=(({help:'about     Обо мне\nprojects  Проекты\ncontact   Контакты\ndir       Список проектов\nwhoami    Профиль\nlove      Личная жизнь\nstars     Заставка\nclear     Очистить экран\nexit      Закрыть',dir:projects.map(p=>p.id).join('\n'),whoami:'Maxim Mindavletov · Go / Java · 2ГИС',love:'Personal Life && Love: nil'})[cmd]||'Нет такой команды. Попробуй help.')+'\n\n';
  $('.term').scrollTop=$('.term').scrollHeight;
 };
}
let binEmpty=false;
let sound=false,audio;
function chime(){
 if(!sound||!window.AudioContext)return;
 audio??=new AudioContext();
 const gain=audio.createGain(),o=audio.createOscillator(),t=audio.currentTime;
 o.connect(gain);gain.connect(audio.destination);
 o.frequency.setValueAtTime(740,t);o.frequency.setValueAtTime(988,t+.05);
 gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.21);
 o.start(t);o.stop(t+.22);
}
let trail=!reduced.matches;
const ghosts=Array.from({length:5},(_,i)=>{
 const img=new Image();img.src='cursor.svg';img.alt='';img.hidden=true;
 $('#ghosts').append(img);return img;
});
function updateEffects(){
 $('#effects').setAttribute('aria-pressed',trail);
 $('#effects').title=(trail?'Отключить':'Включить')+' след курсора';
 $('#ghosts').hidden=!trail;
}
updateEffects();
let motion=[],frame=0;
function cursorFrame(){
 const now=performance.now();
 motion=motion.filter(m=>now-m.at<170);
 ghosts.forEach((g,i)=>{
  const p=motion.findLast(m=>now-m.at>=(i+1)*20);
  g.hidden=!p;
  if(p){
   g.style.opacity=(.54-i*.09)*Math.min(1,(170-now+p.at)/45);
   g.style.transform='translate('+(p.x-2)+'px,'+(p.y-2)+'px)';
  }
 });
 frame=motion.length?requestAnimationFrame(cursorFrame):0;
}
let drag;
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#startMenu,#start'))startMenu(false);
 if(e.target.matches('section')&&!reduced.matches&&e.button===0){
  for(let i=0;i<8;i++){
   const dot=document.createElement('i'),a=i*Math.PI/4,d=25+Math.random()*40;
   dot.className='spark';
   dot.style.left=e.clientX-6+'px';dot.style.top=e.clientY-6+'px';
   if(i%2)dot.style.background='white';
   document.body.append(dot);
   dot.animate([{transform:'scale(0.7)'},{transform:'translate('+Math.sin(a)*d+'px,'+Math.cos(a)*d+'px) scale(0)',opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>dot.remove();
  }
 }
 const title=e.target.closest('.titlebar');
 if(!title||e.target.closest('button')||e.button!==0)return;
 const win=title.parentNode;
 if(win.classList.contains('expanded'))return;
 const r=win.getBoundingClientRect();
 drag={win,r,x:e.clientX,y:e.clientY,dx:win.dx||0,dy:win.dy||0};
 title.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
 if(drag){
  const {win,r,x,y,dx,dy}=drag;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  win.dx=dx+clamp(e.clientX-x,-r.left,innerWidth-r.right);
  win.dy=dy+clamp(e.clientY-y,-r.top,innerHeight-65-r.top);
  win.style.transform='translate('+win.dx+'px,'+win.dy+'px)';
 }
 if(e.pointerType!=='mouse'||!trail||!$('#stars').hidden)return;
 motion.push({x:e.clientX,y:e.clientY,at:performance.now()});
 if(!frame)frame=requestAnimationFrame(cursorFrame);
},{passive:true});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(evt,()=>drag=null);
addEventListener('resize',()=>all('.window').forEach(resetPosition));
function toggleMax(win){
 if(win===popup||innerWidth<=665)return;
 resetPosition(win);
 const big=win.classList.toggle('expanded');
 const button=win.querySelector('.max');
 button.title=big?'Восстановить':'Развернуть';
 button.setAttribute('aria-label',button.title);
}
document.addEventListener('dblclick',e=>{
 const title=e.target.closest('.titlebar');
 if(title&&!e.target.closest('button'))toggleMax(title.parentNode);
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,a');
 if(!b)return;
 if(b.id==='sound'){
  sound=!sound;
  b.setAttribute('aria-pressed',sound);b.title=sound?'Отключить звуки':'Включить звуки';
 }
 chime();
 if(b.id==='start')return startMenu($('#startMenu').hidden);
 startMenu(false);
 const {go:target,popup:pop,task,index}=b.dataset;
 if(target)return go(target);
 if(pop)return showPopup(pop);
 if(b.dataset.pane){
  for(const tab of all('#popup [data-pane]'))tab.setAttribute('aria-pressed',tab===b);
  for(const panel of all('#popup .pane'))panel.hidden=panel.id!==b.dataset.pane;
  return;
 }
 if(index!==undefined)return showProject(+index);
 if(task==='popup')return closePopup();
 if(task==='main'){
  if(!popup.hidden)return closePopup();
  const win=sections[active].querySelector('.window');
  win.hidden=!win.hidden;resetPosition(win);taskbar();return;
 }
 if(b.classList.contains('max'))return toggleMax(b.closest('.window'));
 if(b.matches('.min,.close')){
  const win=b.closest('.window');
  if(win===popup)return closePopup();
  win.hidden=true;resetPosition(win);
  if(b.matches('.close')&&win.classList.contains('expanded'))toggleMax(win);
  taskbar();return;
 }
 if(b.id==='clock')return showPopup('clock');
 if(b.id==='effects'){trail=!trail;updateEffects()}
 if(b.id==='saver'||b.id==='computer')startStars();
 if(b.id==='emptyBin'){binEmpty=true;showPopup('bin')}
 if(b.id==='copy'){
  try{await navigator.clipboard.writeText($('.field').textContent);b.textContent='Скопировано!'}
  catch{const range=document.createRange();range.selectNodeContents($('.field'));getSelection().removeAllRanges();getSelection().addRange(range);b.textContent='Нажми Ctrl+C'}
  setTimeout(()=>b.textContent='Скопировать ник',2300);
 }
});
taskbar();
const stars=$('#stars');
function startStars(){
 stars.hidden=false;document.documentElement.style.overflow='hidden';
 const ctx=stars.getContext('2d');
 const pts=Array.from({length:340},()=>({x:Math.random()-.5,y:Math.random()-.5,z:Math.random()}));
 let last=performance.now();
 function render(time){
  if(stars.hidden)return;
  const dt=Math.min(40,time-last);last=time;
  if(stars.width!==innerWidth||stars.height!==innerHeight){stars.width=innerWidth;stars.height=innerHeight}
  const w=stars.width,h=stars.height;
  ctx.clearRect(0,0,w,h);
  for(const p of pts){
   p.z-=dt*.00019;
   if(p.z<=0)p.z=1;
   const x=w/2+w*p.x/p.z,y=h/2+h*p.y/p.z;
   const size=Math.ceil((1-p.z)*4);
   ctx.fillStyle='rgba(190,225,255,'+(1-p.z)+')';
   ctx.fillRect(x,y,size,size);
  }
  ctx.fillStyle='#bad6ff';ctx.font='16px Tahoma';ctx.textAlign='center';
  ctx.fillText('Нажми, чтобы вернуться',w/2,h-32);
  if(!reduced.matches)requestAnimationFrame(render);
 }
 requestAnimationFrame(render);
}
function stopStars(){stars.hidden=true;document.documentElement.style.overflow=''}
stars.onclick=stopStars;
document.addEventListener('keydown',e=>{
 if(!stars.hidden){e.preventDefault();stopStars();return}
 if(e.key==='Escape'){
  if(!$('#startMenu').hidden)startMenu(false);
  else if(!popup.hidden)closePopup();
  else go(sections[active].id);
 }
});
