'use strict';

// Начинки. price: грн за кг; якщо ціни немає, поставте null, і сайт покаже «ціна за запитом».
const FILLINGS = [
  { id: 'abrykos-vyshnia', name: 'Абрикос-вишня', price: 1050, parts: ['ванільний бісквіт', 'вишневе конфі', 'абрикосове конфі', 'ганаш на молочному шоколаді', 'ванільний чізкейк', 'вершково-сирний крем'] },
  { id: 'fistashka-malyna', name: 'Фісташка-малина', price: 1200, parts: ['фісташковий бісквіт з чізкейком', 'малинове конфі', 'вершковий крем', 'хрусткий прошарок зі смаженою фісташкою та білим шоколадом'] },
  { id: 'spartak', name: 'Спартак', price: 900, parts: ['шоколадно-медові коржі', 'масляно-заварний крем'] },
  { id: 'vyshneva-khmarynka', name: 'Вишнева хмаринка', price: 1000, parts: ['кокосовий бісквіт', 'вершково-сирний крем', 'вишневе конфі'] },
  { id: 'proshchai-figura', name: 'Прощай, фігура', price: 900, parts: ['шоколадні коржі', 'кокосові коржі', 'шоколадно-молочний ганаш', 'вершково-сирний крем'] },
  { id: 'chyzkeik-manho', name: 'Бісквіт з чізкейком і манго', price: 1000, parts: ['ніжний ванільний бісквіт', 'запечений чізкейк', 'мангове кюлі', 'крем-чіз на вершках', 'прошарок: фундук, кокос, хрустка вафля і білий шоколад'] },
  { id: 'oreo', name: 'Орео', price: 1000, parts: ['шоколадні коржі', 'шоколадний крем', 'ванільний чізкейк зі шматочками Oreo'] },
  { id: 'polunychni-vershky', name: 'Полуничні вершки', price: 950, parts: ['ванільний бісквіт', 'йогуртовий крем', 'полуничне конфі', 'білий шоколад'] },
  { id: 'shokoladna-vyshnia', name: 'Шоколадна вишня', price: 950, parts: ['шоколадний бісквіт', 'вишневе конфі', 'вершково-сирний крем', 'шоколадний ганаш'] },
  { id: 'hrusha-karamel', name: 'Груша-карамель', price: 1000, parts: ['ванільний чізкейк', 'горіховий бісквіт', 'солена карамель', 'грушеве конфі', 'вершково-сирний крем'] },
  { id: 'chyzkeik-karamel-arakhis', name: 'Бісквіт з чізкейком, карамеллю й арахісом', price: 1000, parts: ['шоколадний бісквіт', 'ніжний чізкейк', 'солена карамель з арахісом', 'смажений арахіс', 'молочний ганаш', 'вершково-сирний крем'] },
  { id: 'fruktovyi-miks', name: 'Фруктовий мікс', price: 1100, parts: ['кокосовий бісквіт', 'вершково-сирний крем на білому шоколаді', 'полуничне конфі', 'лаймовий чізкейк', 'мангове конфі'] },
  { id: 'chyzkeik-spartak', name: 'Бісквіт з чізкейком і спартаком', price: 1100, parts: ['шоколадний корж', 'вершковий чізкейк', 'спартак', 'вершковий крем'] },
  { id: 'karamelnyi-arakhis', name: 'Карамельний арахіс', price: 950, parts: ['шоколадний бісквіт', 'карамель', 'арахіс'] }
];

// Cloudflare Worker, який пересилає замовлення в Telegram (код у папці worker)
const ORDER_URL = 'https://olia-mirun-orders.aleksstarichenko.workers.dev/';

const RUSH_RATE = 0.2; // з правил замовлень: «торт на завтра» +20%
const MIN_KG = 1, MAX_KG = 30, STEP_KG = 0.5;
const MAX_PHOTO = 25 * 1024 * 1024; // до стиснення
const PHOTO_SIDE = 1600; // довша сторона фото, яке йде в Telegram

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const num = n => n.toLocaleString('uk-UA');
const uah = n => num(n) + ' грн';
const perKg = f => f.price ? uah(f.price) + '/кг' : 'ціна за запитом';
const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

const form = $('orderForm');
const list = $('fillingList');
const filling = $('f-filling'), weight = $('f-weight'), date = $('f-date'), rush = $('f-rush');
const photo = $('f-photo');

/* Каталог */
FILLINGS.forEach((f, i) => {
  const li = el('li', 'filling');
  const img = el('img', 'slice');
  img.src = `images/${f.id}.webp`;
  img.width = 366; img.height = 631;
  img.alt = `Начинка «${f.name}» у розрізі`;
  if (i > 1) img.loading = 'lazy';

  const body = el('div', 'filling__body');
  const parts = el('ul', 'filling__parts');
  f.parts.forEach(p => parts.append(el('li', '', p)));
  const pick = el('button', 'textbtn', 'Замовити з цією начинкою');
  pick.type = 'button';
  pick.setAttribute('aria-label', `Замовити торт з начинкою «${f.name}»`);
  pick.addEventListener('click', () => {
    if (form.hidden) reset();
    setFilling(f.id);
    $('order').scrollIntoView({ behavior: smooth() });
    filling.focus({ preventScroll: true });
  });
  body.append(el('h3', '', f.name), parts, el('p', 'filling__price', perKg(f)), pick);
  li.append(img, body);
  $('fillings').append(li);

  const opt = el('li', 'select__opt');
  opt.id = 'opt-' + f.id;
  opt.setAttribute('role', 'option');
  opt.setAttribute('aria-selected', 'false');
  const thumb = el('img');
  thumb.src = img.src;
  thumb.alt = '';
  thumb.loading = 'lazy';
  opt.append(thumb, el('span', 'select__name', f.name), el('span', 'select__price', perKg(f)));
  opt.addEventListener('click', () => { setFilling(f.id); closeList(); });
  opt.addEventListener('pointermove', () => setActive(i));
  list.append(opt);
});

/* Список начинок у формі: керується мишею, дотиком і клавіатурою */
let active = -1;
let typed = '', typedAt = 0;

function setFilling(id) {
  const f = FILLINGS.find(x => x.id === id);
  filling.value = f ? f.id : '';
  filling.textContent = f ? `${f.name}, ${perKg(f)}` : 'Оберіть начинку';
  [...list.children].forEach((o, i) => o.setAttribute('aria-selected', String(FILLINGS[i] === f)));
  setError('filling', '');
  renderTotal();
}

function setActive(i, scroll) {
  active = i;
  [...list.children].forEach((o, k) => o.classList.toggle('is-active', k === i));
  const o = list.children[i];
  if (!o) return filling.removeAttribute('aria-activedescendant');
  filling.setAttribute('aria-activedescendant', o.id);
  if (scroll) list.scrollTop = Math.min(o.offsetTop, Math.max(list.scrollTop, o.offsetTop + o.offsetHeight - list.clientHeight));
}

function openList() {
  filling.focus({ preventScroll: true }); // Safari не дає кнопці фокус після кліку
  list.hidden = false;
  filling.setAttribute('aria-expanded', 'true');
  setActive(Math.max(0, FILLINGS.findIndex(f => f.id === filling.value)), true);
  list.scrollIntoView({ block: 'nearest', behavior: smooth() });
}

function closeList() {
  list.hidden = true;
  filling.setAttribute('aria-expanded', 'false');
  setActive(-1);
}

filling.addEventListener('click', () => list.hidden ? openList() : closeList());
filling.addEventListener('blur', closeList);
list.addEventListener('mousedown', e => e.preventDefault()); // фокус лишається на кнопці

filling.addEventListener('keydown', e => {
  const last = FILLINGS.length - 1;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (list.hidden) {
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); openList(); }
    return;
  }
  const move = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }[e.key];
  if (move !== undefined) { e.preventDefault(); setActive(move, true); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFilling(FILLINGS[active].id); closeList(); }
  else if (e.key === 'Escape') { e.preventDefault(); closeList(); }
  else if (e.key.length === 1) {
    typed = (Date.now() - typedAt < 700 ? typed : '') + e.key.toLowerCase();
    typedAt = Date.now();
    const hit = FILLINGS.findIndex(f => f.name.toLowerCase().startsWith(typed));
    if (hit >= 0) setActive(hit, true);
  }
});

/* Дата і терміновість: термінове замовлення означає торт на завтра */
function iso(d) {
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}
function isoDay(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return iso(d);
}
function fromIso(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
const longDate = d => d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\s*р\.$/, '');

function setDate(value) {
  date.value = value;
  date.textContent = value ? longDate(fromIso(value)) : 'Оберіть дату';
  rush.checked = value === isoDay(1);
  setError('date', '');
  renderTotal();
}
rush.addEventListener('change', () => setDate(rush.checked ? isoDay(1) : ''));

/* Календар */
const CAL_DAYS_AHEAD = 365;
const cal = $('cal');
let calDay = null; // день, на якому стоїть фокус

const clampDay = s => s < isoDay(1) ? isoDay(1) : s > isoDay(CAL_DAYS_AHEAD) ? isoDay(CAL_DAYS_AHEAD) : s;

function drawCal() {
  const cur = fromIso(calDay), y = cur.getFullYear(), m = cur.getMonth();
  const title = new Date(y, m, 1).toLocaleDateString('uk-UA', { month: 'long' });
  $('calTitle').textContent = `${title[0].toUpperCase()}${title.slice(1)} ${y}`;
  $('calPrev').disabled = iso(new Date(y, m, 0)) < isoDay(1);
  $('calNext').disabled = iso(new Date(y, m + 1, 1)) > isoDay(CAL_DAYS_AHEAD);

  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // тиждень починається з понеділка
  const count = new Date(y, m + 1, 0).getDate();
  const rows = [];
  for (let n = 1 - lead; n <= count; n += 7) {
    const tr = el('tr');
    for (let k = n; k < n + 7; k++) {
      const td = el('td');
      if (k >= 1 && k <= count) {
        const d = new Date(y, m, k), v = iso(d);
        const b = el('button', 'cal__day', String(k));
        b.type = 'button';
        b.dataset.day = v;
        b.tabIndex = v === calDay ? 0 : -1;
        b.disabled = v !== clampDay(v);
        b.setAttribute('aria-label', longDate(d));
        td.setAttribute('aria-selected', String(v === date.value));
        td.append(b);
      }
      tr.append(td);
    }
    rows.push(tr);
  }
  $('calDays').replaceChildren(...rows);
}
function focusDay() {
  cal.querySelector(`[data-day="${calDay}"]`).focus({ preventScroll: true });
}
function moveMonth(step) {
  const d = fromIso(calDay);
  const last = new Date(d.getFullYear(), d.getMonth() + step + 1, 0).getDate();
  calDay = clampDay(iso(new Date(d.getFullYear(), d.getMonth() + step, Math.min(d.getDate(), last))));
  drawCal();
}
function openCal() {
  calDay = clampDay(date.value || isoDay(1));
  drawCal();
  cal.hidden = false;
  date.setAttribute('aria-expanded', 'true');
  focusDay();
  cal.scrollIntoView({ block: 'nearest', behavior: smooth() });
}
function closeCal(refocus) {
  if (cal.hidden) return;
  cal.hidden = true;
  date.setAttribute('aria-expanded', 'false');
  if (refocus) date.focus({ preventScroll: true });
}

date.addEventListener('click', () => cal.hidden ? openCal() : closeCal());
$('calPrev').addEventListener('click', () => moveMonth(-1));
$('calNext').addEventListener('click', () => moveMonth(1));
$('calDays').addEventListener('click', e => {
  const b = e.target.closest('.cal__day');
  if (b) { setDate(b.dataset.day); closeCal(true); }
});
$('calDays').addEventListener('keydown', e => {
  if (e.key === 'PageUp' || e.key === 'PageDown') {
    e.preventDefault();
    moveMonth(e.key === 'PageUp' ? -1 : 1);
    return focusDay();
  }
  const d = fromIso(calDay), wd = (d.getDay() + 6) % 7;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -wd, End: 6 - wd }[e.key];
  if (step === undefined) return;
  e.preventDefault();
  d.setDate(d.getDate() + step);
  calDay = clampDay(iso(d));
  drawCal();
  focusDay();
});
cal.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeCal(true); } });
document.addEventListener('pointerdown', e => { if (!$('dateBox').contains(e.target)) closeCal(); });
$('dateBox').addEventListener('focusout', e => { if (e.relatedTarget && !$('dateBox').contains(e.relatedTarget)) closeCal(); });

/* Вага */
function readWeight() {
  const v = parseFloat(weight.value);
  if (!Number.isFinite(v)) return MIN_KG;
  return Math.min(MAX_KG, Math.max(MIN_KG, Math.round(v / STEP_KG) * STEP_KG));
}
function setWeight(v) {
  weight.value = v;
  weight.value = readWeight();
  renderTotal();
}
$('minus').addEventListener('click', () => setWeight(readWeight() - STEP_KG));
$('plus').addEventListener('click', () => setWeight(readWeight() + STEP_KG));
weight.addEventListener('change', () => setWeight(readWeight()));
weight.addEventListener('input', renderTotal);

/* Розрахунок */
function estimate() {
  const f = FILLINGS.find(x => x.id === filling.value);
  const kg = readWeight();
  if (!f || !f.price) return { f, kg, sum: null };
  const base = f.price * kg;
  const extra = rush.checked ? Math.round(base * RUSH_RATE) : 0;
  return { f, kg, base, extra, sum: base + extra };
}

function renderTotal() {
  const { f, kg, base, extra, sum } = estimate();
  const box = $('total');
  box.replaceChildren();
  if (!f) {
    box.append(el('p', '', 'Оберіть начинку, і тут з\'явиться орієнтовна ціна.'));
    return;
  }
  if (sum == null) {
    box.append(el('p', 'total__sum', 'Ціна за запитом'));
    return;
  }
  const row = (a, b) => {
    const p = el('p', 'total__row');
    p.append(el('span', '', a), el('span', '', b));
    return p;
  };
  box.append(row(`${uah(f.price)} × ${num(kg)} кг`, uah(base)));
  if (extra) box.append(row('Торт на завтра, +20%', uah(extra)));
  const s = el('p', 'total__row total__sum');
  s.append(el('span', '', 'Орієнтовно'), el('span', '', uah(sum)));
  box.append(s, el('p', 'hint', 'Без декору. Точну суму назве Оля.'));
}

/* Фото-референс */
let photoUrl = null;
function clearPhoto() {
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = null;
  photo.value = '';
  $('previewImg').removeAttribute('src');
  $('preview').hidden = true;
}
photo.addEventListener('change', () => {
  const file = photo.files[0];
  setError('photo', '');
  if (!file) return clearPhoto();
  if (!file.type.startsWith('image/')) { clearPhoto(); return setError('photo', 'Потрібен файл із зображенням.'); }
  if (file.size > MAX_PHOTO) { clearPhoto(); return setError('photo', 'Фото завелике, максимум 25 МБ.'); }
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = URL.createObjectURL(file);
  const img = $('previewImg');
  img.hidden = false;
  img.onerror = () => { img.hidden = true; }; // наприклад, HEIC не всюди показується
  img.src = photoUrl;
  $('previewName').textContent = file.name;
  $('preview').hidden = false;
});
$('photoRemove').addEventListener('click', () => { clearPhoto(); photo.focus(); });

/* Перевірка й відправка */
function setError(key, text) {
  $('e-' + key).textContent = text;
  const input = $('f-' + key);
  if (text) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function normalPhone(raw) {
  const d = raw.replace(/\D/g, '');
  if (/^380\d{9}$/.test(d)) return '+' + d;
  if (/^0\d{9}$/.test(d)) return '+38' + d;
  return null;
}

['name', 'phone'].forEach(k => $('f-' + k).addEventListener('input', () => setError(k, '')));

form.addEventListener('submit', async e => {
  e.preventDefault();
  if ($('submit').disabled) return;
  weight.value = readWeight();
  const name = $('f-name').value.trim();
  const phone = normalPhone($('f-phone').value);

  setError('filling', filling.value ? '' : 'Оберіть начинку.');
  setError('date', !date.value ? 'Вкажіть дату.' : date.value < isoDay(1) ? 'Найближча можлива дата: завтра.' : '');
  setError('name', name ? '' : 'Напишіть, як до вас звертатися.');
  setError('phone', phone ? '' : 'Перевірте номер, наприклад 097 123 45 67.');

  const bad = form.querySelector('[aria-invalid="true"]');
  if (bad) return bad.focus();

  const { f, kg, sum } = estimate();
  setSending(true);
  const ok = await sendOrder({
    filling: f.name,
    weight: kg,
    price: sum,
    date: date.value,
    rush: rush.checked,
    decor: $('f-decor').value.trim(),
    hasPhoto: photo.files.length > 0,
    name,
    phone,
    website: $('f-website').value
  }, photo.files[0]);
  setSending(false);

  if (!ok) {
    const tel = el('a', '', '097 567 60 01');
    tel.href = 'tel:+380975676001';
    $('e-send').replaceChildren('Не вдалося надіслати, зателефонуйте ', tel);
    return;
  }
  form.hidden = true;
  $('done').hidden = false;
  $('done').focus({ preventScroll: true });
  $('order').scrollIntoView({ behavior: 'instant' });
});

// Зменшує фото і прибирає з нього метадані (зокрема місце зйомки).
// Якщо браузер не вміє відкрити файл, повертає null, і заявка піде без фото.
async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, PHOTO_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * k));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * k));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise(done => canvas.toBlob(done, 'image/jpeg', 0.85));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function sendOrder(order, file) {
  try {
    const body = new FormData();
    body.set('order', JSON.stringify(order));
    const small = file ? await shrinkPhoto(file) : null;
    if (small) body.set('photo', small, 'reference.jpg');
    const res = await fetch(ORDER_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(small ? 60000 : 15000)
    });
    return res.ok && (await res.json()).ok === true;
  } catch {
    return false;
  }
}

function setSending(on) {
  $('submit').disabled = on;
  $('submit').textContent = on ? 'Надсилаємо...' : 'Надіслати замовлення';
  if (on) $('e-send').textContent = '';
}

function reset() {
  form.reset();
  setFilling('');
  setDate('');
  clearPhoto();
  ['filling', 'date', 'photo', 'name', 'phone'].forEach(k => setError(k, ''));
  $('e-send').textContent = '';
  $('done').hidden = true;
  form.hidden = false;
  renderTotal();
}
$('again').addEventListener('click', () => { reset(); filling.focus(); });

renderTotal();
