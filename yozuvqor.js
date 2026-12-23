// Qor sarlavha harflarining ustiga qo'nib, sekin-asta qalinlashadi.
const title = document.querySelector('.hero h1');

if (document.documentElement.classList.contains('qish')) document.fonts.ready.then(() => {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  title.append(canvas);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAD = 14, ratio = Math.min(devicePixelRatio || 1, 2);
  let puffs = [], width = 0, growth = calm ? 1 : 0;

  // Har harfning tepa chetlari topiladi.
  function measure() {
    const box = title.getBoundingClientRect();
    if (!box.width || Math.round(box.width) === width) return;
    width = Math.round(box.width);
    const w = width + PAD * 2, h = Math.round(box.height) + PAD * 2;
    canvas.style.cssText = `left:${-PAD}px;top:${-PAD}px;width:${w}px;height:${h}px`;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    const probe = document.createElement('canvas');
    probe.width = w;
    probe.height = h;
    const g = probe.getContext('2d', { willReadFrequently: true });
    const style = getComputedStyle(title);
    g.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    g.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
    puffs = [];
    for (const word of title.querySelectorAll('span')) {
      const r = word.getBoundingClientRect(), m = g.measureText(word.textContent);
      g.clearRect(0, 0, w, h);
      const x0 = r.left - box.left + PAD, y0 = r.top - box.top + PAD;
      g.fillText(word.textContent, x0, y0 + r.height / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
      const data = g.getImageData(0, 0, w, h).data;
      const filled = (x, y) => data[(y * w + x) * 4 + 3] > 120;
      for (let x = Math.max(1, Math.floor(x0)); x < Math.min(w - 1, x0 + r.width); x += 2) {
        for (let y = 1; y < h; y++) if (filled(x, y)) {
          // Tik qiyalikda qor turmaydi.
          const steep = !filled(x - 1, Math.min(h - 1, y + 3)) || !filled(x + 1, Math.min(h - 1, y + 3));
          puffs.push([x + Math.random() - 0.5, y + 0.6, (steep ? 1 : 2.1 + Math.random() * 1.5) * parseFloat(style.fontSize) / 46, Math.random() * 0.5]);
          break;
        }
      }
    }
    draw();
  }
  function draw() {
    const g = canvas.getContext('2d');
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    for (const [color, shift] of [['#a9c3d4', 1], ['#fff', 0]]) {
      g.fillStyle = color;
      g.beginPath();
      for (const [x, y, r, late] of puffs) {
        const k = Math.max(0, Math.min(1, (growth - late) / 0.5)) * r;
        if (k <= 0.2) continue;
        g.moveTo(x + k, y - k * 0.35 + shift);
        g.arc(x, y - k * 0.35 + shift, k, 0, 6.3);
      }
      g.fill();
    }
  }
  measure();
  new ResizeObserver(measure).observe(title);
  if (calm) return;
  const timer = setInterval(() => {
    if (document.hidden || document.getElementById('intro')) return;
    growth += 0.025;
    draw();
    if (growth >= 1) clearInterval(timer);
  }, 250);
});
