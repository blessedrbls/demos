'use strict';

const PHONE = '+380673373796';
const ASK = 'уточнюйте';

// Напрями зі списку студії. who / level: вписати, коли студія підтвердить.
const DIRECTIONS = [
  { name: 'Fly Yoga', img: 'fly-yoga', alt: 'Поза лотоса в гамаку', who: ASK, level: ASK },
  { name: 'Aero Stretching', img: 'aero-stretching', alt: 'Заняття в зелених гамаках', who: ASK, level: ASK },
  { name: 'Stretching', img: 'stretching', alt: 'Група сидить на підлозі залу з піднятими руками', who: ASK, level: ASK },
  { name: 'BFB', full: 'Balance Functional Board', img: 'bfb', alt: 'Група балансує на вигнутих дошках', who: ASK, level: ASK },
  { name: 'Functional', img: 'functional', alt: 'Бічна планка з піднятою ногою', who: ASK, level: ASK },
  { name: 'Pilates', img: 'pilates', alt: 'Вправа з кільцем у залі', who: ASK, level: ASK },
  { name: 'Здорова спина', img: 'healthy-back', alt: 'Зал із килимками та гамаками', who: ASK, level: ASK },
  { name: 'TRX', img: 'trx', alt: 'Петлі TRX у залі', who: ASK, level: ASK }
];

const DAYS = [
  ['Пн', 'Понеділок'], ['Вт', 'Вівторок'], ['Ср', 'Середа'], ['Чт', 'Четвер'],
  ['Пт', "П'ятниця"], ['Сб', 'Субота'], ['Нд', 'Неділя']
];

// day: 0 = понеділок. Щоб заповнити тиждень, додайте рядки сюди.
const CLASSES = [
  { day: 4, time: '12:15', name: 'Fly Yoga', min: 55 },
  { day: 4, time: '16:30', name: 'Fly Kids', min: 55 },
  { day: 4, time: '18:00', name: 'Stretching', min: 55 }
];

const $ = (id) => document.getElementById(id);
const names = [...new Set([...DIRECTIONS.map((d) => d.name), ...CLASSES.map((c) => c.name)])];
const today = (new Date().getDay() + 6) % 7;
const hasClasses = (day) => CLASSES.some((c) => c.day === day);
const state = {
  dir: '',
  day: hasClasses(today) || !CLASSES.length ? today : Math.min(...CLASSES.map((c) => c.day))
};

/* Напрями */
$('cards').innerHTML = DIRECTIONS.map((d) => `
  <li class="card">
    <img src="images/${d.img}.jpg" alt="${d.alt}" width="620" height="766" loading="lazy">
    <div>
      <h3>${d.name}</h3>
      ${d.full ? `<p class="card__full">${d.full}</p>` : ''}
      <dl><dt>Для кого</dt><dd>${d.who}</dd><dt>Рівень</dt><dd>${d.level}</dd></dl>
      <a href="#trial" data-dir="${d.name}" aria-label="Записатись на пробне: ${d.name}">На пробне</a>
    </div>
  </li>`).join('');

/* Розклад */
$('filter').innerHTML = ['', ...names].map((n) =>
  `<button type="button" data-filter="${n}" aria-pressed="${n === ''}">${n || 'Усі напрями'}</button>`).join('');

$('tabs').innerHTML = DAYS.map(([short, full], i) =>
  `<button type="button" role="tab" id="tab-${i}" data-day="${i}" aria-controls="timetable" aria-label="${full}">${short}</button>`).join('');

const slot = (c) => `
  <a class="slot" href="#trial" data-dir="${c.name}" data-day="${c.day}" aria-label="${c.name}, ${DAYS[c.day][1]}, ${c.time}. Записатись на пробне">
    <b>${c.time}</b><span>${c.name}</span><small>${c.min} хв</small>
  </a>`;

function renderSchedule() {
  const list = CLASSES
    .filter((c) => !state.dir || c.name === state.dir)
    .sort((a, b) => a.time.localeCompare(b.time));
  const cells = DAYS.map((d, i) => {
    const items = list.filter((c) => c.day === i);
    return `<td data-col="${i}" class="${i === state.day ? 'is-on' : ''}">${items.length ? items.map(slot).join('') : `<span class="ask">${ASK}</span>`}</td>`;
  }).join('');

  $('timetable').innerHTML = `
    <table class="week">
      <caption class="sr">Розклад занять по днях тижня</caption>
      <thead><tr>${DAYS.map((d) => `<th scope="col">${d[1]}</th>`).join('')}</tr></thead>
      <tbody><tr>${cells}</tr></tbody>
    </table>`;

  document.querySelectorAll('[data-filter]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.filter === state.dir)));
  document.querySelectorAll('#tabs button').forEach((b, i) => {
    b.setAttribute('aria-selected', String(i === state.day));
    b.tabIndex = i === state.day ? 0 : -1;
    b.classList.toggle('has', list.some((c) => c.day === i));
  });
  return list;
}

$('filter').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  state.dir = b.dataset.filter;
  const match = CLASSES.filter((c) => !state.dir || c.name === state.dir);
  // На телефоні видно один день: переходимо туди, де заняття є.
  if (match.length && !match.some((c) => c.day === state.day)) state.day = Math.min(...match.map((c) => c.day));
  const n = renderSchedule().length;
  $('status').textContent = `${state.dir || 'Усі напрями'}: ${n ? `занять у розкладі ${n}` : `час ${ASK}`}`;
});

$('tabs').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  state.day = Number(b.dataset.day);
  renderSchedule();
});

$('tabs').addEventListener('keydown', (e) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  state.day = (state.day + step + 7) % 7;
  renderSchedule();
  $(`tab-${state.day}`).focus();
});

renderSchedule();

/* Запис */
const form = $('form');
names.forEach((n) => form.dir.add(new Option(n, n)));
DAYS.forEach((d) => form.day.add(new Option(d[1], d[1])));

const ERRORS = { dir: 'Оберіть напрям', day: 'Оберіть день', name: "Вкажіть ім'я" };

function check(key) {
  const el = form.elements[key];
  const ok = el.value.trim() !== '';
  $(`e-${key}`).textContent = ok ? '' : ERRORS[key];
  el.setAttribute('aria-invalid', String(!ok));
  return ok;
}

// Картка або заняття в розкладі одразу підставляє вибір у форму.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-dir]');
  if (!a) return;
  form.dir.value = a.dataset.dir;
  check('dir');
  if (a.dataset.day) {
    form.day.value = DAYS[a.dataset.day][1];
    check('day');
  }
});

Object.keys(ERRORS).forEach((key) => {
  form.elements[key].addEventListener('input', () => {
    if (form.elements[key].getAttribute('aria-invalid') === 'true') check(key);
  });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = Object.keys(ERRORS).filter((key) => !check(key));
  if (bad.length) {
    form.elements[bad[0]].focus();
    return;
  }
  const text = [
    'Вітаю! Хочу записатись на пробне заняття у PROSTIR.',
    `Напрям: ${form.dir.value}`,
    `День: ${form.day.value}`,
    `Ім'я: ${form.elements.name.value.trim()}`
  ].join('\n');
  const url = `https://t.me/${PHONE}?text=${encodeURIComponent(text)}`;
  $('again').href = url;
  $('after').hidden = false;
  window.open(url, '_blank', 'noopener');
});
