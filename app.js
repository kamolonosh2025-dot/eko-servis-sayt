import { $, DEMO, api, bindForm, el, formatPhone, introDone } from './common.js?v=261223121649';
import { NARX } from './config.js?v=261223121649';
import { dayMonth, dayName, t, uzbek, weekday, write } from './til.js?v=261223121649';

const VIEWS = ['bosh', 'royxat', 'tanishuv'];
const SECTIONS = [
  ['haqida', 'Eko servis haqida', 'Maishiy chiqindini eshigingiz oldidan olib ketamiz.'],
  ['tartib', 'Olib ketish tartibi', "Har 2 kunda maxsus xodimlar belgilangan soatda kelib, chiqindini eshigingiz oldidan o'zlari olib ketadi. Qaysi qavatda turishingizdan qat'i nazar, chiqib olishadi."],
  ['tayyorlash', 'Chiqindini tayyorlash', ''],
  ['tolov', "To'lov va aloqa", 'Xizmat narxi: bir oyga'],
];

// Oxirgi ma'lumot telefonda saqlanadi: sahifa darhol ochiladi, jadvaldan yangisi keyin keladi.
const SAVED = 'eko-saqlangan';
let saved = {};
if (!DEMO) try { saved = JSON.parse(localStorage.getItem(SAVED)) ?? {}; } catch { /* xotira yopiq */ }
let me = saved.me ?? null;
let info = saved.info ?? {};
let changed = false; // odam jadvaldan javob kelguncha biror narsa qildimi

function save() {
  if (!DEMO) try { localStorage.setItem(SAVED, JSON.stringify({ me: me && { ...me, kalit: undefined }, info })); } catch { /* xotira yopiq */ }
}

const DAY = 864e5;
const todayMs = () => Math.floor((Date.now() + 5 * 3600e3) / DAY) * DAY;
// Saqlangan kunlar eskirgan bo'lsa, 2 kunlik qadam bilan bugungacha suriladi.
function days() {
  let first = Date.parse(me.kunlar[0]);
  while (first < todayMs()) first += 2 * DAY;
  return [0, 2, 4, 6].map(k => new Date(first + k * DAY).toISOString().slice(0, 10));
}
function nextText() {
  const [first] = days();
  const d = new Date(first);
  return `${t('Keyingi olib ketish:')} ${dayName(d, (d - todayMs()) / DAY)}, ${dayMonth(d)}`;
}

function dayCard(iso) {
  const d = new Date(iso + 'T00:00:00Z');
  const li = el('li', '', dayMonth(d));
  li.append(el('span', '', weekday(d)));
  return li;
}

const price = () => NARX.replace("so'm", t("so'm"));
function sectionRow([key, title, base]) {
  const row = el('div', 't');
  const content = el('div');
  content.append(el('h3', '', t(title)));
  for (const text of [key === 'tolov' ? `${t(base)} ${price()}.` : t(base), info[key], key === 'tolov' && info.telefon && t('Telefon:') + ' ' + formatPhone(info.telefon)]) {
    if (text) content.append(el('p', 'pre', text));
  }
  row.append(content);
  if (me?.oqilgan.includes(key)) row.append(el('span', 'done', t("✓ O'qildi")));
  else if (me) {
    const button = el('button', 'alt', t("O'qib chiqdim"));
    button.type = 'button';
    button.setAttribute('aria-label', t(title) + ': ' + t("O'qib chiqdim"));
    button.onclick = async () => {
      // Belgi darhol qo'yiladi, jadvalga keyin yoziladi.
      changed = true;
      me.oqilgan.push(key);
      draw();
      ($('tl').querySelector('button') ?? $('th')).focus();
      try {
        await api('oqildi', { bolim: key });
        save();
      } catch (e) {
        if (e.status === 401) { me = null; save(); go('royxat'); return; }
        me.oqilgan = me.oqilgan.filter(k => k !== key);
        draw();
        $('tp').textContent = t(e.xato);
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
  $('nav-tan').textContent = t(me ? 'Mening sahifam' : 'Tanishuv');
  drawPanel();
  $('narx-hop').href = me ? '#tanishuv' : '#royxat';
  $('narx-hop').textContent = t(me ? "Olib ketish kunlarini ko'rish" : "Hop, ro'yxatdan o'taman");
  for (const button of document.querySelectorAll('[data-cta]')) {
    button.href = me ? '#tanishuv' : '#royxat';
    button.textContent = t(me ? "Olib ketish kunlarini ko'rish" : "Ro'yxatdan o'tish");
  }

  const visible = SECTIONS.filter(([key, , base]) => base || info[key] || (key === 'tolov' && info.telefon));
  $('th').textContent = me ? t('Xush kelibsiz,') + ' ' + me.ism : t('Eko servis bilan tanishuv');
  $('jad').hidden = $('jarayon').hidden = !me;
  $('t-royxat').hidden = !!me;
  $('keyingi-bosh').hidden = !me;
  if (me) {
    const read = visible.filter(([key]) => me.oqilgan.includes(key)).length;
    $('kun').replaceChildren(...days().map(dayCard));
    $('keyingi').textContent = $('keyingi-bosh').textContent = nextText();
    // Google kalendar: har 2 kunda takrorlanadigan eslatma.
    const day = days()[0].replaceAll('-', '');
    const after = new Date(Date.parse(days()[0]) + DAY).toISOString().slice(0, 10).replaceAll('-', '');
    if ($('eslatma')) $('eslatma').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: t('Eko-Servis: chiqindi olib ketiladi'), dates: day + '/' + after, recur: 'RRULE:FREQ=DAILY;INTERVAL=2' });
    $('joy').textContent = t('Manzil:') + ' ' + t(me.hudud) + ', ' + me.manzil;
    $('tp').textContent = t(`Bo'limlar soni ${visible.length}, o'qildi`) + ': ' + read;
    $('tb').style.width = (read / visible.length) * 100 + '%';
  }
  $('tl').replaceChildren(...visible.map(sectionRow));

  $('aloqa').hidden = !info.telefon;
  if (info.telefon) {
    const link = el('a', '', formatPhone(info.telefon));
    link.href = 'tel:' + formatPhone(info.telefon).replaceAll(' ', '');
    $('aloqa').replaceChildren(t('Aloqa:') + ' ', link);
  }
}

function go(view) {
  history.pushState(null, '', '#' + view);
  draw();
  scrollTo(0, 0);
}
function scroll() {
  if (location.hash === '#ishonch') $('ishonch').scrollIntoView();
  else scrollTo(0, 0);
}
addEventListener('hashchange', () => { draw(); scroll(); });
// Shu bo'lim ochiq turganda tugma qayta bosilsa ham ishlaydi.
for (const link of document.querySelectorAll('a[href="#ishonch"]')) link.addEventListener('click', () => { if (location.hash === '#ishonch') scroll(); });

// Telefondagi pastki panel: tepadagi tugma ham, telefon raqamlari ham ko'rinmay turganda chiqadi.
const inSight = new Map([[$('cta'), true], [$('ishonch'), false]]);
const watcher = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) inSight.set(target, isIntersecting);
  drawPanel();
});
function drawPanel() { $('panel').inert = $('v-bosh').hidden || [...inSight.values()].includes(true); }
for (const target of inSight.keys()) watcher.observe(target);

const DISTRICTS = [...document.querySelectorAll('.tumanlar button')].map(button => button.value);
const signUp = bindForm('royxat', { ism: 'ism', tel: 'tel', hudud: 'hudud', manzil: 'manzil' }, async values => {
  values.hudud = uzbek(values.hudud, DISTRICTS); // jadvalda tuman nomi doim bir xil yoziladi
  me = await api('royxat', values);
  changed = true;
  save();
  signUp.reset();
  go('tanishuv');
});

// To'ldirilgan katak yashil belgi oladi, tepada nechtasi tayyorligi ko'rinadi.
const READY = { ism: v => v.trim().length > 2, tel: v => /^(998)?\d{9}$/.test(v.replace(/\D/g, '')), hudud: v => v.trim().length > 2, manzil: v => v.trim().length > 2 };
function progress() {
  let count = 0;
  for (const [id, ready] of Object.entries(READY)) {
    const ok = ready($(id).value);
    $(id).parentElement.classList.toggle('tayyor', ok);
    count += ok;
  }
  document.querySelectorAll('.qadamlar i').forEach((bar, i) => bar.classList.toggle('bor', i < count));
  $('f-royxat').classList.toggle('hammasi', count === 4);
  write($('tayyor-soni'), ["4 ta katakni to'ldirasiz, xolos", "Zo'r, yana 3 ta qoldi", 'Yarmi tayyor, yana 2 ta', 'Oxirgi bitta katak qoldi', 'Hammasi tayyor, endi tugmani bosing'][count]);
}
signUp.addEventListener('input', progress);
signUp.addEventListener('reset', () => setTimeout(progress));

// Raqam yozilayotganda +998 90 123 45 67 ko'rinishiga keladi.
$('tel').addEventListener('input', event => {
  const input = event.target;
  if (event.inputType?.startsWith('delete') || input.selectionStart !== input.value.length) return;
  let digits = input.value.replace(/\D/g, '');
  if (input.value.trim().startsWith('+') && '998'.startsWith(digits)) return;
  if (digits.startsWith('998')) digits = digits.slice(3);
  if (digits.length > 9) return;
  const [, a, b, c, d] = digits.match(/^(\d{0,2})(\d{0,3})(\d{0,2})(\d{0,2})$/);
  input.value = ['+998', a, b, c, d].filter(Boolean).join(' ');
});

$('ulash').onclick = async () => {
  const url = new URL('.', location.href).href;
  try {
    if (navigator.share) await navigator.share({ title: 'Eko-Servis', text: t("Chiqindini har 2 kunda eshik oldidan olib ketishadi. Ro'yxatdan o'ting:"), url });
    else { await navigator.clipboard.writeText(url); write($('ulash'), 'Havola nusxalandi'); }
  } catch { /* odam ulashishni bekor qildi */ }
};

// Tuman: bosilganda Toshkent shahridagi hamma tuman ro'yxati ochiladi, klaviatura chiqmaydi.
const districts = $('tumanlar');
function openDistricts() {
  if (districts.open) return;
  for (const button of districts.querySelectorAll('.tumanlar button')) button.setAttribute('aria-pressed', String(button.value === uzbek($('hudud').value, DISTRICTS)));
  $('hudud').setAttribute('aria-expanded', 'true');
  districts.showModal();
  (districts.querySelector('[aria-pressed=true]') ?? districts.querySelector('.tumanlar button')).focus({ preventScroll: true });
}
$('hudud').addEventListener('click', openDistricts);
$('hudud').addEventListener('keydown', event => {
  if (['Enter', ' ', 'ArrowDown'].includes(event.key)) { event.preventDefault(); openDistricts(); }
});
districts.addEventListener('close', () => $('hudud').setAttribute('aria-expanded', 'false'));
districts.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button && event.target !== districts) return; // ro'yxat orasidagi bo'sh joy
  districts.close();
  if (!button?.value) return;
  $('hudud').value = t(button.value);
  $('hudud').dispatchEvent(new Event('input', { bubbles: true }));
  if (!$('manzil').value) $('manzil').focus();
});

// Til almashsa: yozilgan ma'lumot joyida qoladi, faqat tuman nomi tarjima bo'ladi.
document.addEventListener('til', () => {
  if ($('hudud').value) $('hudud').value = t(uzbek($('hudud').value, DISTRICTS));
  draw();
});

progress();
// Sahifa darhol chiqadi, jadvaldagi ma'lumot kelganda yangilanadi.
draw();
if (location.hash === '#ishonch') scroll();
const [meResult, infoResult] = await Promise.allSettled([api('men'), api('sozlama')]);
await introDone;
if (infoResult.status === 'fulfilled') info = infoResult.value;
// Javob kelguncha odam ro'yxatdan o'tgan yoki bo'limni o'qigan bo'lsa, uniki qoladi.
if (!changed) {
  if (meResult.status === 'fulfilled') me = meResult.value;
  else if (meResult.reason.status === 401) me = null;
}
save();
draw();
