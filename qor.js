// Laylak qor: yirik, yumshoq parchalar ekranning tepasidan oxirigacha sekin tushadi. Yozuv, maydon va tugmalarning ortidan o'tadi.
const canvas = document.getElementById('qor');
const FRAME = 1000 / 30;

if (document.documentElement.classList.contains('qish') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, flakes = [], last = 0, frames = 0, spent = 0;

  // Parchalar bir marta chiziladi, keyin tayyor rasm ko'chiriladi: kuchsiz telefonda ham yengil.
  const sprites = Array.from({ length: 5 }, () => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    // Momiq parcha: chetlari yumshoq bir necha dog', atrofida och ko'k soya.
    const puff = (x, y, r, color) => {
      const soft = g.createRadialGradient(x, y, 0, x, y, r);
      soft.addColorStop(0, `rgb(${color} / 1)`);
      soft.addColorStop(0.45, `rgb(${color} / .85)`);
      soft.addColorStop(1, `rgb(${color} / 0)`);
      g.fillStyle = soft;
      g.fillRect(0, 0, 64, 64);
    };
    g.globalAlpha = 0.35;
    puff(33, 35, 30, '95 145 180');
    g.globalAlpha = 1;
    puff(32, 32, 20, '255 255 255');
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + Math.random() * 0.6, far = 9 + Math.random() * 6;
      puff(32 + Math.cos(a) * far, 32 + Math.sin(a) * far, 8 + Math.random() * 6, '255 255 255');
    }
    return c;
  });

  const flake = y => {
    const near = Math.random() ** 1.6; // yaqinlari yirik va tezroq
    return { x: Math.random() * W, y, size: 14 + near * 32, speed: 28 + near * 36, sway: Math.random() * 6.3, wide: 10 + Math.random() * 18, sprite: sprites[Math.floor(Math.random() * 5)] };
  };
  function resize() {
    // Telefonda manzil qatori yashiringanda qor qaytadan boshlanmaydi.
    if (innerWidth === W && canvas.offsetHeight <= H) return;
    W = canvas.width = innerWidth;
    H = canvas.height = canvas.offsetHeight;
    flakes = Array.from({ length: Math.min(80, Math.round(W * H / 7500)) }, () => flake(Math.random() * H));
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.getElementById('intro')) return; // kirish paytida telefon faqat logotipni yig'adi
    if (now - last < FRAME - 2) return;
    const gap = last ? now - last : 0;
    last = now;
    const dt = Math.min(0.1, gap / 1000);
    // Telefon ulgurmayotgan bo'lsa, parchalar kamaytiriladi.
    if (gap < 1000) { spent += gap; frames++; }
    if (frames === 60) {
      if (spent / frames > 50) flakes.length = Math.ceil(flakes.length / 2);
      frames = spent = 0;
    }
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.speed * dt;
      f.sway += dt * 0.9;
      if (f.y > H + f.size) Object.assign(f, flake(-40));
      ctx.drawImage(f.sprite, f.x + Math.sin(f.sway) * f.wide - f.size / 2, f.y - f.size / 2, f.size, f.size);
    }
  }
  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
}
