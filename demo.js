// Sinov rejimi: Google jadval ulanmaguncha uning o'rnida shu kod javob beradi.
const DAY = 864e5;
const KEY = 'eko-demo';
const today = () => Math.floor((Date.now() + 5 * 3600e3) / DAY);
const sample = (id, ism, tel, hudud, manzil, group) => ({ id, ism, tel, hudud, manzil, group, oqilgan: [] });

let db;
try { db = JSON.parse(localStorage.getItem(KEY)); } catch { /* xotira yopiq bo'lsa, yangidan boshlanadi */ }
db ??= { next: 4, me: null, settings: {}, people: [
  sample(3, 'Dilnoza Karimova', '998905550112', 'Yunusobod', '4-mavze, 12-uy, 35-xonadon', today() % 2),
  sample(2, 'Jasur Aliyev', '998915550147', 'Chilonzor', '9-mavze, 7-uy, 18-xonadon', (today() + 1) % 2),
  sample(1, 'Malika Tosheva', '998935550163', 'Sergeli', '2-mavze, 21-uy, 4-xonadon', today() % 2),
] };

const wait = p => (today() % 2 === p.group ? 0 : 1);
const phone = raw => { let d = String(raw).replace(/\D/g, ''); if (d.length === 9) d = '998' + d; return /^998\d{9}$/.test(d) ? d : null; };
const bad = (status, xato, maydon) => { throw { status, xato, maydon }; };
const PHONE = "Raqamni to'liq yozing, masalan +998 90 123 45 67.";
const view = p => ({ ...p, kunlar: [0, 2, 4, 6].map(k => new Date((today() + wait(p) + k) * DAY).toISOString().slice(0, 10)) });

const actions = {
  sozlama: () => ({ haqida: '', tartib: '', tayyorlash: '', tolov: '', telefon: '', ...db.settings }),
  men: () => view(db.people.find(p => p.id === db.me) ?? bad(401, "Avval ro'yxatdan o'ting.")),
  royxat(b) {
    if (b.ism.trim().length < 2) bad(400, 'Ism va familiyangizni yozing.', 'ism');
    const tel = phone(b.tel) ?? bad(400, PHONE, 'tel');
    if (!b.hudud.trim()) bad(400, 'Tumanni yozing.', 'hudud');
    if (!b.manzil.trim()) bad(400, "Ko'cha, uy, qavat va xonadonni yozing.", 'manzil');
    if (db.people.some(p => p.tel === tel)) bad(409, "Bu raqam allaqachon ro'yxatdan o'tgan. Telefoningizni almashtirgan bo'lsangiz, Eko servisga murojaat qiling.", 'tel');
    const p = sample(db.next++, b.ism.trim(), tel, b.hudud.trim(), b.manzil.trim(), (today() + 1) % 2);
    db.people.unshift(p);
    db.me = p.id;
    return view(p);
  },
  oqildi(b) { db.people.find(p => p.id === db.me).oqilgan.push(b.bolim); return actions.men(); },
  'masul/mijozlar': () => db.people.map(p => ({ ...p, keyin: wait(p) })),
  'masul/kun'(b) { const p = db.people.find(x => x.id === b.id); p.group = 1 - p.group; return {}; },
  'masul/ochirish'(b) { db.people = db.people.filter(p => p.id !== b.id); return {}; },
  'masul/sozlama'(b) {
    if (b.telefon && !phone(b.telefon)) bad(400, PHONE, 'telefon');
    db.settings = { ...b, telefon: phone(b.telefon) ?? '' };
    return db.settings;
  },
};

export function demo(action, body) {
  const result = actions[action](body);
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* saqlab bo'lmasa ham sahifa ishlayveradi */ }
  return structuredClone(result);
}
