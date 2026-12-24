const monitorDialog = document.getElementById('console');
const motionReduced = matchMedia('(prefers-reduced-motion: reduce)');
let openTimer = 0;
let bootTimer;
let returnFocus;
let modeInside;
const promos = [
 {caption:'Запусти фокус-сессию. Когда время выйдет, «Такт» подаст сигнал и предложит сделать перерыв.',
  html:'<div class="takt-demo"><small>● ФОКУС</small><b class="takt-clock">25:00</b><div class="takt-bar"></div><span class="takt-start">▶ Старт</span></div>'},
 {caption:'Сообщение появляется у собеседника без перезагрузки. Визуализация показывает, где в этой цепочке WebSocket и Kafka.',
  html:'<div class="chat-demo"><span>Привет! Сервис поднялся?</span><span>Да, сообщение дошло.</span><small>ДОСТАВЛЕНО ✓</small></div>'},
 {caption:'Mini Cloud принимает файл частями, считает контрольную сумму на лету и сохраняет объект.',
  html:'<div class="cloud-demo"><small>PUT /storage/demo.zip</small><strong>Запись объекта</strong><div><i></i></div><code>CHECKSUM OK · OBJECT SAVED</code></div>'},
 {caption:'Задачу можно добавить, посмотреть в списке и удалить прямо из чата Telegram.',
  html:'<div class="chat-demo bot-demo"><span>Введите название задачи</span><span>Обновить портфолио</span><small>✓ ЗАДАЧА ДОБАВЛЕНА</small></div>'}
];

function playPromo() {
 const item = promos[current];
 $('#promo-display').innerHTML = item.html;
 const clock = $('.takt-clock');
 if (clock && !motionReduced.matches) {
  setTimeout(() => { clock.textContent = '24:59'; }, 1250);
  setTimeout(() => { clock.textContent = '24:58'; }, 2250);
 }
}

window.openMonitor = function openMonitor(mode) {
 if (monitorDialog.open || openTimer) return;
 modeInside = mode;
 returnFocus = document.activeElement;
 $('#console-title').textContent = {game:'Тритон и маяк',flow:'Маршрут сообщения',promo:projects[current][0]}[mode];
 $('#runner').hidden = true;
 $('#flow').hidden = mode !== 'flow';
 $('#promo').hidden = mode !== 'promo';
 $('#boot').hidden = mode !== 'game';
 if (mode === 'game') prepareRun();
 if (mode === 'flow') resetFlow();
 if (mode === 'promo') {
  $('#promo-caption').textContent = promos[current].caption;
  $('#promo-repo').href = $('#repo').href;
 }
 pc?.zoom(true);
 document.body.classList.add('entering');
 openTimer = setTimeout(() => {
  openTimer = 0;
  document.body.classList.remove('entering');
  monitorDialog.showModal();
  if (mode === 'game') {
   bootTimer = setTimeout(() => {
    $('#boot').hidden = true;
    $('#runner').hidden = false;
    $('#jump').focus();
   }, motionReduced.matches ? 0 : 460);
  } else if (mode === 'promo') {
   playPromo();
   $('#promo-replay').focus();
  } else $('#send-packet').focus();
 }, pc && !motionReduced.matches ? 940 : 0);
};

$('.console-close').onclick = () => monitorDialog.close();
$('#architecture').onclick = () => window.openMonitor('flow');
$('#promo-key').onclick = () => window.openMonitor('promo');
$('#promo-replay').onclick = playPromo;
monitorDialog.addEventListener('close', () => {
 cancelAnimationFrame(runFrame);
 clearTimeout(packetTimer);
 clearTimeout(bootTimer);
 pc?.zoom(false);
 returnFocus?.focus({preventScroll:true});
});
let typed = '', lastKey = 0;
window.monitorKey = key => {
 if (monitorDialog.open || openTimer) return;
 const time = performance.now();
 if (!key || time - lastKey > 5000) typed = '';
 lastKey = time;
 if (!key) return;
 typed = (typed + key.toLowerCase()).slice(-4);
 if (['дота','dota','ljnf'].includes(typed)) {
  typed = '';
  window.openMonitor('game');
 }
};
document.addEventListener('keydown', event => {
 if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey &&
    !event.target.matches('input,textarea,[contenteditable]') && /^[а-яёa-z]$/i.test(event.key)) {
  window.monitorKey(event.key);
 }
 if (event.key === 'Escape' && openTimer) {
  clearTimeout(openTimer);
  openTimer = 0;
  document.body.classList.remove('entering');
  pc?.zoom(false);
 }
 if (monitorDialog.open && modeInside === 'game' &&
    (event.code === 'Space' || event.key === 'ArrowUp') &&
    !event.target.matches('.console-close')) {
  event.preventDefault();
  if (!event.repeat) jumpOrStart();
 }
});

const descriptions = {
 client:'Клиент держит WebSocket-соединение с сервисом чата и отправляет сообщение.',
 chat:'Chat service принимает сообщения по WebSocket и публикует события в Kafka.',
 broker:'Kafka передаёт события между сервисами.',
 auth:'Auth service отвечает за учётные записи и авторизацию.',
 store:'PostgreSQL хранит данные приложения.'
};
const flowStatus = $('#flow-status');
let packetTimer;
function selectNode(id) {
 for (const node of all('.node')) node.setAttribute('aria-pressed', node.dataset.node === id);
 flowStatus.textContent = descriptions[id];
}
function resetFlow() {
 clearTimeout(packetTimer);
 for (const node of all('.node')) node.setAttribute('aria-pressed', false);
 $('#send-packet').disabled = false;
 flowStatus.textContent = 'Упрощённая схема Evo Messenger. Выбери узел или отправь тестовое сообщение.';
}
for (const node of all('.node')) node.onclick = () => {
 clearTimeout(packetTimer);
 $('#send-packet').disabled = false;
 selectNode(node.dataset.node);
};
$('#send-packet').onclick = () => {
 const path = ['client', 'chat', 'broker'];
 $('#send-packet').disabled = true;
 function advance(index) {
  selectNode(path[index]);
  if (index < path.length - 1) packetTimer = setTimeout(() => advance(index + 1), 650);
  else $('#send-packet').disabled = false;
 }
 advance(0);
};

const gameCanvas = $('#run-screen');
const screen = gameCanvas.getContext('2d');
const runStatus = $('#run-status');
const jump = $('#jump');
const floor = 186;
const speed = 136;
const finish = 2100;
const rocks = [440, 695, 900, 1180, 1305, 1510, 1770, 1920];
const sprite = [
 '........333.........',
 '.......33333..3.....',
 '....44433333333.....',
 '...4222222222224....',
 '..42222111221124....',
 '..42222151221524....',
 '...42222222222224...',
 '....4222111112224...',
 '.44..42211111124....',
 '4424..422222224.....',
 '.44244452222245.....',
 '..4455522252455..1..',
 '....42222245544411..',
 '.....4422444........',
 '....4424.424........',
 '...4444..4444.......'
];
const guard = [
 '...4....4....',
 '...44..44....',
 '..43333334...',
 '..43133134...',
 '..43333334...',
 '...443344....',
 '...422224....',
 '..42222224...',
 '.4422542244..',
 '444225422444.',
 '..42222224...',
 '...422224....',
 '...444444....',
 '..444..444...'
];
const colors = {1:'#a2f6cc',2:'#47c0a3',3:'#ed8e75',4:'#1b5870',5:'#37567c'};
const guardColors = {1:'#ffe19b',2:'#776083',3:'#b96e88',4:'#382d4d',5:'#d09263'};
let runFrame = 0, lastFrame, distance, height, velocity, state;

function prepareRun() {
 cancelAnimationFrame(runFrame);
 lastFrame = 0;
 distance = height = velocity = 0;
 state = 'ready';
 jump.textContent = 'Начать';
 runStatus.textContent = 'Пробел, стрелка вверх или тап по экрану — прыжок.';
 paintGame();
}

function jumpOrStart() {
 if (!monitorDialog.open || modeInside !== 'game' || $('#runner').hidden) return;
 if (state !== 'running') {
  prepareRun();
  state = 'running';
  jump.textContent = 'Прыгнуть';
  runStatus.textContent = 'Перепрыгни восемь теневых стражей и добеги до маяка.';
  runFrame = requestAnimationFrame(tickRun);
  return;
 }
 if (height === 0) velocity = 340;
}

document.addEventListener('visibilitychange', () => { lastFrame = 0; });

function tickRun(time) {
 const elapsed = lastFrame ? Math.min((time - lastFrame) / 1000, .04) : 0;
 lastFrame = time;
 distance += speed * elapsed;
 if (height > 0 || velocity > 0) {
  height = Math.max(0, height + velocity * elapsed);
  velocity = height > 0 ? velocity - 910 * elapsed : 0;
 }
 const hit = rocks.some(rock => {
  const left = rock - distance;
  return left < 101 && left + 24 > 75 && height < 25;
 });
 if (hit || distance >= finish) {
  state = hit ? 'lost' : 'won';
  runStatus.textContent = hit ? 'Страж преградил путь. Попробуешь ещё?' : 'Маяк зажёгся. Маршрут пройден!';
  jump.textContent = 'Ещё раз';
 }
 paintGame();
 if (state === 'running') runFrame = requestAnimationFrame(tickRun);
}

function paintGame() {
 const gradient = screen.createLinearGradient(0, 0, 0, 240);
 gradient.addColorStop(0, '#092229');
 gradient.addColorStop(1, '#1b5350');
 screen.fillStyle = gradient;
 screen.fillRect(0, 0, 480, 240);
 for (let i = 0; i < 21; i++) {
  const x = ((i * 43 - distance * .13) % 512 + 512) % 512;
  screen.fillStyle = i % 3 ? '#4d8c83' : '#9be6b2';
  screen.fillRect(Math.floor(x), 27 + (i * 29) % 106, 2, 2);
 }
 screen.fillStyle = '#18403e';
 for (let i = 0; i < 10; i++) {
  const x = ((i * 61 - distance * .31) % 550 + 550) % 550 - 62;
  const y = 131 + (i * 17) % 44;
  screen.fillRect(x, y, 56, floor - y);
  screen.fillRect(x + 13, y - 10, 28, 12);
 }
 screen.fillStyle = '#1c7364';
 screen.fillRect(0, floor, 480, 3);
 screen.fillStyle = '#112c30';
 screen.fillRect(0, floor + 3, 480, 54);
 screen.fillStyle = '#347260';
 for (let x = -(distance % 31); x < 480; x += 31) screen.fillRect(Math.floor(x), 197, 8, 2);
 for (const obstacle of rocks) {
  const x = Math.floor(obstacle - distance);
  if (x < -32 || x > 480) continue;
  const step = state === 'running' && Math.floor(distance / 13) % 2;
  guard.forEach((row, y) => [...row].forEach((pixel, part) => {
   if (pixel === '.') return;
   screen.fillStyle = guardColors[pixel];
   screen.fillRect(x + part * 2, floor - 28 + y * 2 - (step && y > 11 && part > 7 ? 2 : 0), 2, 2);
  }));
 }
 const lighthouse = Math.floor(finish - distance + 112);
 if (lighthouse < 490) {
  screen.fillStyle = '#b7cfc2';
  screen.fillRect(lighthouse, floor - 92, 26, 92);
  screen.fillStyle = '#ef8864';
  screen.fillRect(lighthouse - 6, floor - 96, 38, 9);
  screen.fillRect(lighthouse, floor - 53, 26, 15);
  screen.fillStyle = '#ffdb8d';
  screen.fillRect(lighthouse + 5, floor - 84, 16, 15);
  if (state === 'won') {
   screen.fillStyle = '#ffdb8d44';
   screen.beginPath();
   screen.moveTo(lighthouse + 12, floor - 77);
   screen.lineTo(480, 42);
   screen.lineTo(480, 163);
   screen.fill();
  }
 }
 const stride = state === 'running' && height === 0 && Math.floor(distance / 14) % 2;
 sprite.forEach((row, y) => [...row].forEach((pixel, x) => {
  if (pixel === '.') return;
  screen.fillStyle = colors[pixel];
  screen.fillRect(67 + x * 2, Math.floor(floor - 32 - height + y * 2 - (stride && y > 13 && x > 7 ? 2 : 0)), 2, 2);
 }));
 screen.font = 'bold 12px monospace';
 screen.fillStyle = '#b8e4cd';
 screen.fillText('ДО МАЯКА', 17, 24);
 screen.fillStyle = '#235754';
 screen.fillRect(99, 15, 361, 8);
 screen.fillStyle = '#83dfaa';
 screen.fillRect(99, 15, Math.min(1,distance / finish) * 361, 8);
 for (let y = 0; y < 240; y += 3) {
  screen.fillStyle = '#091b2822';
  screen.fillRect(0, y, 480, 1);
 }
}
jump.onclick = jumpOrStart;
gameCanvas.onclick = jumpOrStart;
