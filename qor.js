// Qishda sarlavha va bosh rasm ustiga qor yog'adi. Forma va ro'yxatlar ustiga tushmaydi, bosishga xalaqit bermaydi.
const canvas = document.getElementById('qor');
const hero = document.querySelector('.hero');
const header = document.querySelector('header');
const FRAME = 1000 / 30;

if (document.documentElement.classList.contains('qish') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, flakes = [], last = 0, seen = true;

  const flake = y => ({ x: Math.random() * W, y, r: 1 + Math.random() * 2.4, speed: 22 + Math.random() * 38, sway: Math.random() * 6.3 });
  function resize() {
    const bottom = Math.max(header.getBoundingClientRect().bottom, hero?.getBoundingClientRect().bottom ?? 0) + scrollY;
    if (W === document.documentElement.clientWidth && H === Math.round(bottom)) return;
    W = canvas.width = document.documentElement.clientWidth;
    H = canvas.height = Math.round(bottom);
    flakes = Array.from({ length: Math.min(110, Math.round(W * H / 5500)) }, () => flake(Math.random() * H));
  }
  function frame(now) {
    if (!seen) { last = 0; return; }
    requestAnimationFrame(frame);
    if (now - last < FRAME - 2) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgb(255 255 255 / .9)';
    ctx.beginPath();
    for (const f of flakes) {
      f.y += f.speed * dt;
      f.sway += dt;
      if (f.y > H + 4) Object.assign(f, flake(-4));
      const x = f.x + Math.sin(f.sway) * 9;
      ctx.moveTo(x + f.r, f.y);
      ctx.arc(x, f.y, f.r, 0, 6.3);
    }
    ctx.fill();
  }
  const watch = new ResizeObserver(resize);
  watch.observe(header);
  if (hero) watch.observe(hero);
  // Ko'rinmay qolganda hisoblash to'xtaydi, telefon quvvati ketmaydi.
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(frame); }).observe(canvas);
  resize();
  requestAnimationFrame(frame);
}
