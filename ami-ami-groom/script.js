(function () {
  'use strict';

  var TG = 'https://t.me/+380971089789';

  var SALONS = {
    stadionna: 'вул. Стадіонна, 21/1',
    monastyrskoho: 'вул. Дениса Монастирського, 3'
  };
  var PETS = { dog: 'Собака', cat: 'Кіт' };
  var SIZES = { mini: 'міні', small: 'малий', medium: 'середній', large: 'великий' };
  var SERVICES = {
    haircut: 'Стрижка',
    bath: 'Купання і вичісування',
    spa: 'SPA-догляд',
    advice: 'Ще не знаю, потрібна порада'
  };

  // Ціни "від" у гривнях. Салон їх ще не надав, тому таблиця порожня.
  // Формат: PRICES.dog.mini.haircut = число. Де числа немає, показуємо NO_PRICE.
  var PRICES = {
    dog: { mini: {}, small: {}, medium: {}, large: {} },
    cat: { mini: {}, small: {}, medium: {}, large: {} }
  };
  var NO_PRICE = 'уточнимо після огляду';

  var $ = function (id) { return document.getElementById(id); };
  var calc = $('calcForm');
  var book = $('bookForm');
  var err = $('formErr');
  var done = $('formDone');

  // Послуги для калькулятора і форми з одного списку
  $('bookService').add(new Option('Оберіть послугу', ''));
  Object.keys(SERVICES).forEach(function (key, i) {
    $('bookService').add(new Option(SERVICES[key], key));
    var label = document.createElement('label');
    var input = document.createElement('input');
    var span = document.createElement('span');
    input.type = 'radio';
    input.name = 'service';
    input.value = key;
    input.checked = i === 0;
    span.textContent = SERVICES[key];
    label.append(input, span);
    $('calcServices').append(label);
  });

  function renderBill() {
    var pet = calc.elements.pet.value;
    var size = calc.elements.size.value;
    var service = calc.elements.service.value;
    var price = PRICES[pet][size][service];
    $('billWhat').textContent = PETS[pet] + ', розмір ' + SIZES[size] + '. ' + SERVICES[service];
    $('billPrice').textContent = typeof price === 'number' ? price.toLocaleString('uk-UA') + ' грн' : NO_PRICE;
  }
  calc.addEventListener('change', renderBill);
  renderBill();

  // Калькулятор переносить вибір у форму запису
  var autoBreed = '';
  calc.addEventListener('submit', function (e) {
    e.preventDefault();
    var breed = book.elements.breed;
    book.elements.pet.value = calc.elements.pet.value;
    book.elements.service.value = calc.elements.service.value;
    if (!breed.value.trim() || breed.value === autoBreed) {
      autoBreed = 'розмір ' + SIZES[calc.elements.size.value] + ', ';
      breed.value = autoBreed;
    }
    $('booking').scrollIntoView();
  });

  document.querySelectorAll('[data-salon]').forEach(function (a) {
    a.addEventListener('click', function () { book.elements.salon.value = a.dataset.salon; });
  });

  // Сьогодні за місцевим часом, у форматі РРРР-ММ-ДД
  function today() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }
  book.elements.date.min = today();

  function fail(text, el) {
    err.textContent = text;
    err.hidden = false;
    done.hidden = true;
    el.focus();
  }

  book.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = book.elements;
    var breed = f.breed.value.trim();

    if (!f.salon.value) return fail('Оберіть салон.', f.salon[0]);
    if (!f.pet.value) return fail('Вкажіть, хто прийде: собака чи кіт.', f.pet[0]);
    if (!breed || breed === autoBreed.trim()) return fail('Напишіть породу і приблизну вагу.', f.breed);
    if (!f.service.value) return fail('Оберіть послугу.', f.service);
    if (!f.date.value) return fail('Оберіть бажану дату.', f.date);
    if (f.date.value < today()) return fail('Ця дата вже минула, оберіть іншу.', f.date);
    err.hidden = true;

    var text = [
      'Добрий день! Хочу записатись на грумінг.',
      'Салон: ' + SALONS[f.salon.value],
      'Тварина: ' + PETS[f.pet.value].toLowerCase(),
      'Порода і вага: ' + breed,
      'Послуга: ' + SERVICES[f.service.value],
      'Бажана дата: ' + f.date.value.split('-').reverse().join('.')
    ].join('\n');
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
