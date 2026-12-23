import { $, api, bindForm, el, formatPhone } from './common.js';

const VIEWS = ['bosh', 'royxat', 'tanishuv'];
const SECTIONS = [
  ['haqida', 'Eko servis haqida', 'Maishiy chiqindini eshigingiz oldidan olib ketamiz.'],
  ['tartib', 'Olib ketish tartibi', "Har 2 kunda maxsus xodimlar belgilangan soatda kelib, chiqindini eshigingiz oldidan o'zlari olib ketadi. Qaysi qavatda turishingizdan qat'i nazar, chiqib olishadi."],
  ['tayyorlash', 'Chiqindini tayyorlash', ''],
  ['tolov', "To'lov va aloqa", ''],
];
const WEEKDAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

let me = null;
let info = {};

function dayCard(iso) {
  const d = new Date(iso + 'T00:00:00Z');
  const li = el('li', '', d.getUTCDate() + '-' + MONTHS[d.getUTCMonth()]);
  li.append(el('span', '', WEEKDAYS[d.getUTCDay()]));
  return li;
}

function sectionRow([key, title, base]) {
  const row = el('div', 't');
  const content = el('div');
  content.append(el('h3', '', title));
  for (const text of [base, info[key], key === 'tolov' && info.telefon && 'Telefon: ' + formatPhone(info.telefon)]) {
    if (text) content.append(el('p', 'pre', text));
  }
  row.append(content);
  if (me?.oqilgan.includes(key)) row.append(el('span', 'done', "✓ O'qildi"));
  else if (me) {
    const button = el('button', 'alt', "O'qib chiqdim");
    button.type = 'button';
    button.setAttribute('aria-label', title + ": o'qib chiqdim");
    button.onclick = async () => {
      button.disabled = true;
      try {
        me = await api('oqildi', { bolim: key });
        draw();
        ($('tl').querySelector('button') ?? $('th')).focus();
      } catch (e) {
        if (e.status === 401) { me = null; go('royxat'); return; }
        button.disabled = false;
        $('tp').textContent = e.xato;
      }
    };
    row.append(button);
  }
  return row;
}

function draw() {
  let view = location.hash.slice(1);
  if (me && view === 'royxat') { view = 'tanishuv'; history.replaceState(null, '', '#tanishuv'); }
  if (!VIEWS.includes(view)) view = 'bosh';
  for (const v of VIEWS) $('v-' + v).hidden = v !== view;
  for (const a of document.querySelectorAll('nav a')) {
    if (a.getAttribute('href') === '#' + view) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  for (const a of document.querySelectorAll('.guest')) a.hidden = !!me;
  $('nav-tan').textContent = me ? 'Mening sahifam' : 'Tanishuv';
  $('cta').href = me ? '#tanishuv' : '#royxat';
  $('cta').textContent = me ? "Olib ketish kunlarini ko'rish" : "Ro'yxatdan o'tish";

  const visible = SECTIONS.filter(([key, , base]) => base || info[key] || (key === 'tolov' && info.telefon));
  $('th').textContent = me ? 'Xush kelibsiz, ' + me.ism : 'Eko servis bilan tanishuv';
  $('jad').hidden = $('jarayon').hidden = !me;
  $('t-royxat').hidden = !!me;
  if (me) {
    const read = visible.filter(([key]) => me.oqilgan.includes(key)).length;
    $('kun').replaceChildren(...me.kunlar.map(dayCard));
    $('joy').textContent = 'Manzil: ' + me.hudud + ', ' + me.manzil;
    $('tp').textContent = visible.length + " bo'limdan " + read + " tasi o'qildi.";
    $('tb').style.width = (read / visible.length) * 100 + '%';
  }
  $('tl').replaceChildren(...visible.map(sectionRow));

  $('aloqa').hidden = !info.telefon;
  if (info.telefon) {
    const link = el('a', '', formatPhone(info.telefon));
    link.href = 'tel:' + formatPhone(info.telefon).replaceAll(' ', '');
    $('aloqa').replaceChildren('Aloqa: ', link);
  }
}

function go(view) {
  history.pushState(null, '', '#' + view);
  draw();
  scrollTo(0, 0);
}
addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });

const signUp = bindForm('royxat', { ism: 'ism', tel: 'tel', hudud: 'hudud', manzil: 'manzil' }, async values => {
  me = await api('royxat', values);
  signUp.reset();
  go('tanishuv');
});

// Sahifa darhol chiqadi, jadvaldagi ma'lumot kelganda yangilanadi.
draw();
const [meResult, infoResult] = await Promise.allSettled([api('men'), api('sozlama')]);
if (infoResult.status === 'fulfilled') info = infoResult.value;
// Javob kelguncha odam ro'yxatdan o'tib bo'lgan bo'lishi mumkin.
if (meResult.status === 'fulfilled') me ??= meResult.value;
draw();
