// Laylak qor: bir-biriga yopishgan mayda kristallardan iborat momiq parchalar mayin shabadada sal qiyalab, sekin tushadi.
// Yozuv, maydon va tugmalarning ortidan o'tadi, bosishga xalaqit bermaydi.
const canvas = document.getElementById('qor');
const FRAME = 1000 / 30;
const rand = (a, b) => a + Math.random() * (b - a);

// Uzoqdagi qor mayda, xira va sekin; yaqindagisi yirik, tez va sal fokusdan tashqarida.
const LAYERS = [
  { share: 0.55, size: [8, 15], speed: [17, 25], alpha: 0.75, sway: 5, detail: 40 },
  { share: 0.33, size: [23, 40], speed: [30, 42], alpha: 0.95, sway: 13, detail: 80 },
  { share: 0.12, size: [54, 84], speed: [50, 66], alpha: 0.88, sway: 24, detail: 160 },
];

function sheet(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return [c, c.getContext('2d')];
}

// Bitta mayda kristall: olti shoxli, shoxlarida tarmoqchalari bor.
function crystal(g, x, y, r) {
  g.save();
  g.translate(x, y);
  g.rotate(rand(0, 6.3));
  g.scale(1, rand(0.45, 1)); // har biri turli burchakdan ko'rinadi
  g.beginPath();
  for (let arm = 0; arm < 6; arm++) {
    g.rotate(Math.PI / 3);
    g.moveTo(0, 0);
    g.lineTo(r, 0);
    for (const at of [0.4, 0.68]) for (const side of [-1, 1]) {
      g.moveTo(r * at, 0);
      g.lineTo(r * (at + 0.24), side * r * 0.27);
    }
  }
  g.stroke();
  g.restore();
}

// Parcha: kristallar tasodifiy shoxlanib yopishadi, shakli hech qachon dumaloq chiqmaydi.
function clump() {
  const [c, g] = sheet(160);
  const points = [[80, 80]];
  while (points.length < 17) {
    const [x, y] = points[Math.floor(Math.random() ** 0.8 * points.length)];
    const a = rand(0, 6.3), far = rand(12, 21);
    const next = [x + Math.cos(a) * far, y + Math.sin(a) * far];
    if (Math.hypot(next[0] - 80, next[1] - 80) < 50) points.push(next);
  }
  const glow = (x, y, r, color, alpha) => {
    const soft = g.createRadialGradient(x, y, 0, x, y, r);
    soft.addColorStop(0, `rgb(${color} / ${alpha})`);
    soft.addColorStop(1, `rgb(${color} / 0)`);
    g.fillStyle = soft;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  for (const [x, y] of points) glow(x + 3, y + 5, 24, '84 142 186', 0.15); // soya tomoni: oq fonda ham ko'rinadi
  for (const [x, y] of points) glow(x, y, 17, '255 255 255', 0.5);
  // Avval ko'kish chizig'i, ustidan oq kristall: oq fonda ham shakli bilinadi.
  const shape = points.map(([x, y]) => [x, y, rand(13, 25)]);
  g.strokeStyle = 'rgb(124 172 204 / .38)';
  g.lineWidth = 2;
  g.lineCap = 'round';
  for (const [x, y, r] of shape) crystal(g, x + 1.5, y + 2, r);
  g.strokeStyle = 'rgb(255 255 255 / .9)';
  for (const [x, y, r] of shape) crystal(g, x, y, r);
  return c;
}

function resized(image, size) {
  const [c, g] = sheet(size);
  g.imageSmoothingQuality = 'high';
  g.drawImage(image, 0, 0, size, size);
  return c;
}

if (document.documentElement.classList.contains('qish') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const ctx = canvas.getContext('2d');
  const clumps = Array.from({ length: 9 }, clump);
  const sprites = LAYERS.map(layer => clumps.map(c => resized(c, layer.detail)));
  let W = 0, H = 0, ratio = Math.min(devicePixelRatio || 1, 2), flakes = [], last = 0, frames = 0, spent = 0, clock = rand(0, 100);

  // Barmoq yoki sichqoncha yaqinidan o'tsa, qor shamoldek chetga uchadi.
  const hand = { x: -999, y: -999, vx: 0, vy: 0 };
  addEventListener('pointermove', event => {
    if (hand.x > -999) {
      hand.vx = Math.max(-60, Math.min(60, hand.vx * 0.6 + (event.clientX - hand.x)));
      hand.vy = Math.max(-60, Math.min(60, hand.vy * 0.6 + (event.clientY - hand.y)));
    }
    hand.x = event.clientX;
    hand.y = event.clientY;
  }, { passive: true });

  function flake(z, y) {
    const layer = LAYERS[z], near = Math.random();
    return {
      layer, x: rand(-40, W + 40), y, sprite: sprites[z][Math.floor(Math.random() * 9)],
      size: layer.size[0] + (layer.size[1] - layer.size[0]) * near ** 1.5,
      speed: rand(...layer.speed), phase: rand(0, 6.3), pace: rand(0.5, 1.1),
      vx: 0, vy: 0, angle: rand(0, 6.3), turn: rand(-0.5, 0.5), tumble: rand(0.4, 1.1),
    };
  }
  function resize(force) {
    // Telefonda manzil qatori yashiringanda qor qaytadan boshlanmaydi.
    if (force !== true && innerWidth === W && canvas.offsetHeight <= H) return;
    W = innerWidth;
    H = canvas.offsetHeight;
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
    const total = Math.min(170, Math.max(60, Math.round(W * H / 4600)));
    flakes = LAYERS.flatMap((layer, z) => Array.from({ length: Math.round(total * layer.share) }, () => flake(z, rand(0, H))));
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.getElementById('intro')) return; // kirish paytida kompyuter faqat logotipni yig'adi
    if (now - last < FRAME - 2) return;
    const gap = last ? now - last : 0;
    last = now;
    const dt = Math.min(0.1, gap / 1000);
    // Qurilma ulgurmayotgan bo'lsa, avval aniqlik, keyin parchalar soni kamaytiriladi.
    if (gap < 1000) { spent += gap; frames++; }
    if (frames === 60) {
      if (spent / frames > 48) {
        if (ratio > 1) { ratio = Math.max(1, ratio - 0.5); resize(true); }
        else if (flakes.length > 45) flakes = flakes.filter((f, i) => i % 3);
      }
      frames = spent = 0;
    }
    clock += dt;
    // Shabada to'xtamaydi, kuchi sezilar-sezilmas o'zgarib turadi.
    const wind = 15 + 6 * Math.sin(clock * 0.19) + 4 * Math.sin(clock * 0.47 + 2) + 2 * Math.sin(clock * 1.1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hand.vx *= 0.8;
    hand.vy *= 0.8;
    for (const f of flakes) {
      const { layer } = f, near = layer.sway / 13;
      f.phase += dt * f.pace;
      // Yassi parcha havoda "suzadi": yon tomonga ketganda sekinlashadi.
      const drift = Math.cos(f.phase) * layer.sway * f.pace;
      const dx = f.x - hand.x, dy = f.y - hand.y, close = 1 - Math.hypot(dx, dy) / 110;
      if (close > 0) {
        f.vx += (hand.vx * 5 + dx * 0.7) * close * dt * 9;
        f.vy += (hand.vy * 5 + dy * 0.4) * close * dt * 9;
      }
      f.vx *= 1 - 1.8 * dt;
      f.vy *= 1 - 1.8 * dt;
      f.x += (wind * near + drift + f.vx) * dt;
      f.y += (f.speed * (1 - 0.22 * Math.cos(f.phase * 2)) + f.vy) * dt;
      f.angle += (f.turn + drift * 0.012) * dt;
      if (f.y > H + f.size) Object.assign(f, flake(LAYERS.indexOf(layer), -f.size));
      if (f.x > W + 80) f.x = -70; else if (f.x < -80) f.x = W + 70;
      const c = Math.cos(f.angle) * f.size * ratio, s = Math.sin(f.angle) * f.size * ratio;
      const flat = 0.78 + 0.22 * Math.sin(f.phase * f.tumble + f.size); // sekin ag'dariladi
      ctx.globalAlpha = layer.alpha;
      ctx.setTransform(c, s, -s * flat, c * flat, f.x * ratio, f.y * ratio);
      ctx.drawImage(f.sprite, -0.5, -0.5, 1, 1);
    }
    ctx.globalAlpha = 1;
  }
  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
}
