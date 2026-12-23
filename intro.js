// Kirish: logotip 10 000 bo'lakdan yig'iladi, tez aylanadi va bosh sahifadagi o'rniga boradi.
// Bo'laklar to'g'ridan-to'g'ri piksellarga yoziladi: videokarta yoki WebGL kerak emas, eski kompyuterda ham ishlaydi.
const box = document.getElementById('intro');
const target = document.getElementById('logo');
const GRID = 115; // 115 x 115 dan bo'sh burchaklar chiqarilsa, 10 000 ga yaqin bo'lak qoladi
const BUILD = 1100, SPIN = 1250, FIELDS = 6;
const SHARP = 900000, LIGHT = 380000; // yig'ilish paytidagi piksellar: tez qurilmada va sekin qurilmada
const BUDGET = 5; // bitta kadrni hisoblashga ketadigan vaqt (ms) shundan oshsa, qurilma sekin hisoblanadi

function finish() {
  if (!box.isConnected) return;
  box.remove();
  target.style.visibility = '';
  document.dispatchEvent(new Event('kirish-tugadi'));
  decorate();
}

// Qor, muz va jonli rasm faqat kirish tugagach, birin-ketin yuklanadi: yig'ilishga hech narsa xalaqit bermaydi.
async function decorate() {
  const rest = () => new Promise(resolve => setTimeout(resolve, 120));
  await rest();
  for (const load of [
    () => import('./qor.js?v=261223121649'),
    () => import('./sahna.js?v=261223121649'),
    () => import('./yozuvqor.js?v=261223121649'),
    () => import('./qorforma.js?v=261223121649'),
  ]) {
    await load().catch(() => {}); // bittasi yuklanmasa ham qolganlari ishlaydi
    await rest();
  }
}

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

  // Shriftlar kelib, sahifa joylashib bo'lgach boshlanadi, yo'lda to'xtab qolmaydi.
  await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 700))]);

  const W = innerWidth, H = innerHeight;
  const canvas = box.querySelector('canvas');
  const ctx = canvas.getContext('2d', { alpha: false }); // fon ham shu yerda: ekranni yig'ish arzonroq
  let w, h, ratio, k, S, screen, pixels, sky, source, pieces;

  function prepare(most, every) {
    ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(most / (W * H)));
    w = canvas.width = Math.round(W * ratio);
    h = canvas.height = Math.round(H * ratio);
    screen = ctx.createImageData(w, h);
    pixels = new Uint32Array(screen.data.buffer);

    const colors = getComputedStyle(box.querySelector('i')).backgroundImage.match(/rgb\([^)]+\)( [\d.]+%)?/g);
    const fill = ctx.createLinearGradient(0, 0, 0, h);
    colors?.forEach((color, i) => fill.addColorStop(parseFloat(color.split(') ')[1]) / 100 || i / (colors.length - 1), color.split(')')[0] + ')'));
    ctx.fillStyle = colors ? fill : getComputedStyle(box.querySelector('i')).backgroundColor;
    ctx.fillRect(0, 0, w, h);
    sky = new Uint32Array(ctx.getImageData(0, 0, w, h).data.buffer);

    // Har bir bo'lak k x k piksel.
    k = Math.max(2, Math.round(Math.min(W * 0.86, H * 0.7, 520) * ratio / GRID));
    S = GRID * k;
    const sheet = document.createElement('canvas');
    sheet.width = sheet.height = S;
    const sheetCtx = sheet.getContext('2d', { willReadFrequently: true });
    sheetCtx.imageSmoothingQuality = 'high';
    sheetCtx.drawImage(image, 0, 0, S, S);
    source = new Uint32Array(sheetCtx.getImageData(0, 0, S, S).data.buffer);
    for (let i = 0; i < source.length; i++) source[i] = source[i] >>> 24 > 110 ? source[i] | 0xff000000 : 0;

    const list = []; // logotipdagi o'rni, boshlang'ich joyi, kechikishi, rasmdagi boshi
    for (let row = 0, n = 0; row < GRID; row++) for (let col = 0; col < GRID; col++) {
      const first = row * k * S + col * k;
      let filled = false;
      for (let y = 0; y < k && !filled; y++) for (let x = 0; x < k; x++) if (source[first + y * S + x]) { filled = true; break; }
      if (!filled || n++ % every) continue;
      const angle = Math.random() * 2 * Math.PI, far = Math.sqrt(Math.random()) * Math.hypot(w, h) * 0.52;
      // Birinchi kadrdayoq hamma bo'lak ekran bo'ylab sochilib ko'rinib turadi.
      list.push(col * k - S / 2, row * k - S / 2, Math.cos(angle) * far, Math.sin(angle) * far, Math.random() * 0.35, first);
    }
    pieces = new Float32Array(list);
    box.dataset.bolaklar = pieces.length / FIELDS;
  }

  function draw(time) {
    pixels.set(sky);
    const turn = (1 - time) ** 2 * 2.4, c = Math.cos(turn), s = Math.sin(turn), midX = w / 2, midY = h / 2, right = w - k, bottom = h - k;
    for (let i = 0; i < pieces.length; i += FIELDS) {
      let t = (time - pieces[i + 4]) / 0.65;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const back = 2 - 2 * t, e = t < 0.5 ? 4 * t * t * t : 1 - back * back * back / 2;
      const x = pieces[i + 2] + (pieces[i] - pieces[i + 2]) * e, y = pieces[i + 3] + (pieces[i + 1] - pieces[i + 3]) * e;
      const left = (midX + x * c - y * s + 0.5) | 0, top = (midY + x * s + y * c + 0.5) | 0;
      if (left < 0 || top < 0 || left > right || top > bottom) continue;
      for (let r = 0, from = pieces[i + 5], to = top * w + left; r < k; r++, from += S, to += w) {
        for (let q = 0; q < k; q++) { const color = source[from + q]; if (color) pixels[to + q] = color; }
      }
    }
    ctx.putImageData(screen, 0, 0);
  }
  // Qurilmaning kuchi oldindan o'lchanadi: bitta kadr necha millisekundda chizilishi.
  function cost() {
    for (let i = 0; i < 3; i++) draw(0.4 + i * 0.1);
    const start = performance.now();
    draw(0.5);
    draw(0.7);
    return (performance.now() - start) / 2;
  }

  prepare(SHARP, 1);
  if (cost() > BUDGET) {
    await nextFrame();
    prepare(LIGHT, 1);
    if (cost() > BUDGET * 2) prepare(LIGHT, 2); // juda kuchsiz qurilmada bo'laklar ikki barobar kam
  }

  // Tayyor logotip tuval ostida oldindan turadi, almashish sezilmaydi.
  const size = S / ratio;
  image.alt = '';
  image.style.cssText = `position:absolute;left:${W / 2 - size / 2}px;top:${H / 2 - size / 2}px;width:${size}px;height:${size}px`;
  canvas.before(image);
  target.style.visibility = 'hidden';
  draw(0);
  // Soat birinchi kadr ekranga chiqqandan keyin yuradi.
  await nextFrame();
  await nextFrame();
  let last = await nextFrame(), time = 0, frames = 0;
  while (time < BUILD) {
    const now = await nextFrame();
    if (stopped) return;
    // Kompyuter band bo'lib qolsa, bo'laklar sakramaydi.
    time += Math.min(34, now - last);
    last = now;
    draw(Math.min(1, time / BUILD));
    box.dataset.kadrlar = ++frames;
  }

  // Yig'ilgan logotip: ikki marta tez aylanadi, keyin o'rniga boradi.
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
