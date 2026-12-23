// Kirish: logotip mingga yaqin bo'lakdan yig'iladi, keyin bosh sahifadagi o'rniga boradi.
const box = document.getElementById('intro');
const target = document.getElementById('logo');
const GRID = 36; // 36 x 36, bo'sh burchaklarsiz 1000 ga yaqin bo'lak
const BUILD = 900, HOLD = 150, MOVE = 350;
const ease = t => 1 - (1 - t) ** 3;
const clamp = t => Math.min(1, Math.max(0, t));

function finish() { box.remove(); target.style.visibility = ''; }

// Mas'ul sahifasidan qaytganda takrorlanmaydi.
const inside = document.referrer.startsWith(new URL('.', location.href).href);
if (inside || matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
else play().catch(finish);

async function play() {
  const image = new Image();
  image.src = target.currentSrc || target.src;
  let stopped = false;
  const stop = () => { stopped = true; finish(); };
  box.addEventListener('click', stop);
  // Internet sekin bo'lsa odam logotipni kutib qolmaydi.
  const slow = setTimeout(stop, 1500);
  await image.decode();
  clearTimeout(slow);
  if (stopped) return;
  setTimeout(stop, BUILD + HOLD + MOVE + 1500);

  const back = box.querySelector('i');
  const canvas = box.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const ratio = Math.min(devicePixelRatio || 1, innerWidth > 900 ? 1.25 : 2);
  const W = innerWidth, H = innerHeight;
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  ctx.scale(ratio, ratio);

  const size = Math.min(W * 0.86, H * 0.7, 520);
  const left = (W - size) / 2, top = (H - size) / 2;
  const cell = size / GRID, source = image.naturalWidth / GRID;

  const probe = document.createElement('canvas');
  probe.width = probe.height = GRID;
  const small = probe.getContext('2d');
  small.drawImage(image, 0, 0, GRID, GRID);
  const alpha = small.getImageData(0, 0, GRID, GRID).data;

  const pieces = [];
  for (let row = 0; row < GRID; row++) for (let col = 0; col < GRID; col++) {
    if (!alpha[(row * GRID + col) * 4 + 3]) continue;
    const angle = Math.random() * Math.PI * 2;
    const far = Math.max(W, H) * (0.35 + Math.random() * 0.45);
    const x = left + (col + 0.5) * cell, y = top + (row + 0.5) * cell;
    pieces.push({
      col, row, x, y,
      fromX: W / 2 + Math.cos(angle) * far, fromY: H / 2 + Math.sin(angle) * far,
      turn: (Math.random() - 0.5) * 8,
      delay: Math.random() * 0.4,
    });
  }
  box.dataset.bolaklar = pieces.length;
  target.style.visibility = 'hidden';

  let start;
  requestAnimationFrame(function frame(now) {
    if (stopped) return;
    start ??= now;
    const time = now - start;
    ctx.clearRect(0, 0, W, H);
    if (time < BUILD) {
      for (const p of pieces) {
        const t = ease(clamp((time / BUILD - p.delay) / 0.6));
        ctx.save();
        ctx.globalAlpha = 0.25 + 0.75 * t;
        ctx.translate(p.fromX + (p.x - p.fromX) * t, p.fromY + (p.y - p.fromY) * t);
        ctx.rotate(p.turn * (1 - t));
        ctx.drawImage(image, p.col * source, p.row * source, source, source, -cell / 2, -cell / 2, cell + 0.5, cell + 0.5);
        ctx.restore();
      }
    } else {
      const t = ease(clamp((time - BUILD - HOLD) / MOVE));
      const place = target.getBoundingClientRect();
      const visible = place.width > 0;
      const to = visible ? place : { left, top, width: size };
      const width = size + (to.width - size) * t;
      if (!visible) ctx.globalAlpha = 1 - t;
      ctx.drawImage(image, left + (to.left - left) * t, top + (to.top - top) * t, width, width);
      ctx.globalAlpha = 1;
      back.style.opacity = 1 - t;
      if (t === 1) { stop(); return; }
    }
    requestAnimationFrame(frame);
  });
}
