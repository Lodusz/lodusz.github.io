// The glass is positioned from the projected corners of the CRT in scene.js.
const crt=$('#crt'), desktop=$('#desktop'), leave=$('#leave');
let phase='outside',modeInside,returnFocus,session,typed='';
const icons=[
 ['  ####  ','   ##   ',' ###### ','## ## ##','## ## ##','##    ##',' ###### '],
 [' ###### ','########','## # # #','########',' ###### ','   ##   ','  #     '],
 ['   ###  ','  ##### ',' #######','########','###  ###','   ##   ',' ###### '],
 ['   ##   ','   #    ',' ###### ','## ## ##','########',' #    # ','  ####  '],
 ['#      #','##    ##',' ##  ## ','  ####  ','   ##   ','  ####  ','   ##   ']
];
function icon(index){
 return '<svg viewBox="0 0 8 7" aria-hidden="true">'+icons[index].map((row,y)=>[...row].map((p,x)=>p==='#'?'<rect x="'+x+'" y="'+y+'" width="1" height="1"/>':'').join('')).join('')+'</svg>';
}
// Mount a demo once per visit. Hidden programs keep their own DOM and timers.
const appButtons=projects.map(([name],index)=>{
 const button=document.createElement('button');
 button.setAttribute('aria-label',name);
 button.title=name;
 button.innerHTML=icon(index)+'<span>'+['Такт','Evo','Cloud','Bot'][index]+'</span>';
 button.onclick=()=>switchDemo(index);
 $('#apps').append(button);
 return button;
});
const panels=new Map();
function showDemo(index,direction=0){
 const game=index===4;
 crt.dataset.app=['tact','evo','cloud','bot','arcade'][index];
 $('#badge').innerHTML=icon(index);
 $('#program').textContent=game?'Dota Run':projects[index][0];
 $('#launcher').hidden=game;
 $('#local').textContent=game?'Аркада':'0'+(index+1)+' / 04';
 $('#program').title=game?'Dota Run':projects[index][3];
 $('#apps').style.setProperty('--slot',index);
 appButtons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 if(game){arcade(desktop,session.signal);return}
 const outgoing=desktop.querySelector('.demo-panel:not([hidden]):not([inert])');
 for(const [i,panel] of panels){
  panel.getAnimations?.().forEach(a=>a.cancel());
  panel.inert=index!==i;
  panel.hidden=index!==i;
 }
 if(!panels.has(index)){
  const panel=document.createElement('div');
  panel.className='demo-panel';
  panel.setAttribute('role','region');
  panel.setAttribute('aria-label',projects[index][0]);
  panels.set(index,panel);
  desktop.append(panel);
  [tactDemo,chatDemo,cloudDemo,botDemo][index](panel,session.signal);
 }
 const panel=panels.get(index);
 for(const log of panel.querySelectorAll('[role=log]'))log.scrollTop=log.scrollHeight;
 if(direction&&!reduceMotion.matches&&panel.animate){
  if(outgoing&&outgoing!==panel){
   outgoing.hidden=false;
   const exit=outgoing.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-direction*13)+'%)'}],
    {duration:155,easing:'ease-in',fill:'forwards'});
   exit.onfinish=()=>{if(outgoing.inert)outgoing.hidden=true;exit.cancel()};
  }
  panel.animate([{opacity:0,transform:'translateX('+direction*14+'%)'},{opacity:1,transform:'none'}],
   {duration:305,delay:115,fill:'backwards',easing:'cubic-bezier(.16,.82,.22,1)'});
 }
}
function switchDemo(index,direction=Math.sign(index-current)){
 if(phase!=='inside'||modeInside!=='promo'||index===current)return;
 const refocus=desktop.contains(document.activeElement);
 projectAt(index);
 history.replaceState({monitor:true},'','#projects/'+projects[current][1]);
 showDemo(index,direction);
 if(refocus)appButtons[index].focus({preventScroll:true});
 tickSound();
}
function cycleDemo(step){switchDemo((current+step+projects.length)%projects.length,step)}
$('#prev-app').onclick=()=>cycleDemo(-1);
$('#next-app').onclick=()=>cycleDemo(1);
// A horizontal swipe on the glass works alongside taps, scrolling and text editing.
let swipe;
desktop.addEventListener('pointerdown',e=>{
 swipe=null;
 if(e.pointerType!=='touch'||!e.isPrimary||modeInside!=='promo')return;
 if(e.target.closest('button,input,select')||e.clientX<22||innerWidth-e.clientX<22)return;
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
});
desktop.addEventListener('pointercancel',()=>swipe=null);
desktop.addEventListener('pointerup',e=>{
 if(!swipe||swipe.id!==e.pointerId)return;
 const x=e.clientX-swipe.x,y=e.clientY-swipe.y;
 swipe=null;
 if(Math.abs(x)>Math.max(51,Math.abs(y)*1.7))cycleDemo(x<0?1:-1);
});
function enter(){
 if(phase!=='entering')return;
 phase='inside';
 crt.hidden=false;
 showDemo(modeInside==='game'?4:current);
 (desktop.querySelector('[data-focus]')||(modeInside==='game'?leave:appButtons[current])).focus({preventScroll:true});
}
function lockPage(locked){
 $('.page').inert=locked;
 // Mirror the disabled state on the launchers until the camera is back.
 for(const button of all('.disk'))button.disabled=locked;
}
function exitComplete(){
 phase='outside';
 lockPage(false);
 document.body.classList.remove('using-crt','at-screen');
 const previousButton=returnFocus?.matches?.('.disk');
 const target=previousButton?all('.disk')[current]:returnFocus;
 target?.focus({preventScroll:true});
 active=-1;
 measure();
}
function exitMonitor(restoreHistory=true){
 if(!['entering','inside'].includes(phase))return;
 phase='leaving';
 if(restoreHistory&&history.state?.monitor)history.back();
 session.abort();
 panels.clear();swipe=null;
 crt.hidden=true;
 desktop.replaceChildren();
 if(pc)pc.zoom(false,modeInside,exitComplete);
 else exitComplete();
}
window.restoreMonitor=()=>{
 crt.removeAttribute('style');
 if(phase==='entering')enter();
 if(phase==='leaving')exitComplete();
};
window.openMonitor=(mode,remember=true)=>{
 if(phase!=='outside')return;
 phase='entering';modeInside=mode;typed='';
 session=new AbortController();
 if(remember&&mode==='promo'){
  history.replaceState(null,'','#'+page);
  history.pushState({monitor:true},'','#projects/'+projects[current][1]);
 }
 returnFocus=document.activeElement;
 lockPage(true);
 document.body.classList.add('using-crt','at-screen');
 if(pc)pc.zoom(true,mode,enter);
 else enter();
};
leave.onclick=()=>exitMonitor();
window.monitorKey=key=>{
 if(phase!=='outside')return;
 if(!key){typed='';return}
 typed=(typed+key.toLowerCase()).slice(-4);
 if((page==='home'||page==='projects')&&typed==='dota')openMonitor('game');
};
document.addEventListener('keydown',e=>{
 if(phase==='inside'&&modeInside==='promo'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&
    !e.target.closest('input,textarea,select,[contenteditable]')&&['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();
  const onApp=e.target.closest('#apps');
  cycleDemo(e.key==='ArrowRight'?1:-1);
  if(onApp)appButtons[current].focus({preventScroll:true});
  return;
 }
 if(e.key==='Tab'&&phase==='inside'){
  const controls=all('#crt :is(button,input,select):not([disabled])').filter(el=>!el.closest('[inert]')&&el.getClientRects().length);
  const first=controls[0],last=controls.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
 if(e.key==='Escape'){
  if(phase==='outside'&&page!=='home')pageTo('home');
  else exitMonitor();
  return;
 }
});
function loop(signal,fn,ms){
 const timer=setInterval(fn,ms);
 signal.addEventListener('abort',()=>clearInterval(timer),{once:true});
 return ()=>clearInterval(timer);
}
function tactDemo(root,signal){
 root.innerHTML=`
 <div class="tact-face">
  <div class="durations"><button data-seconds="1500">Фокус · 25 мин</button><button data-seconds="300">Отдых · 5 мин</button><button data-seconds="10">Тест · 10 с</button></div>
  <div id="clock">25:00</div>
  <div class="ticks" aria-hidden="true">${'<i></i>'.repeat(61)}</div>
  <div class="center"><button data-focus class="primary" id="toggle"></button><button id="restart">Сбросить</button></div>
  <div id="timer-note" role="status"></div>
 </div>`;
 let duration,remaining,deadline;
 const toggle=$('#toggle'),note=$('#timer-note');
 function paint(){
  if(deadline)remaining=Math.max(0,deadline-Date.now());
  const sec=Math.ceil(remaining/1000);
  $('#clock').textContent=[Math.floor(sec/60),sec%60].map(n=>String(n).padStart(2,'0')).join(':');
  all('.ticks i').forEach((el,i)=>el.classList.toggle('dim',i>=remaining/duration*61));
  if(!remaining&&deadline){
   deadline=0;update();
  }
 }
 function update(){
  toggle.textContent=deadline?'Пауза':!remaining?'Ещё раз':remaining===duration?'Старт':'Продолжить';
  note.textContent=deadline?'Таймер работает во всех вкладках демо.':!remaining?'Время вышло! Выбери следующую сессию.':remaining===duration?'Выбери длительность и нажми «Старт».':'На паузе.';
  $('#clock').classList.toggle('ticking',!!deadline);
 }
 function reset(seconds){
  deadline=0;duration=remaining=seconds*1000;
  all('[data-seconds]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.seconds===seconds));
  paint();update();
 }
 all('[data-seconds]').forEach(b=>b.onclick=()=>reset(+b.dataset.seconds));
 $('#restart').onclick=()=>reset(duration/1000);
 toggle.onclick=()=>{
  if(deadline){paint();deadline=0}
  else {if(!remaining)remaining=duration;deadline=Date.now()+remaining}
  paint();update();
 };
 reset(1500);loop(signal,()=>{if(deadline)paint()},150);
}

// Replayable, inspectable backend steps shared by the three simulations.
function trace(root,steps,signal){
 const panel=root.querySelector('.trace');
 panel.innerHTML='<div class="route"></div><div class="explain" role="status"></div>';
 const explain=panel.lastElementChild;
 let busy=false;
 function show(i,message){
  nodes.forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);b.classList.toggle('done',busy&&j<i)});
  explain.textContent=message||steps[i][1];
 }
 const nodes=steps.map(([name],i)=>{
  const b=document.createElement('button');
  b.innerHTML='<span>0'+(i+1)+'</span>'+name;
  b.onclick=()=>{if(!busy)show(i)};
  panel.firstElementChild.append(b);
  return b;
 });
 show(0);
 return (action,finish,ms=1250)=>{
  if(busy)return;
  busy=true;
  nodes.forEach(b=>b.disabled=true);
  let i=0;
  function step(){
   if(i===steps.length){
    busy=false;nodes.forEach(b=>b.disabled=false);
    show(i-1,finish());return;
   }
   show(i,action(i));i++;
  }
  step();
  const stop=loop(signal,()=>{step();if(!busy)stop()},ms);
 };
}
function chatDemo(root,signal){
 root.innerHTML=`<div class="workspace">
 <div class="messages" role="log"><div class="bubble">Отправь сообщение и проследи его путь.</div></div>
 <form><input aria-label="Сообщение" maxlength="160" placeholder="Напиши сообщение…" required autocomplete="off"><button class="primary">Отправить</button></form>
 <div class="trace"></div></div>`;
 const log=$('.messages'),form=root.querySelector('form'),send=form.querySelector('button'),input=form.querySelector('input');
 const animate=trace(root,[
  ['WebSocket','WebSocket держит соединение открытым. По нему чат отправляет сообщения.'],
  ['Chat','Сервис чата проверяет доступ к диалогу и присваивает сообщению номер.'],
  ['PostgreSQL','PostgreSQL сохраняет сообщение в истории чата.'],
  ['Kafka','Чат публикует событие в Kafka. Сервисы доставки и уведомлений читают его независимо.'],
  ['Клиент','Собеседник получает сообщение по WebSocket. В чате появляется отметка о доставке.']
 ],signal);
 let serial=0;
 form.onsubmit=e=>{
  e.preventDefault();
  const text=input.value.trim();
  if(!text||send.disabled)return;
  input.value='';send.disabled=true;
  const msg=document.createElement('div'),status=document.createElement('small');
  msg.className='bubble outgoing';msg.textContent=text;msg.append(status);log.append(msg);
  if(log.children.length>24)log.firstElementChild.remove();
  const id=++serial;
  animate(i=>{
   status.textContent=['Отправка…','Принято · #'+id,'Сохранено','Событие отправлено','Доставлено ✓✓'][i];
   log.scrollTop=log.scrollHeight;
  },()=>{
   send.disabled=false;
   return 'Доставлено ✓✓  Выбери этап, чтобы узнать подробности.';
  });
 };
}
function cloudDemo(root,signal){
 root.innerHTML=`<div class="workspace">
 <div class="storage"><div class="drive-icon">${icon(2)}</div>
 <div class="meter"><div id="object">0 объектов · 0 КБ</div><div class="chunks">${'<i></i>'.repeat(16)}</div><div id="checksum">Выбери файл для загрузки</div></div></div>
 <form><select aria-label="Тестовый файл"><option value="16">logs.txt · 16 КБ</option><option value="32">metrics.csv · 32 КБ</option></select><button class="primary">Загрузить</button></form>
 <div class="trace"></div></div>`;
 const form=root.querySelector('form'),pick=form.querySelector('select'),upload=form.querySelector('button');
 const store=new Map(),parts=all('.chunks i');
 const run=trace(root,[
  ['PUT','PUT передаёт серверу имя и содержимое файла. В демо всё остаётся в памяти браузера.'],
  ['Поток','Файл идёт по частям. Сервер может записывать блоки на диск по мере поступления.'],
  ['Хеш','Сервер считает контрольную сумму и ищет совпадения с загруженными файлами.'],
  ['WAL','Изменения сначала попадают в журнал WAL. После сбоя по нему можно восстановить индекс.'],
  ['Индекс','Индекс связывает имя файла с данными. GET находит и возвращает файл по имени.']
 ],signal);
 form.onsubmit=e=>{
  e.preventDefault();if(upload.disabled)return;
  upload.disabled=pick.disabled=true;
  const size=+pick.value,name=pick.selectedOptions[0].text.split(' ')[0];
  const sample=name==='logs.txt'?'200 GET /projects 12ms\n':'service,requests\nchat,128\n';
  const data=sample.repeat(Math.ceil(size*1024/sample.length)).slice(0,size*1024);
  let hash=2166136261,index=0,key,duplicate;
  const info=$('#checksum'),title=$('#object');
  parts.forEach(p=>p.classList.remove('saved'));
  function chunk(){
   const block=data.slice(index*size*64,(index+1)*size*64);
   for(let j=0;j<block.length;j++)hash=Math.imul(hash^block.charCodeAt(j),16777619)>>>0;
   parts[index++].classList.add('saved');
   info.textContent='Блок '+index+' / 16  ·  FNV-1a '+hash.toString(16).padStart(8,'0');
  }
  run(i=>{
   if(i===0){title.textContent='PUT /demo/'+name;info.textContent=size+' КБ · 16 блоков'}
   if(i===1){
    const stop=loop(signal,()=>{if(index<16)chunk();if(index===16)stop()},80);
   }
   if(i===2){
    while(index<16)chunk();
    key=hash.toString(16).padStart(8,'0');
    duplicate=store.get(key)?.data===data;
    info.textContent=key+' · '+(duplicate?'Объект уже есть':'Новый объект');
   }
   if(duplicate&&i===3)return 'Содержимое совпало. Повторно записывать файл и менять индекс не нужно.';
   if(i===4){
    store.set(key,{data,size,name});
    title.textContent=store.size+' из 2 файлов · '+[...store.values()].reduce((s,f)=>s+f.size,0)+' КБ';
    info.textContent='GET /demo/'+name+' · 200 OK';
   }
  },()=>{
   upload.disabled=pick.disabled=false;
   return duplicate?'Дубликат найден. Объём хранилища остался прежним.':'Файл сохранён в памяти демо. Загрузи его ещё раз, чтобы проверить поиск дубликатов.';
  },1350);
 };
}
function botDemo(root,signal){
 root.innerHTML=`<div class="bot-intro">
 <div class="robot">${icon(3)}</div>
 <b>Бот для заказов</b>
 <div>Прими первый заказ в тестовом чате.</div>
 <button class="primary" data-focus>Создать бота</button></div>`;
 $('.bot-intro button').onclick=()=>{
  root.innerHTML=`<div class="workspace">
  <div class="orders" role="log"><div class="online">● Бот создан · @orders_demo</div><div class="empty">Что добавим в заказ?</div></div>
  <form><input placeholder="Например, латте" aria-label="Название заказа" maxlength="48" autocomplete="off" required><select aria-label="Количество"><option>1 шт.</option><option>2 шт.</option><option>3 шт.</option><option>4 шт.</option><option>5 шт.</option></select><button class="primary">Создать заказ</button></form>
  <div class="trace"></div></div>`;
  const form=root.querySelector('form'),input=form.querySelector('input'),qty=form.querySelector('select'),submit=form.querySelector('button'),list=$('.orders');
  const animate=trace(root,[
   ['Telegram','Введи название и количество. Бот получает заказ через Telegram Bot API.'],
   ['Go','Обработчик на Go проверяет название и количество, затем формирует заказ.'],
   ['Заказы','Бот ставит заказ в очередь и добавляет кнопку «Выполнить».']
  ],signal);
  let serial=0;
  form.onsubmit=e=>{
   e.preventDefault();
   const title=input.value.trim();
   if(!title||submit.disabled)return;
   root.querySelector('.empty')?.remove();
   submit.disabled=true;
   const row=document.createElement('div'),label=document.createElement('span'),action=document.createElement('button');
   label.textContent='#'+String(++serial).padStart(2,'0')+'  '+title+' × '+qty.value;
   row.className='order';row.append(label,action);list.append(row);
   input.value='';qty.selectedIndex=0;
   action.disabled=true;
   action.onclick=()=>{row.remove();root.querySelector('.explain').textContent='Готово. Заказ убран из очереди.'};
   animate(i=>{
    action.textContent=['Отправка…','Проверка…','Принят ✓'][i];
    list.scrollTop=list.scrollHeight;
   },()=>{
    action.textContent='Выполнить';action.disabled=submit.disabled=false;
    return 'Заказ в очереди. Нажми «Выполнить», когда он будет готов.';
   },1100);
  };
 };
}
