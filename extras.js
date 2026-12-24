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
function enter(){
 if(phase!=='entering')return;
 phase='inside';
 const index=modeInside==='game'?4:current;
 crt.dataset.app=['tact','evo','cloud','bot','arcade'][index];
 $('#badge').innerHTML=icon(index);
 $('#program').textContent=index===4?'Dota Run':projects[index][0];
 $('#local').textContent=index===4?'Аркада':'Локальное демо';
 crt.hidden=false;
 [tactDemo,chatDemo,cloudDemo,botDemo,arcade][index](desktop,session.signal);
 (desktop.querySelector('[data-focus]')||leave).focus({preventScroll:true});
}
function exitComplete(){
 phase='outside';
 $('.page').inert=false;
 document.body.classList.remove('using-crt');
 returnFocus?.focus({preventScroll:true});
}
function exitMonitor(){
 if(!['entering','inside'].includes(phase))return;
 phase='leaving';
 session.abort();
 crt.hidden=true;
 desktop.replaceChildren();
 document.body.classList.remove('at-screen');
 if(pc)pc.zoom(false,modeInside,exitComplete);
 else exitComplete();
}
window.restoreMonitor=()=>{
 crt.removeAttribute('style');
 if(phase==='entering')enter();
 if(phase==='leaving')exitComplete();
};
window.openMonitor=mode=>{
 if(phase!=='outside')return;
 phase='entering';modeInside=mode;typed='';
 session=new AbortController();
 returnFocus=document.activeElement;
 $('.page').inert=true;
 document.body.classList.add('using-crt','at-screen');
 if(pc)pc.zoom(true,mode,enter);
 else enter();
};
leave.onclick=exitMonitor;
$('#promo-key').onclick=()=>openMonitor('promo');
window.monitorKey=key=>{
 if(phase!=='outside')return;
 if(!key){typed='';return}
 typed=(typed+key.toLowerCase()).slice(-4);
 if(page==='home'&&typed==='dota')openMonitor('game');
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(phase==='outside')pageTo('home');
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
  note.textContent=deadline?'Идёт отсчёт. Можно поставить на паузу.':!remaining?'Время вышло! Выбери следующую сессию.':remaining===duration?'Выбери длительность и нажми «Старт».':'На паузе. Остаток времени сохранён.';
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
function trace(steps,signal){
 const panel=$('#trace');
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
 return (action,finish,ms=1550)=>{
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
 <div class="messages" role="log"><div class="bubble">Привет! Отправь сообщение, чтобы увидеть его путь.</div></div>
 <form><input aria-label="Сообщение" maxlength="160" placeholder="Напиши сообщение…" required autocomplete="off"><button class="primary">Отправить</button></form>
 <div id="trace"></div></div>`;
 const log=$('.messages'),form=$('#desktop form'),send=form.querySelector('button'),input=form.querySelector('input');
 const animate=trace([
  ['WebSocket','Клиент отправляет текст по открытому соединению. Его не нужно создавать для каждого сообщения.'],
  ['Chat','Сервис чата проверяет доступ к диалогу и присваивает сообщению номер. За вход в аккаунт отвечает Auth.'],
  ['PostgreSQL','База сохраняет запись в истории чата. При повторном входе клиент запросит эту историю.'],
  ['Kafka','Чат публикует событие. Другие сервисы могут получить его независимо друг от друга.'],
  ['Клиент','Клиент собеседника получает сообщение по WebSocket. В чате появляется отметка о доставке.']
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
   return 'Доставлено ✓✓  Нажми на этап, чтобы прочитать пояснение ещё раз, или отправь следующее сообщение.';
  });
 };
}
function cloudDemo(root,signal){
 root.innerHTML=`<div class="workspace">
 <div class="storage"><div class="drive-icon">${icon(2)}</div>
 <div class="meter"><div id="object">0 объектов · 0 КБ</div><div class="chunks">${'<i></i>'.repeat(16)}</div><div id="checksum">Выбери файл для загрузки</div></div></div>
 <form><select aria-label="Тестовый файл"><option value="16">logs.txt · 16 КБ</option><option value="32">metrics.csv · 32 КБ</option></select><button class="primary">Загрузить</button></form>
 <div id="trace"></div></div>`;
 const form=$('#desktop form'),pick=form.querySelector('select'),upload=form.querySelector('button');
 const store=new Map(),parts=all('.chunks i');
 const run=trace([
  ['PUT','Сервер получает имя объекта и размер файла. В этом демо образцы создаются в памяти браузера.'],
  ['Поток','Сервер читает данные частями. В реальном хранилище блоки можно писать на диск сразу, без полной копии в памяти.'],
  ['Хеш','По мере чтения сервер считает контрольную сумму. По ней он ищет уже сохранённые данные.'],
  ['WAL','Сервер записывает намерение изменить индекс в журнал. После сбоя журнал помогает восстановить изменения.'],
  ['Индекс','Индекс связывает имя объекта с данными. Запрос GET находит по этому имени нужный файл.']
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
  },1600);
 };
}
function botDemo(root,signal){
 root.innerHTML=`<div class="bot-intro">
 <div class="robot">${icon(3)}</div>
 <b>Бот для заказов</b>
 <div>Создай тестового бота и прими первый заказ.<br>Всё останется внутри демо.</div>
 <button class="primary" data-focus>Создать бота</button></div>`;
 $('.bot-intro button').onclick=()=>{
  root.innerHTML=`<div class="workspace">
  <div class="orders" role="log"><div class="online">● Бот создан · @orders_demo</div><div class="empty">Что добавим в заказ?</div></div>
  <form><input placeholder="Например, латте" aria-label="Название заказа" maxlength="48" autocomplete="off" required><select aria-label="Количество"><option>1 шт.</option><option>2 шт.</option><option>3 шт.</option><option>4 шт.</option><option>5 шт.</option></select><button class="primary">Создать заказ</button></form>
  <div id="trace"></div></div>`;
  const form=$('#desktop form'),input=form.querySelector('input'),qty=form.querySelector('select'),submit=form.querySelector('button'),list=$('.orders');
  const animate=trace([
   ['Telegram','Введи название и количество. В Telegram такое сообщение приходит боту как обновление через Bot API.'],
   ['Go','Обработчик на Go проверяет текст, разбирает количество и формирует задачу для списка заказов.'],
   ['Заказы','Бот добавляет задачу в список и возвращает кнопку, которой можно отметить заказ выполненным.']
  ],signal);
  let serial=0;
  form.onsubmit=e=>{
   e.preventDefault();
   const title=input.value.trim();
   if(!title||submit.disabled)return;
   $('.empty')?.remove();
   submit.disabled=true;
   const row=document.createElement('div'),label=document.createElement('span'),action=document.createElement('button');
   label.textContent='#'+String(++serial).padStart(2,'0')+'  '+title+' × '+qty.value;
   row.className='order';row.append(label,action);list.append(row);
   input.value='';qty.selectedIndex=0;
   action.disabled=true;
   action.onclick=()=>{row.remove();$('.explain').textContent='Заказ выполнен и убран из очереди. Можно создать следующий.'};
   animate(i=>{
    action.textContent=['Отправка…','Проверка…','Принят ✓'][i];
    list.scrollTop=list.scrollHeight;
   },()=>{
    action.textContent='Выполнить';action.disabled=submit.disabled=false;
    return 'Заказ создан. Нажми «Выполнить», чтобы убрать его из очереди, или добавь ещё один.';
   },1100);
  };
 };
}
