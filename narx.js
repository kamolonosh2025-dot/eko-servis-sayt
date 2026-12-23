// "Narxni bilish": butun ekranli qisqa yangilik. Ekranga bosilsa, darhol narxga o'tadi.
import { $ } from './common.js?v=261223111357';
import { NARX } from './config.js?v=261223111357';
import { t, write } from './til.js?v=261223111357';

const box = $('narx'), canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
const line = box.querySelector('.gap'), sum = box.querySelector('.summa');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const winter = document.documentElement.classList.contains('qish');
const COLORS = ['#d0131f', '#f04438', '#a6dc2a', '#4c9a1a', '#0a4a27', '#ffc53d'];
let W = 0, H = 0, bits = [], timers = [], opened = 0, last = 0, moving = false;

write($('narx-izoh'), winter
  ? "Qishda musor deb sovuqqa chiqmaysiz. Har 2 kunda o'zimiz eshigingizdan olib ketamiz."
  : "Musor deb pastga tushmaysiz. Har 2 kunda o'zimiz eshigingizdan olib ketamiz.");

// Raqamlar birin-ketin uriladi, ekran o'quvchi dastur esa yaxlit o'qiydi.
const [, number, currency] = NARX.match(/^([\d ]+) (.*)$/);
function showPrice() {
  const unit = t(currency), price = number + ' ' + unit;
  for (const el of document.querySelectorAll('[data-narx]')) el.textContent = price;
  let order = 0;
  sum.setAttribute('role', 'text');
  sum.setAttribute('aria-label', price);
  sum.replaceChildren(...[...number.split(' '), unit].map((word, i, all) => {
    const part = document.createElement('span');
    if (i === all.length - 1) part.className = 'birlik';
    for (const letter of i === all.length - 1 ? [word] : word) {
      const piece = document.createElement('i');
      piece.textContent = letter;
      piece.style.setProperty('--n', order++);
      part.append(piece);
    }
    return part;
  }));
}
showPrice();
document.addEventListener('til', showPrice);

function size() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

// Bo'ron: qor yon tomonga uchadi
const storm = () => Array.from({ length: Math.min(190, W / 4) }, () => {
  const near = Math.random();
  return { x: Math.random() * W, y: Math.random() * H, vx: -160 - near * 330, vy: 130 + near * 190, r: 1 + near * 2.6 };
});
// Portlash: barg va qog'ozlar sochiladi
const burst = () => Array.from({ length: Math.min(200, 90 + W / 10) }, (_, i) => {
  const angle = Math.random() * Math.PI * 2, speed = 250 + Math.random() * Math.max(W, H) * 1.1;
  return { x: W / 2, y: H * 0.6, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 260, r: 5 + Math.random() * 8, turn: angle, spin: (Math.random() - 0.5) * 12, color: COLORS[i % COLORS.length], leaf: i % 2 };
});

function frame(now) {
  if (!moving) return;
  requestAnimationFrame(frame);
  if (now - last < 15) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  ctx.clearRect(0, 0, W, H);
  if (box.dataset.bosqich !== 'javob') {
    ctx.strokeStyle = 'rgb(255 255 255 / .8)';
    ctx.lineCap = 'round';
    for (const b of bits) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < -20) b.x += W + 40;
      if (b.y > H + 20) b.y -= H + 40;
      ctx.lineWidth = b.r * 2;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - b.vx * 0.018, b.y - b.vy * 0.018);
      ctx.stroke();
    }
    return;
  }
  bits = bits.filter(b => b.y < H + 30);
  for (const b of bits) {
    b.vx *= 1 - 1.9 * dt;
    b.vy += (620 - b.vy * 2.4) * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.turn += b.spin * dt;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.turn);
    ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(b.turn * 1.7)));
    ctx.fillStyle = b.color;
    ctx.beginPath();
    if (b.leaf) { ctx.moveTo(-b.r, 0); ctx.quadraticCurveTo(0, -b.r, b.r, 0); ctx.quadraticCurveTo(0, b.r, -b.r, 0); }
    else ctx.rect(-b.r * 0.7, -b.r * 0.35, b.r * 1.4, b.r * 0.7);
    ctx.fill();
    ctx.restore();
  }
  if (!bits.length) moving = false;
}
function move(list) {
  bits = list;
  if (moving) return;
  moving = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

function say(text) {
  line.textContent = t(text);
  line.classList.remove('yangi');
  void line.offsetWidth; // animatsiya qaytadan boshlansin
  line.classList.add('yangi');
}
function answer() {
  timers.forEach(clearTimeout);
  if (box.dataset.bosqich === 'javob') return;
  box.dataset.bosqich = 'javob';
  line.textContent = '';
  $('narx-hop').focus({ preventScroll: true });
  if (calm) return;
  box.classList.add('silkin');
  move(burst());
}
function open() {
  box.dataset.bosqich = 'boron';
  box.classList.remove('silkin');
  box.showModal();
  opened = performance.now();
  size();
  if (calm) { answer(); return; }
  move(storm());
  say(winter ? 'Tashqarida qor, sovuq...' : "Yana musor to'lib qoldi...");
  timers = [
    setTimeout(say, 1250, 'Musorni kim olib tushadi?'),
    setTimeout(say, 2550, 'Siz emas. Biz!'),
    setTimeout(() => { box.dataset.bosqich = 'xalta'; }, 3150),
    setTimeout(answer, 4820),
  ];
}

for (const button of document.querySelectorAll('[data-narx-och]')) button.addEventListener('click', open);
box.addEventListener('click', event => {
  if (event.target.closest('.yop, #narx-hop')) box.close();
  else if (performance.now() - opened > 450) answer(); // ikki marta bosib yuborilsa, o'tkazib yubormaydi
});
box.addEventListener('close', () => { timers.forEach(clearTimeout); moving = false; bits = []; });
addEventListener('resize', () => { if (box.open) size(); });
