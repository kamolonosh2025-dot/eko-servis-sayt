// Yomg'ir aralash qalin qor: yuzlab mayda momiq parchalar mayin shabadada sal qiyalab, sekin tushadi.
// Yozuv, maydon va tugmalarning ortidan o'tadi, bosishga xalaqit bermaydi.
// Parchalar oldindan chizib qo'yiladi va to'g'ridan-to'g'ri piksellarga ko'chiriladi: videokartasiz kompyuterda ham qotmaydi.
const canvas = document.getElementById('qor');
const FRAME = 1000 / 30;
const MAX_PIXELS = 1.8e6; // qor tuvalining eng katta o'lchami: katta ekranda ham kompyuter qiynalmaydi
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
  for (const [x, y, r, color, core] of [[24.5, 26, 21, '104 160 202', 0.35], [23.5, 22, 19, '255 255 255', 0.82]]) {
    const fill = g.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, `rgb(${color})`);
    fill.addColorStop(core, `rgb(${color} / .95)`);
    fill.addColorStop(1, `rgb(${color} / 0)`);
    g.fillStyle = fill;
    g.fillRect(0, 0, 48, 48);
  }
  return c;
}

// Oldindan chizilgan nusxalar: rasmni emas, uning piksellarini saqlaymiz.
function stamps(count, side, paint) {
  const c = document.createElement('canvas');
  c.width = side;
  c.height = side * count;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  for (let i = 0; i < count; i++) { g.setTransform(1, 0, 0, 1, side / 2, side * i + side / 2); paint(g, i); }
  const all = new Uint32Array(g.getImageData(0, 0, side, side * count).data.buffer);
  return Array.from({ length: count }, (_, i) => ({ side, data: all.subarray(i * side * side, (i + 1) * side * side) }));
}
const TURNS = 16, SHAPES = 6, SHIFTS = 4; // burilish holatlari, parcha turlari, pikselning ulushlari

if (document.documentElement.classList.contains('qish')) {
  // Telefonda "harakatni kamaytirish" yoqilgan bo'lsa ham qor yog'adi: sekin, tik, yomg'irsiz va tebranmasdan.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  const small = dot(), clumps = [];
  let W = 0, H = 0, w = 0, h = 0, total = 0, ratio = 0, quality = 1, flakes = [], sprites = [], image, pixels, last = 0, frames = 0, spent = 0, clock = rand(0, 100);

  // Mayda zarra 4 o'lchamda va pikselning chorak qadamlarida, yirigi 3 o'lchamda va 16 burilishda tayyorlanadi.
  function prepare(layers = LAYERS) {
    return layers.map(({ size: [from, to] }) => {
      const tiny = to < 9, steps = tiny ? 4 : 3;
      return Array.from({ length: steps }, (_, k) => {
        const d = (from + (to - from) * (k / (steps - 1)) ** 1.5) * ratio, side = Math.ceil(d * 1.15) + 2;
        if (tiny) return [stamps(SHIFTS, side, (g, i) => g.drawImage(small, -d / 2, -d / 2 + i / SHIFTS - 0.5, d, d))];
        return clumps.map(shape => stamps(TURNS, side, (g, i) => {
          const angle = i / TURNS * 2 * Math.PI;
          g.rotate(angle);
          g.scale(1, 0.82 + 0.18 * Math.cos(angle * 2)); // parcha sekin ag'dariladi
          g.drawImage(shape, -d / 2, -d / 2, d, d);
        }));
      });
    });
  }

  // Qorga aralash mayda yomg'ir: yarim shaffof, sal qiya chiziqlar.
  const rain = Array.from({ length: Math.min(110, Math.max(45, Math.round(innerWidth / 12))) }, () => ({ x: Math.random(), y: Math.random(), near: Math.random() }));
  function drawRain(wind, dt, read) {
    const vx = 38 + wind * 2.4;
    for (const drop of rain) {
      const vy = 430 + 330 * drop.near, color = drop.near < 0.6 ? 0x4ca88654 : 0x6ba27e4a; // ABGR
      drop.x += vx * dt / W;
      drop.y += vy * dt / H;
      if (drop.y > 1.03) { drop.y = -0.03; drop.x = Math.random() * 1.1 - 0.1; }
      if (read > 0.2 + drop.near * 0.6) continue;
      const long = Math.round(vy * (0.018 + 0.012 * drop.near) * ratio), wide = ratio > 1.4 ? 2 : 1;
      for (let i = 0, x = drop.x * w, y = Math.round(drop.y * h); i < long; i++, y--, x -= vx / vy) {
        if (y < 0 || y >= h || x < 0 || x >= w - 2) continue;
        for (let k = 0; k < wide; k++) pixels[y * w + (x | 0) + k] = color;
      }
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
    const layer = LAYERS[z], step = Math.floor(Math.random() ** 1.3 * sprites[z].length), shapes = sprites[z][step].length;
    return {
      z, layer, rest: Math.random() < 0.6 ? rand(0.2, 0.9) : Infinity, x: rand(-20, W + 20), y, step, shape: Math.floor(Math.random() * shapes),
      speed: rand(...layer.speed), phase: rand(0, 6.3), pace: rand(0.5, 1.1), vx: 0, vy: 0, angle: rand(0, TURNS), turn: rand(-1.4, 1.4),
    };
  }
  function resize(force) {
    // Telefonda manzil qatori yashiringanda qor qaytadan boshlanmaydi.
    if (force !== true && force !== 'new' && innerWidth === W && canvas.offsetHeight <= H) return;
    const before = ratio;
    W = innerWidth;
    H = canvas.offsetHeight;
    ratio = Math.min(devicePixelRatio || 1, 3, Math.sqrt(MAX_PIXELS / (W * H))) * quality;
    w = canvas.width = Math.round(W * ratio);
    h = canvas.height = Math.round(H * ratio);
    image = ctx.createImageData(w, h);
    pixels = new Uint32Array(image.data.buffer);
    if (before && Math.abs(before - ratio) > 0.01) sprites = prepare();
    if (force === true) return; // faqat aniqlik o'zgardi, parchalar joyida qoladi
    total = Math.min(1700, Math.max(700, Math.round(W * H / 640)));
    flakes = LAYERS.flatMap((layer, z) => Array.from({ length: Math.round(total * layer.share) }, () => flake(z, rand(0, H))));
  }
  function stamp({ side, data }, left, top) {
    if (left <= -side || left >= w || top <= -side || top >= h) return;
    const x0 = Math.max(0, -left), x1 = Math.min(side, w - left), y1 = Math.min(side, h - top);
    for (let y = Math.max(0, -top); y < y1; y++) {
      for (let x = x0, from = y * side + x0, to = (top + y) * w + left + x0; x < x1; x++, from++, to++) {
        const color = data[from];
        if (color >>> 24 > pixels[to] >>> 24) pixels[to] = color;
      }
    }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.getElementById('intro')) return; // kirish paytida kompyuter faqat logotipni yig'adi
    if (now - last < FRAME - 2) return;
    const gap = last ? now - last : 0;
    last = now;
    const dt = Math.min(0.1, gap / 1000) * (calm ? 0.45 : 1);
    // Qurilma ulgurmayotgan bo'lsa, avval aniqlik, keyin parchalar soni sal kamaytiriladi.
    if (gap < 1000) { spent += gap; frames++; }
    if (frames === 45) {
      if (spent / frames > 45) {
        if (quality > 0.6) { quality -= 0.2; resize(true); }
        else if (flakes.length > total * 0.6) flakes = flakes.filter((f, i) => i % 6); // qor hech qachon siyrak bo'lib qolmaydi
      }
      frames = spent = 0;
    }
    clock += dt;
    // Shabada to'xtamaydi, kuchi sezilar-sezilmas o'zgarib turadi.
    const wind = calm ? 0 : 15 + 6 * Math.sin(clock * 0.19) + 4 * Math.sin(clock * 0.47 + 2) + 2 * Math.sin(clock * 1.1);
    pixels.fill(0);
    // Qor va yomg'irning asosiy joyi tepada. Pastda, matn o'qiladigan joyda, qor siyrak va yomg'irsiz: ko'z charchamaydi.
    const read = scrollY / H;
    if (!calm) drawRain(wind, dt, read);
    hand.vx *= 0.8;
    hand.vy *= 0.8;
    for (const f of flakes) {
      const { layer } = f, near = layer.sway / 13;
      f.phase += dt * f.pace;
      // Yassi parcha havoda "suzadi": yon tomonga ketganda sekinlashadi.
      const drift = calm ? 0 : Math.cos(f.phase) * layer.sway * f.pace;
      const dx = f.x - hand.x, dy = f.y - hand.y;
      if (dx < 110 && dx > -110 && dy < 110 && dy > -110) {
        const close = 1 - Math.hypot(dx, dy) / 110;
        if (close > 0) {
          f.vx += (hand.vx * 5 + dx * 0.7) * close * dt * 9;
          f.vy += (hand.vy * 5 + dy * 0.4) * close * dt * 9;
        }
      }
      f.vx *= 1 - 1.8 * dt;
      f.vy *= 1 - 1.8 * dt;
      f.x += (wind * near + drift + f.vx) * dt;
      f.y += (f.speed * (1 - 0.22 * Math.cos(f.phase * 2)) + f.vy) * dt;
      f.angle += (f.turn + drift * 0.03) * dt;
      if (f.y > H + 20) Object.assign(f, flake(f.z, -20));
      if (f.x > W + 30) f.x = -25; else if (f.x < -30) f.x = W + 25;
      if (read > f.rest) continue;
      const kinds = sprites[f.z][f.step][f.shape], tiny = kinds.length === SHIFTS, y = f.y * ratio, top = Math.floor(y);
      const sprite = kinds[tiny ? Math.floor((y - top) * SHIFTS) : ((Math.round(f.angle) % TURNS) + TURNS) % TURNS];
      stamp(sprite, Math.round(f.x * ratio - sprite.side / 2), top - (sprite.side >> 1));
    }
    ctx.putImageData(image, 0, 0);
  }
  // Tayyorgarlik mayda bo'laklarga bo'linadi, sahifa shu paytda ham qotmaydi.
  const rest = () => new Promise(resolve => setTimeout(resolve, 16));
  for (let i = 0; i < SHAPES; i++) { clumps.push(clump()); await rest(); }
  resize(true);
  for (const layer of LAYERS) { sprites.push(...prepare([layer])); await rest(); }
  resize('new');
  addEventListener('resize', resize);
  requestAnimationFrame(frame);
}
