(function () {
  'use strict';

  var TG = 'https://t.me/+380633612454';
  var $ = function (id) { return document.getElementById(id); };
  var book = $('bookForm');
  var f = book.elements;
  var err = $('formErr');
  var done = $('formDone');

  // Кнопки карток підставляють програму, фото персонажів підставляють персонажа
  document.querySelectorAll('[data-program]').forEach(function (a) {
    a.addEventListener('click', function () { f.program.value = a.dataset.program; });
  });
  document.querySelectorAll('[data-hero]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!f.program.value) f.program.value = 'Свято з аніматором';
      f.hero.value = a.dataset.hero;
    });
  });

  // Сьогодні за місцевим часом, у форматі РРРР-ММ-ДД
  function today() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }
  f.date.min = today();

  function fail(text, el) {
    err.textContent = text;
    err.hidden = false;
    done.hidden = true;
    el.focus();
  }

  book.addEventListener('submit', function (e) {
    e.preventDefault();
    var age = f.age.value.trim();
    var kids = Number(f.kids.value);
    var hero = f.hero.value.trim();

    if (!f.date.value) return fail('Оберіть дату свята.', f.date);
    if (f.date.value < today()) return fail('Ця дата вже минула, оберіть іншу.', f.date);
    if (!age) return fail('Вкажіть вік дітей.', f.age);
    if (!Number.isInteger(kids) || kids < 1 || kids > 100) return fail('Вкажіть кількість дітей, від 1 до 100.', f.kids);
    if (!f.program.value) return fail('Оберіть програму.', f.program);
    err.hidden = true;

    var lines = [
      'Добрий день! Хочу забронювати свято в Kinder House.',
      'Дата: ' + f.date.value.split('-').reverse().join('.'),
      'Вік дітей: ' + age,
      'Кількість дітей: ' + kids,
      'Програма: ' + f.program.value
    ];
    if (hero) lines.push('Персонаж: ' + hero);
    var text = lines.join('\n');
    var url = TG + '?text=' + encodeURIComponent(text);

    $('doneText').textContent = text;
    $('doneLink').href = url;
    $('copyBtn').textContent = 'Скопіювати текст';
    done.hidden = false;
    window.open(url, '_blank', 'noopener');
  });

  $('copyBtn').addEventListener('click', function () {
    var btn = this;
    var select = function () {
      window.getSelection().selectAllChildren($('doneText'));
      btn.textContent = 'Текст виділено, скопіюйте його';
    };
    if (!navigator.clipboard) return select();
    navigator.clipboard.writeText($('doneText').textContent).then(function () {
      btn.textContent = 'Скопійовано';
    }, select);
  });
})();
