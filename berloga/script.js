(function () {
  'use strict';

  var TELEGRAM = 'https://t.me/+380960790801';
  var OPEN = 10 * 60; // opening time from the shop sign, in minutes
  var LAST = 20 * 60; // last slot, an hour before closing at 21:00
  var STEP = 30;
  var DAYS_AHEAD = 21;

  var $ = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return Array.from(document.querySelectorAll(sel)); };

  function telegramUrl(text) { return TELEGRAM + '?text=' + encodeURIComponent(text); }
  function pad(n) { return String(n).padStart(2, '0'); }

  /* Gift certificate */
  $('#giftLink').href = telegramUrl('Вітаю! Хочу замовити подарунковий сертифікат Berloga до Нового року. Підкажіть, будь ласка, ціну.');

  /* Gallery viewer */
  var viewer = $('#viewer');
  $$('.works button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var from = btn.querySelector('img');
      var to = viewer.querySelector('img');
      to.src = from.src;
      to.alt = from.alt;
      viewer.showModal();
    });
  });
  viewer.addEventListener('click', function () { viewer.close(); });

  /* Booking form. Days and times follow Kyiv time, wherever the visitor is. */
  var form = $('#bookForm');
  var f = form.elements;
  var services = $$('input[name="service"]');

  function kyivNow() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Kiev', hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'
    }).formatToParts(new Date()).forEach(function (x) { p[x.type] = Number(x.value); });
    return { date: Date.UTC(p.year, p.month - 1, p.day), minutes: p.hour * 60 + p.minute };
  }

  function isPast(day, minutes) {
    var now = kyivNow();
    return Number(day) < now.date || (Number(day) === now.date && minutes <= now.minutes);
  }

  function fillDays() {
    var now = kyivNow();
    var format = new Intl.DateTimeFormat('uk-UA', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long' });
    for (var i = now.minutes < LAST ? 0 : 1; i <= DAYS_AHEAD; i++) {
      var date = now.date + i * 86400000;
      f.day.append(new Option(format.format(date), date));
    }
  }

  function fillTimes() {
    var chosen = f.time.value;
    f.time.length = 1;
    for (var m = OPEN; m <= LAST; m += STEP) {
      if (f.day.value && isPast(f.day.value, m)) continue;
      var label = pad(Math.floor(m / 60)) + ':' + pad(m % 60);
      f.time.append(new Option(label, label, false, label === chosen));
    }
  }

  fillDays();
  fillTimes();
  f.day.addEventListener('change', fillTimes);

  function chosenServices() {
    return services.filter(function (s) { return s.checked; }).map(function (s) { return s.value; });
  }

  var checks = {
    service: function () { return chosenServices().length ? '' : 'Оберіть послугу'; },
    day: function () { return f.day.value ? '' : 'Оберіть день'; },
    time: function () {
      if (!f.time.value) return 'Оберіть час';
      var t = f.time.value.split(':');
      return f.day.value && isPast(f.day.value, t[0] * 60 + Number(t[1])) ? 'Цей час уже минув' : '';
    },
    name: function () { return f.name.value.trim() ? '' : 'Вкажіть ім’я'; }
  };

  function inputsOf(name) { return name === 'service' ? services : [f[name]]; }

  function setError(name, text) {
    document.getElementById('e-' + name).textContent = text;
    inputsOf(name).forEach(function (input) {
      if (text) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    });
  }

  Object.keys(checks).forEach(function (name) {
    inputsOf(name).forEach(function (input) {
      input.addEventListener('input', function () { setError(name, ''); });
    });
  });

  /* "Записатись" in the price list ticks that service in the form */
  $$('[data-book]').forEach(function (link) {
    link.addEventListener('click', function () {
      services.forEach(function (s) { if (s.value === link.dataset.book) s.checked = true; });
      setError('service', '');
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(checks).forEach(function (name) {
      var text = checks[name]();
      setError(name, text);
      if (text && !firstBad) firstBad = inputsOf(name)[0];
    });
    if (firstBad) { firstBad.focus(); return; }

    var url = telegramUrl([
      'Вітаю! Хочу записатись у Berloga на Княжому Затоні.',
      'Послуга: ' + chosenServices().join(', '),
      'День: ' + f.day.selectedOptions[0].text,
      'Час: ' + f.time.value,
      'Ім’я: ' + f.name.value.trim()
    ].join('\n'));

    $('#sentLink').href = url;
    $('#sent').hidden = false;
    window.open(url, '_blank', 'noopener');
  });
})();
