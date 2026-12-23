// Kirish: logotip 10 000 bo'lakdan yig'iladi, tez aylanadi va bosh sahifadagi o'rniga boradi.
// Bo'laklar to'g'ridan-to'g'ri piksellarga yoziladi: videokarta yoki WebGL kerak emas, eski kompyuterda ham ishlaydi.
const box = document.getElementById('intro');
const target = document.getElementById('logo');
const GRID = 114; // 114 x 114 dan bo'sh burchaklar chiqarilsa, 10 000 ga yaqin bo'lak qoladi
const BUILD = 1100, SPIN = 1250;
const MAX_PIXELS = 900000;

function finish() { box.remove(); target.style.visibility = ''; }

// Mas'ul sahifasidan qaytganda takrorlanmaydi.
const inside = document.referrer.startsWith(new URL('.', location.href).href);
if (inside || matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
else play().catch(finish);

const nextFrame = () => new Promise(requestAnimationFrame);

async function play() {
  const image = new Image();
  image.src = target.currentSrc || target.src;
  let stopped = false;
  const stop = () => { stopped = true; finish(); };
  box.addEventListener('click', stop);
  // Internet sekin bo'lsa odam logotipni kutib qolmaydi.
  const slow = setTimeout(stop, 3000);
  await image.decode();
  clearTimeout(slow);
  if (stopped) return;
  setTimeout(stop, 7000);

  const W = innerWidth, H = innerHeight;
  const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (W * H)));
  const canvas = box.querySelector('canvas');
  const w = canvas.width = Math.round(W * ratio), h = canvas.height = Math.round(H * ratio);
  const ctx = canvas.getContext('2d');
  const screen = ctx.createImageData(w, h);
  const pixels = new Uint32Array(screen.data.buffer);

  // Har bir bo'lak k x k piksel.
  const k = Math.max(2, Math.round(Math.min(W * 0.86, H * 0.7, 520) * ratio / GRID));
  const S = GRID * k;
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = S;
  const sheetCtx = sheet.getContext('2d', { willReadFrequently: true });
  sheetCtx.imageSmoothingQuality = 'high';
  sheetCtx.drawImage(image, 0, 0, S, S);
  const source = new Uint32Array(sheetCtx.getImageData(0, 0, S, S).data.buffer);

  const FIELDS = 6; // logotipdagi o'rni, boshlang'ich joyi, kechikishi, rasmdagi boshi
  const list = [];
  for (let row = 0; row < GRID; row++) for (let col = 0; col < GRID; col++) {
    const first = row * k * S + col * k;
    let filled = false;
    for (let y = 0; y < k && !filled; y++) for (let x = 0; x < k; x++) if (source[first + y * S + x] >>> 24) { filled = true; break; }
    if (!filled) continue;
    const angle = Math.random() * 2 * Math.PI, far = Math.sqrt(Math.random()) * Math.hypot(w, h) * 0.52;
    // Birinchi kadrdayoq hamma bo'lak ekran bo'ylab sochilib ko'rinib turadi.
    list.push(col * k - S / 2, row * k - S / 2, Math.cos(angle) * far, Math.sin(angle) * far, Math.random() * 0.35, first);
  }
  const pieces = new Float32Array(list);
  box.dataset.bolaklar = pieces.length / FIELDS;

  function draw(time) {
    pixels.fill(0);
    const turn = (1 - time) ** 2 * 2.4, c = Math.cos(turn), s = Math.sin(turn);
    for (let i = 0; i < pieces.length; i += FIELDS) {
      let t = (time - pieces[i + 4]) / 0.65;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const e = t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
      const x = pieces[i + 2] + (pieces[i] - pieces[i + 2]) * e, y = pieces[i + 3] + (pieces[i + 1] - pieces[i + 3]) * e;
      const left = Math.round(w / 2 + x * c - y * s), top = Math.round(h / 2 + x * s + y * c);
      if (left < 0 || top < 0 || left + k > w || top + k > h) continue;
      for (let r = 0, from = pieces[i + 5], to = top * w + left; r < k; r++, from += S, to += w) {
        for (let q = 0; q < k; q++) { const color = source[from + q]; if (color >>> 24) pixels[to + q] = color; }
      }
    }
    ctx.putImageData(screen, 0, 0);
  }

  target.style.visibility = 'hidden';
  draw(0);
  // Soat birinchi kadr ekranga chiqqandan keyin yuradi.
  await nextFrame();
  let last = await nextFrame(), time = 0, frames = 0;
  while (time < BUILD) {
    const now = await nextFrame();
    if (stopped) return;
    // Kompyuter band bo'lib qolsa, bo'laklar sakramaydi.
    time += Math.min(50, now - last);
    last = now;
    draw(Math.min(1, time / BUILD));
    box.dataset.kadrlar = ++frames;
  }

  // Yig'ilgan logotip: ikki marta tez aylanadi, keyin o'rniga boradi.
  const size = S / ratio;
  image.alt = '';
  image.style.cssText = `position:absolute;left:${W / 2 - size / 2}px;top:${H / 2 - size / 2}px;width:${size}px;height:${size}px`;
  box.append(image);
  await nextFrame();
  canvas.remove();
  const place = target.getBoundingClientRect();
  const there = place.width
    ? `translate(${place.left + place.width / 2 - W / 2}px, ${place.top + place.height / 2 - H / 2}px) scale(${place.width / size})`
    : 'translate(0px, 0px) scale(1)';
  box.querySelector('i').animate({ opacity: [1, 1, 0], offset: [0, 0.72, 1] }, { duration: SPIN, fill: 'forwards' });
  await image.animate([
    { transform: 'translate(0px, 0px) scale(1) rotate(0deg)', easing: 'cubic-bezier(.3,.05,.2,1)' },
    { transform: 'translate(0px, 0px) scale(1) rotate(720deg)', offset: 0.75, easing: 'ease-in-out' },
    { transform: there + ' rotate(720deg)' },
  ], { duration: SPIN, fill: 'forwards' }).finished;
  stop();
}
