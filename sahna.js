// Jonli rasm: moshina keladi, xodim hamma qavatdan xaltalarni yig'ib tushadi, moshinaga soladi, moshina ketadi. Keyin yana qaytadan.
// Butun uy doim ko'rinib turadi, rasm yaqinlashmaydi.
import { $ } from './common.js?v=261223120223';
import { write } from './til.js?v=261223120223';

const canvas = $('sahna');
const ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WORLD_W = 900, WORLD_H = 500, GROUND = 430, FLOOR = 76, ROAD = 474, PARK = 530, TOP = 5; // TOP: eng yuqori qavat
const MAN = 0.56; // odam 100 birlikda chiziladi, bo'yi eshikka mos
const DOOR_X = 266, HALL_X = 286, STAIR_X = 345, TURN_X = 425; // xalta, eshik oldi, zina boshi, zina burilishi
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);

const floorY = floor => GROUND - (floor - 1) * FLOOR;
const man = { x: 0, y: GROUND, face: -1, phase: 0, stride: 0, slope: 0, bend: 0, reach: null, visible: false };
const truck = { x: -260, wheel: 0, bounce: 0 };
const doors = new Set(); // xalta turgan qavatlar
const thrown = []; // moshinaga uchayotgan xaltalar
const bag = { count: 0, swing: 0 }; // xodim qo'lidagi xaltalar
let night = 0, lit = 0, tasks = [], run = 0;

/* ---------- Chizish ---------- */

// Ikki tomoni har xil qalinlikdagi a'zo. Burchak pastdan oldinga qarab o'lchanadi.
function limb(x, y, angle, length, w1, w2, color) {
  const ex = x + Math.sin(angle) * length, ey = y + Math.cos(angle) * length;
  const nx = Math.cos(angle), ny = -Math.sin(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, w1, 0, TAU);
  ctx.arc(ex, ey, w2, 0, TAU);
  ctx.moveTo(x + nx * w1, y + ny * w1);
  ctx.lineTo(ex + nx * w2, ey + ny * w2);
  ctx.lineTo(ex - nx * w2, ey - ny * w2);
  ctx.lineTo(x - nx * w1, y - ny * w1);
  ctx.fill('nonzero');
  return [ex, ey];
}

function legPose(phase) {
  const s = man.stride, up = man.slope > 0 ? 1 : 0, down = man.slope < 0 ? 1 : 0;
  const thigh = (s * ((22 + up * 6) * Math.sin(phase) + 3 + up * 13 + down * 5) + man.bend * 48) * RAD;
  const knee = (4 + s * (5 + (46 + up * 16) * Math.max(0, Math.cos(phase)) ** 1.4 + up * 10 + down * 8) + man.bend * 82) * RAD;
  return [thigh, thigh - knee];
}

function leg(hipY, [thigh, shin], near) {
  const [kx, ky] = limb(0, hipY, thigh, 24, 5.4, 4, near ? '#2f3d4c' : '#222d39');
  const [ax, ay] = limb(kx, ky, shin, 22, 4, 3, near ? '#2a3745' : '#1e2832');
  // Etik
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(clamp(-shin * 0.55, -0.5, 0.75));
  ctx.fillStyle = near ? '#1b1d1f' : '#121415';
  ctx.beginPath();
  ctx.moveTo(-3.6, -6);
  ctx.lineTo(3.4, -6);
  ctx.quadraticCurveTo(4, -1, 9, 0);
  ctx.quadraticCurveTo(11.5, 1, 11, 4);
  ctx.lineTo(-4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d5a55';
  ctx.fillRect(-4, 3, 15, 1.4);
  ctx.restore();
}

function drawBag(x, y, scale, turn = 0) {
  // Koordinata: xaltaning bog'langan uchi
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(scale, scale);
  const skin = ctx.createRadialGradient(-5, 13, 2, 0, 18, 22);
  skin.addColorStop(0, '#59656c');
  skin.addColorStop(0.35, '#2b3338');
  skin.addColorStop(1, '#12171a');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-1.5, 2);
  ctx.bezierCurveTo(-7, 5, -15, 13, -14, 23);
  ctx.bezierCurveTo(-14, 32, -7, 33, 0, 33);
  ctx.bezierCurveTo(8, 33, 14, 31, 14, 23);
  ctx.bezierCurveTo(14, 13, 7, 5, 1.5, 2);
  ctx.lineTo(5, -5);
  ctx.lineTo(1, -2);
  ctx.lineTo(-4, -5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgb(255 255 255 / .22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-3, 6); ctx.quadraticCurveTo(-9, 13, -9, 21);
  ctx.moveTo(2, 6); ctx.quadraticCurveTo(5, 13, 4, 22);
  ctx.moveTo(-1, 5); ctx.quadraticCurveTo(-3, 14, -2, 27);
  ctx.stroke();
  ctx.fillStyle = '#a6dc2a';
  ctx.fillRect(-2.6, 0, 5.2, 2.4);
  ctx.restore();
}

function drawMan() {
  if (!man.visible) return;
  // Soya
  ctx.fillStyle = 'rgb(30 40 50 / .2)';
  ctx.beginPath();
  ctx.ellipse(man.x, man.y + 0.5, 11, 2.2, 0, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.translate(man.x, man.y);
  ctx.scale(man.face * MAN, MAN);
  const near = legPose(man.phase), far = legPose(man.phase + Math.PI);
  const reach = ([a, b]) => 24 * Math.cos(a) + 22 * Math.cos(b) + 4;
  const hip = -Math.max(reach(near), reach(far)); // qaysi oyoq yerda bo'lsa, tana shunga tayanadi
  const loaded = bag.count > 0, front = Math.ceil(bag.count / 2), behind = bag.count - front;
  const lean = ((man.stride * (4 + (man.slope > 0 ? 8 : man.slope < 0 ? -3 : 0)) - (loaded ? 3 : 0)) + man.bend * 58) * RAD;
  const sx = Math.sin(lean) * 31, sy = hip - Math.cos(lean) * 31; // yelka
  const swing = Math.sin(man.phase) * man.stride;

  // Orqadagi qo'l va oyoq
  let [ex, ey] = limb(sx - 1, sy + 3, lean * 0.6 + swing * 0.42, 16, 4.2, 3.4, '#0b3a25');
  let [hx, hy] = limb(ex, ey, lean * 0.6 + swing * 0.42 + 0.32 + man.bend * 0.3, 14, 3.4, 2.7, '#0b3a25');
  ctx.fillStyle = '#33383b';
  ctx.beginPath(); ctx.arc(hx, hy, 3, 0, TAU); ctx.fill();
  for (let i = 0; i < behind; i++) drawBag(hx - 4 + i * 9, hy + 1 + i * 2, 0.8, bag.swing * 0.5 - swing * 0.09 + i * 0.1);
  leg(hip, far, false);
  leg(hip, near, true);

  // Tana: qishki kurtka va yorug' nimcha
  ctx.save();
  ctx.translate(0, hip);
  ctx.rotate(lean);
  const cloth = ctx.createLinearGradient(-9, 0, 9, 0);
  cloth.addColorStop(0, '#0a3b24');
  cloth.addColorStop(0.6, '#12603c');
  cloth.addColorStop(1, '#0d4a2e');
  ctx.fillStyle = cloth;
  ctx.beginPath();
  ctx.moveTo(-7, 5); ctx.lineTo(7.5, 5);
  ctx.quadraticCurveTo(9.5, -14, 7.5, -28);
  ctx.quadraticCurveTo(5, -34.5, 0, -35);
  ctx.quadraticCurveTo(-7, -34, -8.5, -26);
  ctx.quadraticCurveTo(-9, -10, -7, 5);
  ctx.fill();
  const vest = ctx.createLinearGradient(-9, 0, 9, 0);
  vest.addColorStop(0, '#86b51a');
  vest.addColorStop(0.65, '#c3ef45');
  vest.addColorStop(1, '#9fd026');
  ctx.fillStyle = vest;
  ctx.beginPath();
  ctx.moveTo(-7.6, 1); ctx.lineTo(8, 1);
  ctx.quadraticCurveTo(9.4, -14, 7.6, -27);
  ctx.lineTo(3, -33.5); ctx.lineTo(-4, -33.5);
  ctx.quadraticCurveTo(-8, -30, -8.6, -25);
  ctx.quadraticCurveTo(-9, -10, -7.6, 1);
  ctx.fill();
  ctx.fillStyle = '#eef3f4';
  ctx.fillRect(-8.3, -7, 16.8, 3);
  ctx.fillRect(-8.6, -15, 17.2, 3);
  ctx.fillRect(-3.5, -33, 3, 18);
  ctx.restore();

  // Bosh: yon tomondan
  ctx.save();
  ctx.translate(sx + Math.sin(lean) * 5, sy - 3);
  ctx.rotate(lean * 0.55);
  ctx.fillStyle = '#b97f59';
  ctx.fillRect(-2.6, -4, 5.6, 7);
  ctx.fillStyle = '#0a3b24';
  ctx.beginPath(); ctx.ellipse(0, 1.5, 6, 3.2, 0, 0, TAU); ctx.fill();
  const face = ctx.createLinearGradient(-6, 0, 7, 0);
  face.addColorStop(0, '#bd835d');
  face.addColorStop(1, '#e3b08a');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.moveTo(-5.4, -10);
  ctx.quadraticCurveTo(-5.6, -18, 1, -18);
  ctx.quadraticCurveTo(6, -17.500, 6, -12.5);
  ctx.lineTo(8, -9.4);          // burun
  ctx.lineTo(6.3, -8.7);
  ctx.quadraticCurveTo(6.9, -6.8, 6, -5.8);
  ctx.quadraticCurveTo(6.1, -2.4, 3, -2);
  ctx.quadraticCurveTo(-3, -2.4, -5.4, -10);
  ctx.fill();
  ctx.fillStyle = '#3a2618';    // soqol, qosh, ko'z
  ctx.globalAlpha = 0.35;
  ctx.beginPath(); ctx.moveTo(6, -5.8); ctx.quadraticCurveTo(6.1, -2.2, 3, -1.900); ctx.quadraticCurveTo(-2, -2.4, -4, -7); ctx.quadraticCurveTo(1, -4, 3, -6.4); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillRect(3.3, -12.6, 2.8, 0.9);
  ctx.beginPath(); ctx.arc(4.8, -10.700, 0.75, 0, TAU); ctx.fill();
  ctx.fillStyle = '#a96f4b';
  ctx.beginPath(); ctx.ellipse(-1.200, -9.6, 1.4, 2, 0, 0, TAU); ctx.fill();
  const hat = ctx.createLinearGradient(-6, 0, 6, 0);
  hat.addColorStop(0, '#07301d');
  hat.addColorStop(1, '#14693f');
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.moveTo(-6.4, -11.5);
  ctx.quadraticCurveTo(-7.5, -21.5, 0.5, -21.8);
  ctx.quadraticCurveTo(7, -21, 6.7, -13.8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a6dc2a';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-6.3, -12.5); ctx.lineTo(6.6, -14.6); ctx.stroke();
  ctx.restore();

  // Oldingi qo'l: yuradi, xalta ushlaydi yoki xaltaga cho'ziladi
  let upper = lean * 0.6 - swing * (loaded ? 0.1 : 0.42), fore = upper + (loaded ? 0.06 : 0.34);
  if (man.reach) {
    const tx = (man.reach.x - man.x) * man.face / MAN - sx, ty = (man.reach.y - man.y) / MAN - (sy + 3);
    const d = clamp(Math.hypot(tx, ty), 6, 29.8), base = Math.atan2(tx, ty);
    upper = base - Math.acos(clamp((16 * 16 + d * d - 14 * 14) / (2 * 16 * d), -1, 1));
    fore = upper + Math.PI - Math.acos(clamp((16 * 16 + 14 * 14 - d * d) / (2 * 16 * 14), -1, 1));
  }
  [ex, ey] = [sx + Math.sin(upper) * 16, sy + 3 + Math.cos(upper) * 16];
  [hx, hy] = [ex + Math.sin(fore) * 14, ey + Math.cos(fore) * 14];
  for (let i = front; i--;) drawBag(hx + (i - (front - 1) / 2) * 11, hy + 1 + (i % 2) * 3, front > 1 ? 0.85 : 1, bag.swing + swing * 0.09 - (i - (front - 1) / 2) * 0.16);
  limb(sx, sy + 3, upper, 16, 4.8, 3.8, '#14663f');
  limb(ex, ey, fore, 14, 3.8, 3, '#11583a');
  ctx.fillStyle = '#3d4448';
  ctx.beginPath(); ctx.arc(hx, hy, 3.4, 0, TAU); ctx.fill();
  ctx.restore();
  man.hand = { x: man.x + hx * MAN * man.face, y: man.y + hy * MAN };
}

let art; // oldindan chizilgan uy va moshina
function drawTruck() {
  const px = canvas.height / WORLD_H, x = Math.round(truck.x * px) / px, y = Math.round((ROAD - 110 + truck.bounce) * px) / px;
  ctx.fillStyle = 'rgb(20 28 34 / .28)';
  ctx.beginPath(); ctx.ellipse(x + 110, ROAD + 1, 112, 6, 0, 0, TAU); ctx.fill();
  ctx.drawImage(art.truck, x, y, art.truck.width / px, art.truck.height / px);
  for (const wx of [48, 76, 182]) {
    ctx.save();
    ctx.translate(x + wx, ROAD - 13);
    ctx.fillStyle = '#15181a';
    ctx.beginPath(); ctx.arc(0, 0, 13.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#aab5bb';
    ctx.beginPath(); ctx.arc(0, 0, 7.2, 0, TAU); ctx.fill();
    ctx.rotate(truck.wheel);
    ctx.fillStyle = '#4c565c';
    for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); ctx.beginPath(); ctx.arc(4.6, 0, 1.2, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

const snow = Array.from({ length: 70 }, () => ({ x: Math.random() * WORLD_W, y: Math.random() * WORLD_H, r: 0.8 + Math.random() * 1.7, v: 14 + Math.random() * 16, p: Math.random() * TAU }));

function render(dt) {
  const W = canvas.width, H = canvas.height, bagTop = 33 * MAN;
  // Balandligi doim to'liq, tor ekranda faqat o'ng chetdagi ko'cha kesiladi.
  const s = H / WORLD_H, vw = W / s;
  const left = -Math.round(clamp((26 + PARK + 226 - vw) / 2, 0, Math.max(0, WORLD_W - vw)) * s);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(art.house, left, 0);
  ctx.setTransform(s, 0, 0, s, left, 0);
  if (lit) {
    ctx.fillStyle = 'rgb(255 211 107 / .8)';
    for (const x of [60, 128]) { ctx.fillRect(x, floorY(lit) - 56, 25, 32); ctx.fillRect(x + 28, floorY(lit) - 56, 24, 32); }
  }
  for (const floor of doors) drawBag(DOOR_X, floorY(floor) - bagTop, MAN);
  drawMan();
  for (const b of thrown) drawBag(b.x, b.y, MAN * 0.9, b.turn);
  drawTruck();
  ctx.fillStyle = 'rgb(255 255 255 / .85)';
  ctx.beginPath();
  for (const f of snow) {
    f.y += f.v * dt; f.x = (f.x + f.v * 0.4 * dt) % WORLD_W; f.p += dt;
    if (f.y > WORLD_H) { f.y = -4; f.x = Math.random() * WORLD_W; }
    const x = f.x + Math.sin(f.p) * 6;
    ctx.moveTo(x + f.r, f.y); ctx.arc(x, f.y, f.r, 0, TAU);
  }
  ctx.fill();
  if (night) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgb(8 20 38 / ${night * 0.72})`;
    ctx.fillRect(0, 0, W, H);
  }
}

/* ---------- Harakat ---------- */

const STOP = Symbol('stop');
function tween(ms, step) {
  const id = run;
  return new Promise((resolve, reject) => tasks.push({ id, ms, time: 0, step, resolve, reject }));
}
const pause = ms => tween(ms, () => {});

async function walk(points) {
  man.visible = true;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i];
    const length = Math.hypot(bx - ax, by - ay);
    if (!length) continue;
    man.face = bx < ax ? -1 : 1;
    man.slope = by < ay ? 1 : by > ay ? -1 : 0;
    const first = i === 1, last = i === points.length - 1, speed = man.slope ? 122 : 135;
    let before = 0;
    await tween(length / speed * 1000, t => {
      man.phase += (t - before) * length / (man.slope ? 54 : 68) * TAU;
      before = t;
      man.x = mix(ax, bx, t);
      man.y = mix(ay, by, t);
      man.stride = Math.min(1, first ? t * length / 10 : 1, last ? (1 - t) * length / 10 : 1);
    });
  }
  man.stride = 0;
  man.slope = 0;
}

// Bir qavatdan ikkinchisigacha zina orqali yo'l
function stairs(from, to) {
  const points = [[STAIR_X, floorY(from)]], step = Math.sign(to - from);
  for (let f = from; f !== to; f += step) points.push([TURN_X, (floorY(f) + floorY(f + step)) / 2], [STAIR_X, floorY(f + step)]);
  return points;
}
const say = text => write($('sahna-gap'), text);
function mark(floor) {
  lit = floor;
  for (const b of document.querySelectorAll('#qavatlar button')) b.setAttribute('aria-pressed', String(Number(b.dataset.qavat) === floor));
}

async function take(floor) {
  man.face = -1;
  const knot = { x: DOOR_X, y: floorY(floor) - MAN * 33 };
  await tween(330, t => { man.bend = smooth(t); man.reach = { x: mix(man.x - 6, knot.x, smooth(t)), y: mix(man.y - 24, knot.y, smooth(t)) }; });
  doors.delete(floor);
  bag.count++;
  say(`${floor}-qavatdan oldi`);
  await tween(330, t => { man.bend = 1 - smooth(t); man.reach = { x: mix(knot.x, man.x - 5, smooth(t)), y: mix(knot.y, man.y - 24, smooth(t)) }; });
  man.reach = null;
}

async function throwBags() {
  man.face = 1;
  say('Moshinaga soldi');
  const mouth = { x: PARK + 15, y: ROAD - 60 };
  while (bag.count) {
    const rest = { x: man.x + 3, y: man.y - 25 };
    await tween(170, t => { man.reach = { x: rest.x - 9 * smooth(t), y: rest.y }; bag.swing = 0.35 * smooth(t); });
    await tween(170, t => { man.reach = { x: mix(rest.x - 9, man.x + 14, smooth(t)), y: mix(rest.y, man.y - 38, smooth(t)) }; bag.swing = mix(0.35, -0.7, smooth(t)); });
    const from = { ...man.hand }, flying = { ...from, turn: -0.7 };
    bag.count--;
    thrown.push(flying);
    tween(330, t => {
      flying.x = mix(from.x, mouth.x, t);
      flying.y = mix(from.y, mouth.y, t) - Math.sin(t * Math.PI) * 13;
      flying.turn = -0.7 - t * 0.9;
      if (t === 1) thrown.splice(thrown.indexOf(flying), 1);
    }).catch(() => {}); // boshqa qavat bosilsa, bu harakat ham to'xtaydi
  }
  man.reach = null;
  bag.swing = 0;
  await pause(380);
}

// first: odam tanlagan qavat, xodim avval o'sha yerga chiqadi
async function visit(first, visitNumber) {
  for (let f = 1; f <= TOP; f++) doors.add(f);
  Object.assign(man, { visible: false, bend: 0, reach: null });
  bag.count = bag.swing = thrown.length = 0;
  mark(first);
  say(visitNumber > 1 ? "2 kun o'tdi, yana keldik" : 'Keldik');
  await tween(2300, t => {
    const x = mix(-240, PARK, 1 - (1 - t) ** 2.2);
    truck.wheel += (x - truck.x) / 13;
    truck.bounce = Math.sin(t * 45) * 0.7 * (1 - t);
    truck.x = x;
  });
  say(`Xodim ${first}-qavatga chiqyapti`);
  await walk([[PARK + 120, GROUND], ...stairs(1, first), [HALL_X, floorY(first)]]);
  await take(first);
  // Keyin eng tepadan pastga qarab qolgan qavatlardan yig'adi.
  let at = first;
  for (let f = TOP; f >= 1; f--) {
    if (!doors.has(f)) continue;
    mark(f);
    await walk([[HALL_X, floorY(at)], ...stairs(at, f), [HALL_X, floorY(f)]]);
    await take(f);
    at = f;
  }
  lit = 0;
  await walk([[HALL_X, floorY(at)], ...stairs(at, 1), [PARK - 20, GROUND + 10]]);
  await throwBags();
  await walk([[man.x, man.y], [PARK + 24, GROUND + 6], [PARK + 150, GROUND + 6]]);
  man.visible = false;
  mark(0);
  say('Har 2 kunda yana kelamiz');
  await tween(2300, t => {
    const x = PARK + 420 * t ** 2.2;
    truck.wheel += (x - truck.x) / 13;
    truck.bounce = Math.sin(t * 50) * 0.7 * t;
    truck.x = x;
  });
  // Kun o'tadi
  await tween(1300, t => { night = Math.sin(t * Math.PI); if (t > 0.5) { truck.x = -260; for (let f = 1; f <= TOP; f++) doors.add(f); } });
  night = 0;
}

async function loop(first) {
  tasks = [];
  const id = ++run;
  night = 0;
  truck.x = -260;
  try {
    for (let n = 1; ; n++) await visit(n === 1 && first || TOP, n);
  } catch (e) { if (e !== STOP || id === run) throw e; }
}

function update(dt) {
  let left = dt * 1000;
  // Bitta kadrda qisqa harakat tugasa, keyingisi keyingi kadrda boshlanadi.
  for (const task of [...tasks]) {
    if (task.id !== run) { tasks.splice(tasks.indexOf(task), 1); task.reject(STOP); continue; }
    task.time += left;
    const t = Math.min(1, task.time / task.ms);
    task.step(t);
    if (t === 1) { tasks.splice(tasks.indexOf(task), 1); task.resolve(); }
  }
}

async function load(name) {
  const image = new Image();
  image.src = name;
  await image.decode();
  return image;
}
// Rasm ekran nuqtalariga teng o'lchamda chiziladi, shuning uchun qayta kattalashtirilib xiralashmaydi.
function paint(image, w, h, scale) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const g = c.getContext('2d');
  g.drawImage(image, 0, 0, c.width, c.height);
  g.scale(scale, scale);
  return [c, g];
}
let images;
function paintArt() {
  const scale = canvas.height / WORLD_H;
  const [house] = paint(images[0], WORLD_W, WORLD_H, scale), [truck, g] = paint(images[1], 220, 110, scale);
  g.font = '700 13.5px Unbounded, sans-serif';
  g.textAlign = 'center';
  g.fillStyle = '#d6ff6a';
  g.fillText('EKO', 91, 44);
  g.fillStyle = '#fff';
  g.fillText('SERVIS', 91, 60);
  art = { house, truck };
}

let visible = false, last = 0, started = false;
let wanted = 0; // rasm yuklanguncha bosilgan qavat
function frame(now) {
  if (!visible) { last = 0; return; }
  requestAnimationFrame(frame);
  if (document.getElementById('intro')) return;
  if (last && now - last < 30) return; // 30 kadr yetarli, quvvat tejaladi
  const dt = last ? Math.min(0.06, (now - last) / 1000) : 0;
  last = now;
  update(dt);
  render(dt);
}

function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 3);
  const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
  if (!w || (canvas.width === w && canvas.height === h)) return;
  canvas.width = w;
  canvas.height = h;
  if (images) { paintArt(); render(0); }
}

async function start() {
  started = true;
  await document.fonts.ready;
  images = await Promise.all([load(canvas.dataset.uy), load(canvas.dataset.moshina)]);
  resize();
  paintArt();
  if (calm) {
    Object.assign(man, { visible: true, x: 292, y: floorY(3), face: -1 });
    for (let f = 1; f <= TOP; f++) doors.add(f);
    truck.x = PARK;
    lit = 3;
    say('Xodim eshigingizgacha chiqadi');
    render(0);
    return;
  }
  if (!run) loop(wanted);
  requestAnimationFrame(frame);
}

$('qavatlar').addEventListener('click', event => {
  const floor = Number(event.target.dataset?.qavat);
  if (!floor) return;
  if (!art) {
    wanted = floor;
    for (const b of document.querySelectorAll('#qavatlar button')) b.setAttribute('aria-pressed', String(b === event.target));
    return;
  }
  if (calm) { man.y = floorY(floor); mark(floor); render(0); return; }
  loop(floor);
});
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry]) => {
  const was = visible;
  visible = entry.isIntersecting;
  if (!visible || was) return;
  if (!started) start();
  else if (art && !calm) requestAnimationFrame(frame);
}, { rootMargin: '80px' }).observe(canvas);
