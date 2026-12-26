'use strict';
document.documentElement.classList.add('js');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const nav = $('#nav'), menuBtn = $('#menuBtn');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.tagName === 'A') setMenu(false); });

const themeBtn = $('#themeBtn');
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeBtn.setAttribute('aria-pressed', dark);
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (_) {}
}
let saved = null;
try { saved = localStorage.getItem('theme'); } catch (_) {}
setTheme(saved ? saved === 'dark' : true);
themeBtn.addEventListener('click', () => setTheme(document.documentElement.dataset.theme !== 'dark'));

const lb = $('#lightbox');
$$('.shot').forEach(s => s.addEventListener('click', () => {
  const img = $('img', s);
  $('#lbImg').src = img.src;
  $('#lbImg').alt = img.alt;
  $('#lbCap').textContent = s.dataset.cap;
  lb.showModal();
}));
$('#lbClose').addEventListener('click', () => lb.close());
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });

$$('.faq-item button').forEach(btn => btn.addEventListener('click', () => {
  const open = btn.getAttribute('aria-expanded') === 'true';
  btn.setAttribute('aria-expanded', !open);
  $('#' + btn.getAttribute('aria-controls')).hidden = open;
}));

const toast = $('#toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}
const rules = {
  nama: v => v.trim().length >= 3 || 'Nama minimal 3 karakter.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Masukkan email yang valid, contoh: nama@email.com.',
  pesan: v => v.trim().length >= 10 || 'Pesan minimal 10 karakter.'
};
function check(field) {
  const result = rules[field.name](field.value);
  const ok = result === true;
  field.classList.toggle('invalid', !ok);
  field.setAttribute('aria-invalid', !ok);
  $(`.err[data-for="${field.name}"]`).textContent = ok ? '' : result;
  return ok;
}
const form = $('#form');
$$('input, textarea', form).forEach(f => f.addEventListener('blur', () => check(f)));
form.addEventListener('submit', e => {
  e.preventDefault();
  const fields = $$('input, textarea', form);
  const valid = fields.map(check).every(Boolean);
  if (!valid) {
    fields.filter(f => f.classList.contains('invalid')).forEach(f => {
      f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
    });
    fields.find(f => f.classList.contains('invalid')).focus();
    return;
  }
  const name = form.nama.value.trim().split(' ')[0];
  form.reset();
  showToast(`Terima kasih, ${name}. Pesanmu sudah terkirim.`);
});

const links = $$('nav a');
const spy = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.hash === '#' + en.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => spy.observe(s));

$('#year').textContent = new Date().getFullYear();

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealEls = $$('main h2, .biodata div, .features article, .card, .shot, blockquote, .faq-item, .contact, .ticket');
revealEls.forEach(el => {
  el.classList.add('reveal');
  const i = [...el.parentElement.children].indexOf(el);
  el.style.transitionDelay = Math.min(i * 80, 400) + 'ms';
});
const revealObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  en.target.classList.add('in');
  setTimeout(() => { en.target.style.transitionDelay = ''; }, 1000);
  revealObs.unobserve(en.target);
}), { threshold: 0.12 });
revealEls.forEach(el => revealObs.observe(el));

function countUp(el) {
  const target = Number(el.dataset.target);
  if (reduceMotion) { el.textContent = target; return; }
  const start = performance.now(), dur = 1200;
  (function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}
const counters = $$('.stats dd').filter(el => /^\d+$/.test(el.textContent.trim()));
counters.forEach(el => { el.dataset.target = el.textContent.trim(); el.textContent = '0'; });
const countObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { countUp(en.target); countObs.unobserve(en.target); }
}), { threshold: 0.6 });
counters.forEach(el => countObs.observe(el));
