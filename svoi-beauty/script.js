(function () {
  'use strict';

  var TELEGRAM = 'https://t.me/+380738883218';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.from((root || document).querySelectorAll(sel)); };

  /* Price tabs */
  var tabs = $$('[role="tab"]');

  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      selectTab(tabs[(next + tabs.length) % tabs.length], true);
    });
  });
  selectTab(tabs[0]);

  /* Gallery filter */
  var filters = $$('[data-filter]');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b === btn); });
      $$('#worksList li').forEach(function (li) {
        var cat = btn.dataset.filter;
        li.hidden = cat !== 'all' && li.dataset.cat.split(' ').indexOf(cat) === -1;
      });
    });
  });

  /* Booking form: the service list is built from the price list */
  var form = $('#bookForm');
  var f = form.elements;

  $$('.panel').forEach(function (panel) {
    var group = document.createElement('optgroup');
    group.label = panel.dataset.title;
    $$('[data-service]', panel).forEach(function (row) {
      group.append(new Option(row.dataset.service, row.dataset.service));
    });
    group.dataset.cat = panel.id.replace('panel-', '');
    f.service.append(group);
  });

  $$('[data-book]').forEach(function (link) {
    link.addEventListener('click', function () {
      var group = $('optgroup[data-cat="' + link.dataset.book + '"]', f.service);
      var current = f.service.selectedOptions[0];
      if (!current || current.parentNode !== group) group.firstElementChild.selected = true;
      setError(f.service, '');
    });
  });

  function pad(n) { return String(n).padStart(2, '0'); }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function nowTime() {
    var d = new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  f.date.min = today();

  function normalPhone(value) {
    var digits = value.replace(/\D/g, '');
    if (/^380\d{9}$/.test(digits)) return '+' + digits;
    if (/^0\d{9}$/.test(digits)) return '+38' + digits;
    return '';
  }

  var checks = {
    service: function () { return f.service.value ? '' : 'Оберіть послугу'; },
    date: function () {
      if (!f.date.value) return 'Вкажіть день';
      return f.date.value < today() ? 'Цей день уже минув' : '';
    },
    time: function () {
      if (!f.time.value) return 'Вкажіть час';
      return f.date.value === today() && f.time.value <= nowTime() ? 'Цей час уже минув' : '';
    },
    name: function () { return f.name.value.trim() ? '' : "Вкажіть ім'я"; },
    phone: function () { return normalPhone(f.phone.value) ? '' : 'Вкажіть номер у форматі 0XX XXX XX XX'; }
  };

  function setError(input, text) {
    document.getElementById('e-' + input.name).textContent = text;
    if (text) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  Object.keys(checks).forEach(function (name) {
    f[name].addEventListener('input', function () { setError(f[name], ''); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(checks).forEach(function (name) {
      var text = checks[name]();
      setError(f[name], text);
      if (text && !firstBad) firstBad = f[name];
    });
    if (firstBad) { firstBad.focus(); return; }

    var message = [
      'Вітаю! Хочу записатись у SVOЇ Beauty Studio.',
      'Послуга: ' + f.service.value,
      'День: ' + f.date.value.split('-').reverse().join('.'),
      'Час: ' + f.time.value,
      "Ім'я: " + f.name.value.trim(),
      'Телефон: ' + normalPhone(f.phone.value)
    ].join('\n');

    var url = TELEGRAM + '?text=' + encodeURIComponent(message);
    $('#sentLink').href = url;
    $('#sent').hidden = false;
    window.open(url, '_blank', 'noopener');
  });
})();
