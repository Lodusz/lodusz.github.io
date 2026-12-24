const monitorDialog = document.getElementById('console');
const motionReduced = matchMedia('(prefers-reduced-motion: reduce)');
let openTimer = 0;
let returnFocus;
let modeInside;

window.openMonitor = function openMonitor(mode) {
 if (monitorDialog.open || openTimer) return;
 modeInside = mode;
 returnFocus = document.activeElement;
 document.getElementById('console-title').textContent =
  mode === 'game' ? 'Тритон и маяк' : 'Маршрут сообщения';
 $('#runner').hidden = mode !== 'game';
 $('#flow').hidden = mode !== 'flow';
 if (mode === 'game') prepareRun();
 else resetFlow();
 pc?.zoom(true);
 document.body.classList.add('entering');
 openTimer = setTimeout(() => {
  openTimer = 0;
  document.body.classList.remove('entering');
  monitorDialog.showModal();
  (mode === 'game' ? $('#jump') : $('#send-packet')).focus();
 }, pc && !motionReduced.matches ? 500 : 0);
};

$('.console-close').onclick = () => monitorDialog.close();
$('#architecture').onclick = () => window.openMonitor('flow');
$('#arcade').onclick = () => window.openMonitor('game');
monitorDialog.addEventListener('close', () => {
 cancelAnimationFrame(runFrame);
 clearTimeout(packetTimer);
 pc?.zoom(false);
 returnFocus?.focus({preventScroll:true});
});
document.addEventListener('keydown', event => {
 if (event.key === 'F2' && !monitorDialog.open && !event.repeat) {
  event.preventDefault();
  window.openMonitor('game');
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
 '.......3333..333....',
 '......3333333333....',
 '....22..222222..22..',
 '...211221122112211..',
 '...211221122112211..',
 '..22222222222222222.',
 '...222222222222222..',
 '.4.222211111111222..',
 '44..2221111111122...',
 '444..22222222222....',
 '..4422222222222.....',
 '....2222222222......',
 '.....22222222.......',
 '....222..222........',
 '...2222..2222.......'
];
const colors = {1:'#8cf2c4', 2:'#46c99e', 3:'#e88a6d', 4:'#529fbd'};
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
 if (!monitorDialog.open || modeInside !== 'game') return;
 if (state !== 'running') {
  prepareRun();
  state = 'running';
  jump.textContent = 'Прыгнуть';
  runStatus.textContent = 'Впереди 8 преград. Добеги до маяка.';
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
  runStatus.textContent = hit ? 'Споткнулся. Попробуешь ещё?' : 'Маяк зажёгся. Маршрут пройден!';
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
  screen.fillStyle = '#14292d';
  screen.fillRect(x, floor - 18, 27, 18);
  screen.fillStyle = '#bd8567';
  screen.fillRect(x + 3, floor - 26, 19, 26);
  screen.fillStyle = '#e2a982';
  screen.fillRect(x + 6, floor - 29, 13, 5);
  screen.fillStyle = '#654c53';
  screen.fillRect(x + 8, floor - 15, 13, 4);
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
