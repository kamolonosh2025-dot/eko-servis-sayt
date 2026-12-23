// Sarlavha harflarining ustida katta shaffof muz bo'laklari va sumalaklar turadi. Muz harfning tepasida, o'rtasini yopmaydi.
// Mayda matn, tugma, telefon raqami, narx va kataklar toza qoladi: ular tiniq o'qilishi kerak.
const SKIP = '.raqam, .qadam, .btn, .past, #aloqa, [data-narx], .e, #sahna-gap, datalist, script, [aria-hidden=true]';
const PAD = 34, SMALLEST = 20, STEP = 350; // chetidagi joy, muz tushadigan eng kichik harf, muz o'sadigan qadam (ms)

if (document.documentElement.classList.contains('qish')) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ratio = Math.min(devicePixelRatio || 1, 3);
  const snap = v => Math.round(v * devicePixelRatio) / devicePixelRatio; // ekran nuqtasiga aniq tushsin, xiralashmasin
  const layer = document.createElement('div');
  layer.className = 'yozuvqor';
  layer.setAttribute('aria-hidden', 'true');
  const probe = document.createElement('canvas');
  const pen = probe.getContext('2d', { willReadFrequently: true });
  const shapes = new Map(); // shrift va harf -> harfning tepa chizig'i
  const grown = new Map(); // yozuv -> yig'ilgan qor, sahifa qayta chizilsa ham yo'qolmaydi
  let items = [], glints = [], timer = 0, round = 0;

  // Harfning har ustunida eng yuqori nuqta, asosiy chiziqdan necha piksel tepada.
  function shape(font, size, letter) {
    const key = font + letter;
    if (shapes.has(key)) return shapes.get(key);
    const w = Math.ceil(size * 1.6), h = Math.ceil(size * 1.5), base = Math.ceil(size * 1.15), k = 2;
    probe.width = w * k;
    probe.height = h * k;
    pen.scale(k, k);
    pen.font = font;
    pen.fillText(letter, 2, base);
    const { data } = pen.getImageData(0, 0, w * k, h * k);
    const top = x => {
      for (let y = 0; y < h * k; y++) if (data[(y * w * k + x) * 4 + 3] > 120) return y;
      return -1;
    };
    const points = [];
    for (let x = 0; x < w * k; x += 2) {
      const y = top(x);
      if (y < 0) continue;
      // Tik qiyalikda qor turmaydi.
      const near = [top(Math.max(0, x - 2)), top(Math.min(w * k - 1, x + 2))];
      points.push([x / k - 2, y / k - base, near.some(n => n < 0 || Math.abs(n - y) > 4)]);
    }
    shapes.set(key, points);
    return points;
  }

  function build(node) {
    const el = node.parentElement, style = getComputedStyle(el), size = parseFloat(style.fontSize);
    if (size < SMALLEST) return;
    const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`, range = document.createRange();
    range.selectNodeContents(node);
    const box = range.getBoundingClientRect();
    if (!box.width) return;
    const text = node.data, parts = [];
    for (const { 0: word, index } of text.matchAll(/\S+/g)) {
      range.setStart(node, index);
      range.setEnd(node, index + word.length);
      const r = range.getBoundingClientRect();
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.font = font;
      const m = pen.measureText(word);
      const base = r.top - box.top + r.height / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
      const widths = [...word].map((_, i) => pen.measureText(word.slice(0, i)).width), fit = r.width / m.width;
      [...word].forEach((letter, i) => {
        // Harf tepasi uzluksiz bo'laklarga ajratiladi: har bo'lak alohida qor uyumi.
        let part = [];
        const close = () => {
          if (part.length > 2) parts.push(part);
          part = [];
        };
        for (const [x, y, steep] of shape(font, size, letter)) {
          const before = part.at(-1), at = [r.left - box.left + widths[i] * fit + x, base + y];
          if (steep || (before && (at[0] - before[0] > 1.6 || Math.abs(at[1] - before[1]) > 1.6))) close();
          if (!steep) part.push(at);
        }
        close();
      });
    }
    const caps = freeze(parts, size);
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil((box.width + PAD * 2) * ratio);
    canvas.height = Math.ceil((box.height + PAD * 2) * ratio);
    canvas.style.width = canvas.width / ratio + 'px';
    canvas.style.height = canvas.height / ratio + 'px';
    const item = { node, canvas, caps, size, growth: calm ? 1 : grown.get(text) ?? 0 };
    draw(item);
    return item;
  }

  function draw({ canvas, caps, growth, size }) {
    const g = canvas.getContext('2d'), line = Math.max(0.6, size / 50), band = size * 0.022;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(ratio, 0, 0, ratio, PAD * ratio, PAD * ratio);
    g.lineJoin = g.lineCap = 'round';
    for (const { top, drops, start, end, ground, late } of caps) {
      const k = Math.max(0, Math.min(1, (growth - late) / 0.6));
      if (!k) continue;
      const highest = Math.min(...top.map(p => p.y - p.h * k)), low = Math.max(...top.map(p => p.y)) + band;
      // Muzning tanasi: usti oppoq, pasti havorang va yarim shaffof
      g.beginPath();
      top.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x + (i ? p.slip * 0.3 : -band * 0.4), p.y - p.h * k));
      g.lineTo(end + band * 0.5, ground(end) + band * k * 0.4);
      for (let x = end; x >= start; x -= 0.5) {
        let deep = band * (0.8 + 0.3 * Math.sin(x * 0.4));
        for (const drop of drops) {
          const near = 1 - Math.abs(x - drop.x) / drop.wide;
          if (near > 0) deep = Math.max(deep, band + drop.long * near ** 1.25);
        }
        g.lineTo(x, ground(x) + deep * k);
      }
      g.lineTo(start - band * 0.5, ground(start) + band * k * 0.3);
      g.closePath();
      const body = g.createLinearGradient(0, highest, 0, low + size * 0.22);
      body.addColorStop(0, 'rgb(250 254 255 / .96)');
      body.addColorStop(0.35, 'rgb(190 230 247 / .9)');
      body.addColorStop(0.62, 'rgb(120 194 230 / .82)');
      body.addColorStop(1, 'rgb(214 243 254 / .95)');
      g.fillStyle = body;
      g.fill();
      g.strokeStyle = 'rgb(44 122 168 / .85)';
      g.lineWidth = line;
      g.stroke();
      // Qirralar: yorug' va soyali yuzalar navbat bilan
      for (let i = 1; i < top.length; i++) {
        const a = top[i - 1], b = top[i];
        g.fillStyle = i % 2 ? 'rgb(255 255 255 / .5)' : 'rgb(52 138 188 / .2)';
        g.beginPath();
        g.moveTo(a.x + a.slip * 0.3, a.y - a.h * k + line);
        g.lineTo(b.x + b.slip * 0.3, b.y - b.h * k + line);
        g.lineTo(b.x - b.slip - size * 0.03, b.y - b.h * k * 0.22);
        g.lineTo(a.x + a.slip + size * 0.02, a.y - a.h * k * 0.3);
        g.fill();
      }
      // Yaltirash: ustki chet va sumalaklarda oq chiziq
      g.strokeStyle = '#fff';
      g.lineWidth = line * 1.2;
      g.beginPath();
      top.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x + p.slip * 0.3, p.y - p.h * k + line * 1.3));
      for (const { x, y, long, wide } of drops) {
        g.moveTo(x - wide * 0.25, y + band * 0.3);
        g.lineTo(x - wide * 0.12, y + (band + long * 0.55) * k);
      }
      g.stroke();
    }
  }

  const between = (a, b) => a + Math.random() * (b - a);

  // Yonma-yon, bir xil balandlikdagi harf tepalari bitta katta muz bo'lagiga birlashadi.
  function freeze(parts, size) {
    const blocks = [];
    let limit = 0;
    for (const part of parts) {
      const last = blocks.at(-1), [x, y] = part[0], end = last?.at(-1);
      if (end && x - end[0] < size * 0.22 && x > end[0] && Math.abs(y - end[1]) < size * 0.1 && part.at(-1)[0] - last[0][0] < limit) last.push(...part);
      else { blocks.push([...part]); limit = size * between(0.9, 1.9); }
    }
    return blocks.map(points => {
      const start = points[0][0], end = points.at(-1)[0], wide = end - start;
      const ground = x => {
        const i = points.findIndex(p => p[0] >= x), b = points[i < 0 ? points.length - 1 : i], a = points[Math.max(0, i - 1)];
        return i < 1 || b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
      };
      // Muzning notekis qirrali usti
      const high = Math.min(size * 0.36, size * 0.13 + wide * 0.34), top = [];
      for (let x = start; x < end - size * 0.07; x += size * between(0.1, 0.24)) top.push({ x, y: ground(x), h: high * (top.length ? between(0.55, 1) : between(0.3, 0.5)), slip: between(-0.07, 0.07) * size });
      top.push({ x: end, y: ground(end), h: high * between(0.25, 0.45), slip: 0 });
      // Sumalaklar: har xil uzunlikda, notekis oraliqda; harflar orasida uzunroq
      const drops = [];
      for (let x = start + size * between(0.03, 0.1); x < end - size * 0.02; x += size * between(0.11, 0.24)) {
        const inside = points.some(p => Math.abs(p[0] - x) < 1.2);
        drops.push({ x, y: ground(x), wide: size * between(0.035, 0.06), long: size * (inside ? 0.05 + (size > 30 ? 0.17 : 0.1) * Math.random() ** 1.5 : between(0.2, 0.4)) });
      }
      return { points, top, drops, start, end, ground, late: Math.random() * 0.4 };
    });
  }

  // Yozuv joyidan surilsa, qor ham birga suriladi.
  function place() {
    const range = document.createRange();
    for (const { node, canvas } of items) {
      range.selectNodeContents(node);
      const box = range.getBoundingClientRect();
      canvas.hidden = !box.width;
      canvas.style.transform = `translate(${snap(box.left + scrollX - PAD)}px,${snap(box.top + scrollY - PAD)}px)`;
    }
    for (const { el, item, x, y } of glints) {
      el.hidden = item.canvas.hidden;
      el.style.translate = item.canvas.style.transform.slice(10, -1).split(',').map((v, i) => parseFloat(v) + PAD + [x, y][i] + 'px').join(' ');
    }
  }

  // Katta sarlavha ustidagi qorda onda-sonda muz uchqunlari yaltiraydi.
  function sparks() {
    glints = calm ? [] : items.filter(item => item.size > 28 && item.caps.length && item.node.parentElement.closest('.hero')).map((item, i) => {
      const cap = item.caps[Math.floor(item.caps.length * (0.2 + 0.6 * Math.random()))], { x, y: ground, h } = cap.top[cap.top.length >> 1], y = ground - h * 0.8, el = document.createElement('i');
      el.style.animationDelay = 4 + i * 1.9 + 's';
      return { el, item, x, y: y - 1 };
    });
    return glints.map(glint => glint.el);
  }

  async function collect() {
    const mine = ++round, found = [];
    let since = performance.now();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, node =>
      node.nodeType === 3 ? (node.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)
        : node === layer || node.matches(SKIP) || node.tagName === 'DIALOG' || node.hidden ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      // Sekin qurilmada sahifa qotmasligi uchun ish kadrlarga bo'linadi.
      if (performance.now() - since > 10) {
        await new Promise(requestAnimationFrame);
        if (mine !== round) return;
        since = performance.now();
      }
      const item = node.isConnected && build(node);
      if (item) found.push(item);
    }
    items = found;
    layer.replaceChildren(...items.map(item => item.canvas), ...sparks());
    place();
  }

  // Sahifa o'zgarsa: eskisi darhol joyiga suriladi, to'xtagach qaytadan o'lchanadi.
  function changed() {
    round++;
    place();
    clearTimeout(timer);
    timer = setTimeout(collect, 750);
  }

  async function start() {
    await document.fonts.ready;
    while (document.getElementById('intro')) await new Promise(resolve => setTimeout(resolve, 200));
    document.body.append(layer);
    changed();
    new ResizeObserver(changed).observe(document.querySelector('main'));
    new MutationObserver(list => {
      if (list.some(({ target }) => !target.parentElement?.closest('.kadr') && target.id !== 'sahna-gap')) changed();
    }).observe(document.querySelector('main'), { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
    addEventListener('resize', changed);
    document.fonts.addEventListener('loadingdone', changed); // ruscha harflar shrifti keyinroq yuklanadi
    if (calm) return;
    // Muzdek yaltirash: ko'rinib turgan sarlavhalardan navbat bilan o'tadi, qolgan paytda hech narsa ishlamaydi.
    setInterval(() => {
      if (document.hidden) return;
      let delay = 0;
      for (const heading of document.querySelectorAll('.hero h1 span, main h2, .nomi b')) {
        const { top, bottom } = heading.getBoundingClientRect();
        if (bottom <= 0 || top >= innerHeight) continue;
        heading.style.animationDelay = (delay += 0.15) + 's';
        heading.classList.add('yalt');
      }
    }, 8000);
    addEventListener('animationend', event => {
      if (event.animationName === 'yaltir') event.target.classList.remove('yalt');
    });
    setInterval(() => {
      if (document.hidden) return;
      for (const item of items) {
        if (item.growth >= 1 || item.canvas.hidden) continue;
        const { top, bottom } = item.canvas.getBoundingClientRect();
        if (bottom < 0 || top > innerHeight) continue;
        item.growth += 0.07;
        grown.set(item.node.data, item.growth);
        draw(item);
      }
    }, STEP);
  }
  start();
}
