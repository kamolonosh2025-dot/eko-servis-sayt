import { API_URL } from './config.js?v=261223121649';
import { t, write } from './til.js?v=261223121649';

export const $ = id => document.getElementById(id);

// Kirish tugaguncha og'ir ishlar kutib turadi, logotip silliq yig'iladi.
export const introDone = new Promise(resolve => {
  if ($('intro')) document.addEventListener('kirish-tugadi', resolve, { once: true });
  else resolve();
});

export function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

export const formatPhone = tel => tel.replace(/\D/g, '').replace(/^(\d{3})(\d\d)(\d{3})(\d\d)(\d\d)$/, '+$1 $2 $3 $4 $5');

export const DEMO = !API_URL;
const TOKEN = 'eko-kalit';
let memory = null;
const token = {
  get() { try { return localStorage.getItem(TOKEN) ?? memory; } catch { return memory; } },
  set(value) { memory = value; try { localStorage.setItem(TOKEN, value); } catch { /* yopiq oynada faqat shu safar ishlaydi */ } },
};

// parol faqat mas'ul so'rovlarida yuboriladi.
export async function api(amal, body = {}, parol) {
  if (DEMO) return (await import('./demo.js?v=261223121649')).demo(amal, body);
  if (amal === 'men' && !token.get()) throw { status: 401 };
  let answer;
  try {
    // Content-Type berilmaydi: Apps Script brauzerning oldindan yuboradigan OPTIONS so'roviga javob bermaydi.
    const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify({ amal, body, parol, kalit: token.get() }) });
    answer = await res.json();
  } catch {
    throw { status: 0, xato: "Serverga ulanib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring." };
  }
  if (answer.xato) throw answer;
  if (answer.data.kalit) token.set(answer.data.kalit);
  return answer.data;
}

export function setError(id, message) {
  write($('e-' + id), message);
  $(id)?.setAttribute('aria-invalid', String(!!message));
}

// fields: serverdagi maydon nomi -> sahifadagi input id
export function bindForm(name, fields, submit) {
  const form = $('f-' + name);
  const button = form.querySelector('button');
  for (const id of Object.values(fields)) $(id).addEventListener('input', () => setError(id, ''));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    for (const id of Object.values(fields)) setError(id, '');
    setError(name, '');
    button.disabled = true;
    const label = button.firstChild;
    button.replaceChildren(t('Kuting...'));
    try {
      await submit(Object.fromEntries(Object.entries(fields).map(([key, id]) => [key, $(id).value])));
    } catch (e) {
      const id = fields[e.maydon];
      if (id) { setError(id, e.xato); $(id).focus(); }
      else setError(name, e.xato ?? 'Xatolik yuz berdi.');
    } finally {
      button.disabled = false;
      button.replaceChildren(label);
    }
  });
  return form;
}

if ($('sinov')) $('sinov').hidden = !DEMO;

// Yangi versiya chiqqan bo'lsa, sahifa o'zi yangilanadi. Odam biror narsa yozayotgan bo'lsa, xalaqit bermaydi.
const VERSION = document.documentElement.dataset.versiya;
async function refresh() {
  try {
    const { versiya } = await (await fetch('versiya.json?' + Date.now(), { cache: 'no-store' })).json();
    const busy = [...document.querySelectorAll('input,textarea')].some(input => input.value);
    if (!versiya || versiya === VERSION || busy || sessionStorage.getItem('eko-versiya') === versiya) return;
    sessionStorage.setItem('eko-versiya', versiya); // bitta versiya uchun faqat bir marta
    await fetch(location.pathname, { cache: 'reload' }); // brauzerdagi eski nusxa almashtiriladi
    location.reload();
  } catch { /* internet yo'q yoki xotira yopiq */ }
}
if (VERSION) {
  refresh();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(() => { if (!document.hidden) refresh(); }, 60000);
}

// Rasm va shriftlar telefonda saqlanadi, keyingi safar sayt tezroq ochiladi.
if (navigator.serviceWorker) {
  navigator.serviceWorker.addEventListener('message', event => event.ports[0]?.postMessage(VERSION));
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Aniqligi yuqori ekranlarda logotipning katta nusxasi qo'yiladi. U kirish tugagach yuklanadi, sahifa ochilishini sekinlatmaydi.
const logos = new IntersectionObserver(async entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    logos.unobserve(target);
    if (target.offsetWidth * devicePixelRatio * 1.07 <= target.naturalWidth && target.complete) continue;
    await introDone;
    await new Promise(resolve => setTimeout(resolve, 1200));
    const big = new Image();
    big.src = target.dataset.katta;
    big.decode().then(() => { target.src = big.src; }, () => {}); // yuklanmasa, avvalgisi qoladi
  }
});
for (const image of document.querySelectorAll('img[data-katta]')) logos.observe(image);
