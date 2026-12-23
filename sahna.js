// Jonli rasm: odam qavatini tanlaydi, xodim zinadan chiqib, xaltani eshik oldidan olib ketadi.
import { $ } from './common.js?v=261223081749';

const worker = $('xodim');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GROUND = 430, STEP = 76;
let run = 0;

// Yo'l: ko'chadan zinaga, har qavatda ikki marsh, keyin eshik oldiga.
function route(floor) {
  const points = [[690, GROUND], [345, GROUND]];
  for (let f = 1; f < floor; f++) {
    const y = GROUND - (f - 1) * STEP;
    points.push([455, y - STEP / 2], [345, y - STEP]);
  }
  points.push([300, GROUND - (floor - 1) * STEP]);
  return points;
}

function walk(points, duration, id) {
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  return new Promise(resolve => {
    let start;
    requestAnimationFrame(function frame(now) {
      if (id !== run) return;
      start ??= now;
      const t = Math.min(1, (now - start) / duration);
      let left = t * total, i = 0;
      while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
      const [a, b] = [points[i], points[i + 1]], k = lengths[i] ? Math.min(1, left / lengths[i]) : 1;
      const bob = Math.abs(Math.sin(t * duration / 95)) * 2.5;
      worker.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * k} ${a[1] + (b[1] - a[1]) * k - bob}) scale(${b[0] < a[0] ? -1 : 1} 1)`);
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    });
  });
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function visit(floor) {
  const id = ++run;
  const say = text => { $('sahna-gap').textContent = text; };
  for (const b of document.querySelectorAll('#qavatlar button')) b.setAttribute('aria-pressed', String(Number(b.dataset.qavat) === floor));
  for (const f of document.querySelectorAll('#bino .uy')) f.classList.toggle('yoniq', Number(f.dataset.qavat) === floor);
  const bag = $('xalta');
  bag.setAttribute('transform', `translate(268 ${GROUND - (floor - 1) * STEP})`);
  bag.style.visibility = '';
  worker.classList.remove('yukli');
  const done = floor === 1 ? 'Tayyor! Xalta eshigingiz oldidan olib ketildi.' : `Tayyor! ${floor}-qavatdan olib ketildi, siz pastga tushmadingiz.`;
  if (calm) { bag.style.visibility = 'hidden'; say(done); return; }
  const path = route(floor), time = 1000 + (floor - 1) * 560;
  say(floor === 1 ? 'Xodim eshigingizga kelyapti...' : `Xodim ${floor}-qavatga chiqyapti...`);
  worker.classList.add('yuradi');
  await walk(path, time, id);
  worker.classList.remove('yuradi');
  await wait(350);
  if (id !== run) return;
  bag.style.visibility = 'hidden';
  worker.classList.add('yukli', 'yuradi');
  say('Xaltani oldi, pastga tushyapti...');
  await walk(path.reverse(), time * 0.9, id);
  worker.classList.remove('yuradi');
  say(done);
}

$('qavatlar').addEventListener('click', event => {
  const floor = Number(event.target.dataset?.qavat);
  if (floor) visit(floor);
});

// Birinchi marta ko'ringanda o'zi bir marta ko'rsatadi.
const seen = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting || document.getElementById('intro')) return;
  seen.disconnect();
  if (!run) visit(4);
}, { threshold: [0.35, 0.5, 0.7] });
seen.observe($('bino'));

// Tayyorlash kartochkalari: bosilsa maslahat ochiladi.
$('maslahat').addEventListener('click', event => {
  const card = event.target.closest('button');
  if (card) card.setAttribute('aria-expanded', String(card.getAttribute('aria-expanded') !== 'true'));
});
