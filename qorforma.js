// Ro'yxatdan o'tish oynasi ustiga qor yig'iladi. Barmoq yoki sichqoncha tegsa, qor pastga to'kiladi.
const card = document.querySelector('#v-royxat .yon > div:last-child');

if (card && document.documentElement.classList.contains('qish')) {
  const canvas = document.createElement('canvas');
  canvas.className = 'qorforma';
  canvas.setAttribute('aria-hidden', 'true');
  card.append(canvas);
  const ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SIDE = 24, ABOVE = innerWidth > 640 ? 72 : 42, STEP = 3, FULL = 24; // chetidagi joy, tepasidagi joy, ustun eni, eng qalin qor
  const ratio = Math.min(devicePixelRatio || 1, 3);
  let W = 0, H = 0, piles = [], flakes = [], lumps = [], last = 0, on = false;

  // Chetlarda va notekis joylarda qor yupqaroq turadi.
  const limit = i => {
    const edge = Math.min(i, piles.length - 1 - i) * STEP;
    return FULL * Math.min(1, 0.12 + edge / 34) * (0.8 + 0.2 * Math.sin(i * 0.13) * Math.cos(i * 0.047));
  };
  function resize() {
    const w = card.offsetWidth, h = card.offsetHeight;
    if (!w || (w === W && h === H)) return;
    const fresh = w !== W;
    W = w;
    H = h;
    canvas.style.cssText = `left:${-SIDE - 1}px;top:${-ABOVE}px;width:${W + SIDE * 2}px;height:${H + ABOVE + 60}px`;
    canvas.width = (W + SIDE * 2) * ratio;
    canvas.height = (H + ABOVE + 60) * ratio;
    if (fresh) {
      piles = new Array(Math.floor(W / STEP) + 1).fill(0);
      piles = piles.map((_, i) => limit(i) * (calm ? 0.9 : 0.35));
      flakes = Array.from({ length: Math.round(W / 9) }, () => ({ x: Math.random() * W, y: -Math.random() * ABOVE, r: 1.3 + Math.random() * 2.3, v: 30 + Math.random() * 28, p: Math.random() * 6 }));
    }
    draw();
  }
  function land(x, amount) {
    const c = Math.round(x / STEP);
    for (let d = -4; d <= 4; d++) {
      const i = c + d;
      if (i >= 0 && i < piles.length) piles[i] = Math.min(limit(i), piles[i] + amount * (1 - Math.abs(d) / 5));
    }
  }
  function touch(event) {
    if (!on) return;
    const box = card.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
    if (y < -FULL - 14 || y > 22 || x < -20 || x > W + 20) return;
    const c = Math.round(x / STEP);
    for (let d = -11; d <= 11; d++) {
      const i = c + d, pile = piles[i];
      if (!(pile > 1.5)) continue;
      const off = pile * (1 - Math.abs(d) / 13);
      piles[i] = pile - off;
      // To'kilgan qor kesak va kukun bo'lib tushadi.
      if (off > 2 && lumps.length < 260) lumps.push({ x: i * STEP, y: -pile + off / 2, r: 1.5 + Math.random() * off * 0.24, vx: (Math.random() - 0.5) * 46 + d * 2.5, vy: -20 - Math.random() * 40, spin: Math.random() * 6 });
    }
  }
  function update(dt) {
    for (const f of flakes) {
      f.y += f.v * dt;
      f.x = (f.x + f.v * 0.35 * dt) % W; // shamol yonga suradi
      f.p += dt;
      const i = Math.round(f.x / STEP);
      if (f.y > -(piles[i] ?? 0)) {
        land(f.x, f.r * 0.42);
        Object.assign(f, { x: Math.random() * W, y: -ABOVE + 4 });
      }
    }
    // Tik joylar sekin tekislanadi.
    for (let i = 1; i < piles.length; i++) {
      const gap = piles[i] - piles[i - 1];
      if (Math.abs(gap) > 2.2) { const move = gap * 0.08; piles[i] -= move; piles[i - 1] += move; }
    }
    for (const l of lumps) {
      l.vy += 420 * dt;
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.vx *= 1 - 0.8 * dt;
      l.r *= 1 - 0.35 * dt;
    }
    lumps = lumps.filter(l => l.y < H + 50);
  }
  function outline(shift) {
    ctx.beginPath();
    ctx.moveTo(-3, 5);
    for (let i = 0; i < piles.length; i++) ctx.lineTo(i * STEP, -piles[i] + shift);
    ctx.lineTo(W + 3, 5);
    // Pastki chet: qor oyna chetidan sal osilib turadi
    for (let i = piles.length - 1; i >= 0; i--) ctx.lineTo(i * STEP, 1 + Math.min(7, piles[i] * 0.32) * (0.55 + 0.45 * Math.sin(i * 0.31) * Math.sin(i * 0.11 + 1)));
    ctx.closePath();
  }
  function draw() {
    ctx.setTransform(ratio, 0, 0, ratio, SIDE * ratio, ABOVE * ratio);
    ctx.clearRect(-SIDE, -ABOVE, W + SIDE * 2, H + ABOVE + 60);
    ctx.fillStyle = 'rgb(96 134 160 / .35)';
    ctx.save();
    ctx.translate(0, 2.5);
    outline(0);
    ctx.fill();
    ctx.restore();
    const body = ctx.createLinearGradient(0, -FULL, 0, 8);
    body.addColorStop(0, '#fff');
    body.addColorStop(0.6, '#f7fbfe');
    body.addColorStop(1, '#c9dce8');
    ctx.fillStyle = body;
    outline(0);
    ctx.fill();
    ctx.fillStyle = '#fff';
    if (!calm) for (const f of flakes) {
      ctx.globalAlpha = Math.min(0.95, (f.y + ABOVE) / 30);
      const x = f.x + Math.sin(f.p) * 5;
      ctx.fillStyle = '#9fc0d3';
      ctx.beginPath();
      ctx.arc(x + 0.4, f.y + 0.7, f.r + 0.4, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x, f.y, f.r, 0, 6.3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const [color, shift] of [['#a9c5d6', 1.2], ['#fff', 0]]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (const l of lumps) {
        ctx.moveTo(l.x + l.r, l.y + shift);
        ctx.arc(l.x, l.y + shift, l.r, 0, 6.3);
        ctx.moveTo(l.x + l.r * 1.4, l.y + l.r * 0.5 + shift);
        ctx.arc(l.x + l.r * 0.8 * Math.cos(l.spin), l.y + l.r * 0.5 + shift, l.r * 0.65, 0, 6.3);
      }
      ctx.fill();
    }
  }
  function frame(now) {
    if (!on) { last = 0; return; }
    requestAnimationFrame(frame);
    if (document.getElementById('intro') || (last && now - last < 28)) return;
    update(last ? Math.min(0.06, (now - last) / 1000) : 0);
    last = now;
    draw();
  }
  resize();
  new ResizeObserver(resize).observe(card);
  if (!calm) {
    addEventListener('pointermove', touch, { passive: true });
    addEventListener('pointerdown', touch, { passive: true });
    new IntersectionObserver(([entry]) => {
      const was = on;
      on = entry.isIntersecting;
      if (on && !was) requestAnimationFrame(frame);
    }).observe(card);
  }
}
