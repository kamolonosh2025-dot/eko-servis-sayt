// Qish bo'roni: bir-biriga yopishgan mayda kristallardan iborat momiq parchalar tinimsiz shamolda yonlab uchadi.
// Yozuv, maydon va tugmalarning ortidan o'tadi, bosishga xalaqit bermaydi.
const canvas = document.getElementById('qor');
const FRAME = 1000 / 30;
const rand = (a, b) => a + Math.random() * (b - a);

// Uzoqdagi qor mayda, xira va sekin; yaqindagisi yirik, tez va sal fokusdan tashqarida.
const LAYERS = [
  { share: 0.55, size: [8, 15], speed: [17, 25], alpha: 0.75, sway: 5, detail: 32 },
  { share: 0.33, size: [23, 40], speed: [30, 42], alpha: 0.95, sway: 13, detail: 80 },
  { share: 0.12, size: [54, 84], speed: [50, 66], alpha: 0.88, sway: 24, detail: 84 },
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
  for (const [x, y] of points) glow(x + 2, y + 5, 27, '70 105 135', 0.1); // soya tomoni
  for (const [x, y] of points) glow(x, y, 17, '255 255 255', 0.5);
  g.strokeStyle = 'rgb(255 255 255 / .85)';
  g.lineWidth = 2;
  g.lineCap = 'round';
  for (const [x, y] of points) crystal(g, x, y, rand(13, 25));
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
  let W = 0, H = 0, ratio = Math.min(devicePixelRatio || 1, 1.5), flakes = [], last = 0, frames = 0, spent = 0, clock = rand(0, 100);

  // Shamol olib uchayotgan mayda qor
  const powder = Array.from({ length: Math.min(230, Math.max(85, Math.round(innerWidth / 6))) }, () => ({ x: Math.random(), y: Math.random(), near: Math.random(), phase: rand(0, 6.3) }));
  function drawPowder(storm, dt) {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#fff';
    for (const [from, to] of [[0, 0.5], [0.5, 1]]) {
      ctx.globalAlpha = storm * (0.65 + from * 0.6);
      ctx.lineWidth = 1.8 + from * 2.4;
      ctx.beginPath();
      for (const p of powder) {
        if (p.near < from || p.near >= to) continue;
        p.phase += dt * 2.2;
        const vx = (260 + 420 * p.near) * storm, vy = 60 + 70 * p.near + 55 * Math.sin(p.phase);
        p.x += vx * dt / W;
        p.y += vy * dt / H;
        if (p.x > 1.05) { p.x = -0.05; p.y = Math.random(); }
        if (p.y > 1.02) p.y = -0.02;
        const x = p.x * W, y = p.y * H;
        ctx.moveTo(x, y);
        ctx.lineTo(x - vx * 0.045, y - vy * 0.045);
      }
      ctx.stroke();
    }
  }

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
        if (ratio > 1) { ratio = 1; resize(true); }
        else if (flakes.length > 45) flakes = flakes.filter((f, i) => i % 3);
      }
      frames = spent = 0;
    }
    clock += dt;
    // Shamol hech to'xtamaydi, kuchi esa tabiiy ravishda goh oshib, goh pasayadi (0,45 dan 1 gacha).
    const storm = 0.72 + 0.14 * Math.sin(clock * 0.53) + 0.09 * Math.sin(clock * 1.27 + 2) + 0.05 * Math.sin(clock * 2.9);
    const wind = 215 * storm;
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
      f.y += (f.speed * (1 + 0.8 * storm) * (1 - 0.22 * Math.cos(f.phase * 2)) + f.vy) * dt;
      f.angle += (f.turn + drift * 0.012) * dt;
      if (f.y > H + f.size) Object.assign(f, flake(LAYERS.indexOf(layer), -f.size));
      if (f.x > W + 80) f.x = -70; else if (f.x < -80) f.x = W + 70;
      const c = Math.cos(f.angle) * f.size * ratio, s = Math.sin(f.angle) * f.size * ratio;
      const flat = 0.78 + 0.22 * Math.sin(f.phase * f.tumble + f.size); // sekin ag'dariladi
      ctx.globalAlpha = layer.alpha;
      ctx.setTransform(c, s, -s * flat, c * flat, f.x * ratio, f.y * ratio);
      ctx.drawImage(f.sprite, -0.5, -0.5, 1, 1);
    }
    drawPowder(storm, dt);
    ctx.globalAlpha = 1;
  }
  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
}
