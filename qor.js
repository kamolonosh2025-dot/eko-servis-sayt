// Yomg'ir aralash qalin qor: yuzlab mayda momiq parchalar mayin shabadada sal qiyalab, sekin tushadi.
// Yozuv, maydon va tugmalarning ortidan o'tadi, bosishga xalaqit bermaydi.
const canvas = document.getElementById('qor');
const FRAME = 1000 / 30;
const rand = (a, b) => a + Math.random() * (b - a);

// Uzoqdagi qor mayda va sekin; yaqindagisi yirikroq va tezroq. Hammasi mayda, lekin juda ko'p.
const LAYERS = [
  { share: 0.4, size: [4.5, 6.5], speed: [26, 38], alpha: 0.95, sway: 5 },
  { share: 0.34, size: [6.5, 8.9], speed: [40, 56], alpha: 1, sway: 9 },
  { share: 0.19, size: [9, 13], speed: [58, 76], alpha: 1, sway: 14 },
  { share: 0.07, size: [14, 20], speed: [80, 100], alpha: 1, sway: 20 },
];

function sheet(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return [c, c.getContext('2d')];
}

// Parcha: momiq bo'lakchalar tasodifiy yopishadi, chetidan mayda kristallar chiqib turadi. Ikkitasi bir xil emas.
function clump() {
  const [c, g] = sheet(160);
  const puffs = [[80, 80, 26]], long = rand(0.62, 1), lean = rand(0, 3.1);
  while (puffs.length < 15) {
    const [x, y] = puffs[Math.floor(Math.random() * puffs.length)];
    const a = rand(0, 6.3), far = rand(11, 22);
    const dx = x + Math.cos(a) * far - 80, dy = y + Math.sin(a) * far - 80;
    const along = dx * Math.cos(lean) + dy * Math.sin(lean), across = dy * Math.cos(lean) - dx * Math.sin(lean);
    if (Math.hypot(along, across / long) < 46) puffs.push([80 + dx, 80 + dy, rand(10, 21)]);
  }
  const soft = (x, y, r, color, alpha, core) => {
    const fill = g.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, `rgb(${color} / ${alpha})`);
    fill.addColorStop(core, `rgb(${color} / ${alpha * 0.8})`);
    fill.addColorStop(1, `rgb(${color} / 0)`);
    g.fillStyle = fill;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  // Pastki soya tomoni havorang, usti oppoq: oq fonda ham hajmi bilinadi.
  for (const [x, y, r] of puffs) soft(x + 3, y + 7, r * 1.35, '70 134 184', 0.45, 0.4);
  g.lineCap = 'round';
  for (const [color, width, move] of [['100 154 194 / .6', 2.6, 1.6], ['255 255 255 / .95', 1.8, 0]]) {
    g.strokeStyle = `rgb(${color})`;
    g.lineWidth = width;
    g.beginPath();
    for (const [x, y, r] of puffs) for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + x, tip = r * 0.98;
      g.moveTo(x + move, y + move);
      g.lineTo(x + move + Math.cos(a) * tip, y + move + Math.sin(a) * tip);
    }
    g.stroke();
  }
  for (const [x, y, r] of puffs) soft(x, y, r, '255 255 255', 0.95, 0.5);
  return c;
}

// Mayda parcha: oppoq yumshoq zarra, pasti ko'kish. Oq fonda ham, ko'k osmonda ham ko'rinadi.
function dot() {
  const [c, g] = sheet(48);
  for (const [x, y, r, color, core] of [[24.5, 26, 21, '104 160 202', 0.35], [23.5, 22, 19, '255 255 255', 0.68]]) {
    const fill = g.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, `rgb(${color})`);
    fill.addColorStop(core, `rgb(${color} / .95)`);
    fill.addColorStop(1, `rgb(${color} / 0)`);
    g.fillStyle = fill;
    g.fillRect(0, 0, 48, 48);
  }
  return c;
}

function resized(image, size) {
  const [c, g] = sheet(size);
  g.imageSmoothingQuality = 'high';
  g.drawImage(image, 0, 0, size, size);
  return c;
}

if (document.documentElement.classList.contains('qish')) {
  // Telefonda "harakatni kamaytirish" yoqilgan bo'lsa ham qor yog'adi: sekin, tik, yomg'irsiz va tebranmasdan.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  const clumps = Array.from({ length: 12 }, clump);
  const small = dot();
  const sprites = LAYERS.map(({ size }) => size[1] < 9 ? [resized(small, Math.ceil(size[1] * 2))] : clumps.map(c => resized(c, size[1] * 2 + 8)));
  let W = 0, H = 0, total = 0, ratio = Math.min(devicePixelRatio || 1, 2), flakes = [], last = 0, frames = 0, spent = 0, clock = rand(0, 100);

  // Qorga aralash mayda yomg'ir: yarim shaffof, sal qiya chiziqlar.
  const rain = Array.from({ length: Math.min(110, Math.max(45, Math.round(innerWidth / 12))) }, () => ({ x: Math.random(), y: Math.random(), near: Math.random() }));
  function drawRain(wind, dt) {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineCap = 'round';
    for (const [from, to, width, color] of [[0, 0.6, 1, 'rgb(84 134 168 / .3)'], [0.6, 1, 1.5, 'rgb(74 126 162 / .42)']]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (const drop of rain) {
        if (drop.near < from || drop.near >= to) continue;
        const vy = 430 + 330 * drop.near, vx = 38 + wind * 2.4;
        drop.x += vx * dt / W;
        drop.y += vy * dt / H;
        if (drop.y > 1.03) { drop.y = -0.03; drop.x = Math.random() * 1.1 - 0.1; }
        const x = drop.x * W, y = drop.y * H, long = 0.018 + 0.012 * drop.near;
        ctx.moveTo(x, y);
        ctx.lineTo(x - vx * long, y - vy * long);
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
      layer, x: rand(-40, W + 40), y, sprite: sprites[z][Math.floor(Math.random() * sprites[z].length)],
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
    total = Math.min(1700, Math.max(700, Math.round(W * H / 640)));
    flakes = LAYERS.flatMap((layer, z) => Array.from({ length: Math.round(total * layer.share) }, () => flake(z, rand(0, H))));
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.getElementById('intro')) return; // kirish paytida kompyuter faqat logotipni yig'adi
    if (now - last < FRAME - 2) return;
    const gap = last ? now - last : 0;
    last = now;
    const dt = Math.min(0.1, gap / 1000) * (calm ? 0.45 : 1);
    // Qurilma ulgurmayotgan bo'lsa, avval aniqlik, keyin parchalar soni kamaytiriladi.
    if (gap < 1000) { spent += gap; frames++; }
    if (frames === 60) {
      if (spent / frames > 48) {
        if (ratio > 1) { ratio = Math.max(1, ratio - 0.5); resize(true); }
        else if (flakes.length > total * 0.6) flakes = flakes.filter((f, i) => i % 6); // qor hech qachon siyrak bo'lib qolmaydi
      }
      frames = spent = 0;
    }
    clock += dt;
    // Shabada to'xtamaydi, kuchi sezilar-sezilmas o'zgarib turadi.
    const wind = calm ? 0 : 15 + 6 * Math.sin(clock * 0.19) + 4 * Math.sin(clock * 0.47 + 2) + 2 * Math.sin(clock * 1.1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!calm) drawRain(wind, dt);
    hand.vx *= 0.8;
    hand.vy *= 0.8;
    for (const f of flakes) {
      const { layer } = f, near = layer.sway / 13;
      f.phase += dt * f.pace;
      // Yassi parcha havoda "suzadi": yon tomonga ketganda sekinlashadi.
      const drift = calm ? 0 : Math.cos(f.phase) * layer.sway * f.pace;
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
      ctx.globalAlpha = layer.alpha;
      if (f.size < 9) { // mayda zarra dumaloq, uni aylantirish shart emas
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.drawImage(f.sprite, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        continue;
      }
      const c = Math.cos(f.angle) * f.size * ratio, s = Math.sin(f.angle) * f.size * ratio;
      const flat = 0.78 + 0.22 * Math.sin(f.phase * f.tumble + f.size); // sekin ag'dariladi
      ctx.setTransform(c, s, -s * flat, c * flat, f.x * ratio, f.y * ratio);
      ctx.drawImage(f.sprite, -0.5, -0.5, 1, 1);
    }
    ctx.globalAlpha = 1;
  }
  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
}
