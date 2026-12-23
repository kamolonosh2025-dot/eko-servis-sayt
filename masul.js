import { $, DEMO, api, bindForm, el, formatPhone, setError } from './common.js?v=261223115639';
import { t, write } from './til.js?v=261223115639';

const SETTINGS = ['haqida', 'tartib', 'tayyorlash', 'tolov', 'telefon'];
let customers = [];
let parol = sessionStorage.getItem('eko-parol') ?? '';
// Parol yozilguncha skript uyg'onib, sozlamalar tayyor turadi.
let info = api('sozlama');
info.catch(() => {});
const call = (action, body) => api('masul/' + action, body, parol);

function show(view) {
  $('v-kirish').hidden = view !== 'kirish';
  $('v-panel').hidden = view !== 'panel';
}

async function load() {
  customers = await call('mijozlar');
  setError('panel', '');
  drawList();
}

function onError(e) {
  if (e.status === 401) { parol = ''; sessionStorage.removeItem('eko-parol'); customers = []; $('ml').replaceChildren(); show('kirish'); } else setError('panel', e.xato);
}

function action(label, className, run) {
  const button = el('button', className, t(label));
  button.type = 'button';
  button.onclick = async () => {
    button.disabled = true;
    try { await run(button); } catch (e) { onError(e); }
    button.disabled = false;
  };
  return button;
}

function customerRow(c) {
  const row = el('div', 'row');
  const who = el('b', '', c.ism);
  const phone = el('a', '', formatPhone(c.tel));
  phone.href = 'tel:+' + c.tel;
  const small = el('small');
  small.append(phone);
  who.append(small);
  const where = el('span', '', c.manzil);
  where.append(el('small', '', t(c.hudud)));

  const actions = el('div', 'act');
  const move = action(c.keyin ? "Bugunga o'tkazish" : "Ertaga o'tkazish", 'alt', async () => { await call('kun', { id: c.id }); c.keyin = 1 - c.keyin; drawList(); });
  const remove = action("O'chirish", 'alt bad', async button => {
    // Tasodifiy bosishdan saqlash uchun o'chirish ikki bosishda bajariladi.
    if (!button.dataset.sure) {
      button.dataset.sure = '1';
      button.textContent = t("Ha, butunlay o'chirilsin");
      setTimeout(() => { delete button.dataset.sure; button.textContent = t("O'chirish"); }, 5000);
      return;
    }
    await call('ochirish', { id: c.id });
    customers = customers.filter(x => x !== c);
    drawList();
  });
  actions.append(move, remove);
  row.append(who, where, el('span', '', t(c.keyin ? 'Ertaga' : 'Bugun')), actions);
  return row;
}

function visible() {
  const q = $('q').value.trim().toLowerCase();
  const digits = q.replace(/[\s+()-]/g, '');
  const day = $('kf').value;
  return customers.filter(c => (day === '' || c.keyin === Number(day))
    && ([c.ism, c.hudud, c.manzil].join(' ').toLowerCase().includes(q) || (/^\d+$/.test(digits) && c.tel.includes(digits))));
}

function drawList() {
  const found = visible();
  const today = customers.filter(c => c.keyin === 0).length;
  $('mp').textContent = `${t('Jami manzil:')} ${customers.length}. ${t('Bugun:')} ${today}. ${t('Ertaga:')} ${customers.length - today}.`;
  $('ml').replaceChildren(...(found.length ? found.map(customerRow)
    : [el('p', 'hint', t(customers.length ? 'Hech kim topilmadi.' : "Hali hech kim ro'yxatdan o'tmagan."))]));
}

async function open() {
  const [, values] = await Promise.all([load(), info.catch(() => (info = api('sozlama')))]);
  for (const key of SETTINGS) $(key).value = key === 'telefon' ? formatPhone(values[key]) : values[key];
  show('panel');
}

const signIn = bindForm('kirish', { parol: 'parol' }, async values => {
  parol = values.parol;
  await open();
  sessionStorage.setItem('eko-parol', parol);
  signIn.reset();
});
const settings = bindForm('sozlama', Object.fromEntries(SETTINGS.map(k => [k, k])), async values => {
  try {
    info = Promise.resolve(await call('sozlama', values));
    write($('saqlandi'), 'Saqlandi.');
  } catch (e) {
    if (e.status === 401) onError(e);
    throw e;
  }
});
settings.addEventListener('input', () => { write($('saqlandi'), ''); });
// Ro'yxatni xodimlarga Telegram orqali yuborish uchun.
$('nusxa').onclick = async () => {
  const list = visible();
  const text = list.map((c, i) => `${i + 1}. ${c.hudud}, ${c.manzil}\n${c.ism}, ${formatPhone(c.tel)}`).join('\n\n');
  try {
    if (!list.length) throw 0;
    await navigator.clipboard.writeText(text);
    $('nusxalandi').textContent = `${t('Nusxalangan manzillar:')} ${list.length}`;
  } catch { $('nusxalandi').textContent = t(list.length ? "Nusxalab bo'lmadi." : "Ro'yxat bo'sh."); }
};
$('q').oninput = $('kf').onchange = drawList;
document.addEventListener('til', () => { if (!$('v-panel').hidden) { drawList(); $('nusxalandi').textContent = ''; } });
$('chiqish').onclick = () => onError({ status: 401 });

if (parol || DEMO) open().catch(e => { onError(e); show('kirish'); setError('kirish', e.status === 401 ? '' : e.xato); });
else show('kirish');
