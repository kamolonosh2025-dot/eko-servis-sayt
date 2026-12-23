// Sarlavha harflarining usti muzlaydi: yupqa yaltiroq muz va undan osilgan kichik sumalaklar, harf o'qilib turadi.
// Mayda matn, tugma, telefon raqami, narx va kataklar toza qoladi: ular tiniq o'qilishi kerak.
const SKIP = '.raqam, .past, #aloqa, [data-narx], .e, #sahna-gap, datalist, script, [aria-hidden=true]';
const PAD = 12, SMALLEST = 22, STEP = 400; // chetidagi joy; qor har STEP ms da sal qalinlashadi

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
    const text = node.data, caps = [], thick = Math.min(2.6, 0.5 + size / 30);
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
          if (part.length > 3) caps.push({ ...icicles(part, size), points: part.map(([x, y], at) => {
            const place = x * 0.32 + index * 7 + i * 3;
            const wave = 0.62 + 0.3 * Math.sin(place) + 0.22 * Math.sin(place * 2.3 + 1);
            const edge = Math.min(1, (Math.min(at, part.length - 1 - at) + 0.3) / 3.5); // chetiga borib yupqalashadi
            return [x, y, Math.max(0, wave) * edge * thick];
          }), late: Math.random() * 0.5 });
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
    const g = canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(ratio, 0, 0, ratio, PAD * ratio, PAD * ratio);
    g.lineJoin = 'round';
    const line = Math.min(1, size / 45);
    // Muzning tashqi cheti to'qroq, ichi och: qalin shishadek ko'rinadi.
    for (const [color, part] of [['rgb(66 146 190 / .95)', 1], ['#c9edfb', 0.62]]) {
      g.fillStyle = color;
      g.beginPath();
      for (const { points, drops, band, late } of caps) {
        const k = Math.max(0, Math.min(1, (growth - late) / 0.5));
        if (!k) continue;
        const inset = (1 - part) * line * 1.4;
        points.forEach(([x, y, h], i) => g[i ? 'lineTo' : 'moveTo'](x, y - h * k + inset));
        for (let i = points.length - 1; i > 0; i--) for (const half of [0, 0.5]) {
          const x = points[i][0] + (points[i - 1][0] - points[i][0]) * half, y = points[i][1] + (points[i - 1][1] - points[i][1]) * half;
          let deep = band;
          for (const drop of drops) {
            const near = 1 - Math.abs(x - drop.x) / (drop.wide * (0.4 + 0.6 * part));
            if (near > 0) deep = Math.max(deep, band + drop.long * near ** 1.3);
          }
          g.lineTo(x, y + deep * k * (0.35 + 0.65 * part));
        }
        g.closePath();
      }
      g.fill();
    }
    // Yorug'lik muzning ustida va sumalaklarda yaltiraydi.
    g.strokeStyle = '#fff';
    g.lineCap = 'round';
    g.lineWidth = line;
    g.beginPath();
    for (const { points, drops, band, late } of caps) {
      const k = Math.max(0, Math.min(1, (growth - late) / 0.5));
      if (k < 0.3) continue;
      points.slice(1, -1).forEach(([x, y, h], i) => g[i ? 'lineTo' : 'moveTo'](x, y - h * k + line * 0.9));
      if (size > 28) for (const { x, long } of drops) {
        if (long < size * 0.12) continue;
        const { 1: y } = points.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a);
        g.moveTo(x - line * 0.4, y + band * k);
        g.lineTo(x - line * 0.2, y + (band + long * 0.5) * k);
      }
    }
    g.stroke();
  }

  // Sumalaklar har xil uzunlikda, bir-biridan notekis masofada osiladi.
  function icicles(part, size) {
    const drops = [], start = part[0][0], end = part.at(-1)[0];
    for (let x = start + size * (0.05 + Math.random() * 0.09); x < end - size * 0.04; x += size * (0.09 + Math.random() * 0.13)) {
      drops.push({ x, wide: size * (0.028 + Math.random() * 0.018), long: size * (0.07 + Math.random() ** 1.6 * 0.2) });
    }
    return { drops, band: size * 0.04 };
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
      const cap = item.caps[Math.floor(item.caps.length * (0.2 + 0.6 * Math.random()))].points, [x, y] = cap[cap.length >> 1], el = document.createElement('i');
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
    if (calm) return;
    setInterval(() => {
      if (document.hidden) return;
      for (const item of items) {
        if (item.growth >= 1 || item.canvas.hidden) continue;
        const { top, bottom } = item.canvas.getBoundingClientRect();
        if (bottom < 0 || top > innerHeight) continue;
        item.growth += 0.03;
        grown.set(item.node.data, item.growth);
        draw(item);
      }
    }, STEP);
  }
  start();
}
