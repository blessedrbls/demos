(function () {
  var D = window.DATA;
  var $ = function (id) { return document.getElementById(id); };
  var state = { animal: "dog", size: "mini", service: "complex" };

  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- contacts from data ---------- */
  $("phoneLink").href = "tel:" + D.phone;
  $("phoneLink").textContent = D.phoneView;
  $("viberLink").href = D.viber;
  $("tgLink").href = D.telegram;
  $("igLink").href = D.instagram;
  D.hours.forEach(function (h) {
    var row = el("div");
    row.appendChild(el("dt", null, h.days));
    row.appendChild(el("dd", null, h.time));
    $("hoursList").appendChild(row);
  });

  /* ---------- calculator ---------- */
  function radio(container, name, items, current, onChange) {
    container.innerHTML = "";
    items.forEach(function (it) {
      var label = el("label");
      var input = document.createElement("input");
      input.type = "radio"; input.name = name; input.value = it.id;
      input.checked = it.id === current;
      input.addEventListener("change", function () { onChange(it.id); });
      label.appendChild(input);
      label.appendChild(el("span", "t", it.label));
      if (it.hint) label.appendChild(el("span", "h", it.hint));
      container.appendChild(label);
    });
  }

  function priceOf() {
    var p = D.prices[state.animal][state.size];
    return p && p[state.service];
  }

  function renderResult() {
    var p = priceOf();
    var svc = D.services.filter(function (s) { return s.id === state.service; })[0];
    var animal = state.animal === "dog" ? "Собака" : "Кіт";
    var size = D.sizes[state.animal].filter(function (s) { return s.id === state.size; })[0];
    $("resultLabel").textContent = animal + ", " + size.hint + ", " + svc.name.toLowerCase();
    $("resultPrice").textContent = "від " + fmt(p.from) + " грн";
    var note = D.notes.general;
    if (state.size === "large" && state.animal === "dog") note = D.notes.large + " " + note;
    $("resultNote").textContent = note;
  }

  function renderSizes() {
    var list = D.sizes[state.animal];
    if (!list.some(function (s) { return s.id === state.size; })) state.size = list[0].id;
    radio($("sizeChoice"), "size", list, state.size, function (id) { state.size = id; renderResult(); });
    $("sizeChoice").classList.toggle("choice--three", list.length === 3);
  }

  function renderServices() {
    var items = D.services.map(function (s) {
      var p = D.prices[state.animal][state.size][s.id];
      return { id: s.id, label: s.name, hint: "від " + fmt(p.from) };
    });
    radio($("serviceChoice"), "service", items, state.service, function (id) { state.service = id; renderResult(); });
  }

  function renderAll() { renderSizes(); renderServices(); renderResult(); }

  radio($("animalChoice"), "animal", D.animals, state.animal, function (id) {
    state.animal = id; renderAll();
  });
  // Ціни в списку послуг залежать від розміру, тому перемальовуємо його при зміні розміру.
  $("sizeChoice").addEventListener("change", function () { renderServices(); });
  renderAll();

  /* ---------- services ---------- */
  D.services.forEach(function (s) {
    var li = el("li");
    li.appendChild(el("h3", null, s.name));
    li.appendChild(el("p", "short", s.short));
    li.appendChild(el("p", "inc", s.includes));
    $("serviceList").appendChild(li);
  });
  D.extras.forEach(function (x) {
    var row = el("div");
    row.appendChild(el("dt", null, x.name));
    row.appendChild(el("dd", null, x.price));
    $("extrasList").appendChild(row);
  });

  /* ---------- gallery ---------- */
  D.gallery.forEach(function (g) {
    var fig = el("figure");
    var media;
    if (g.before) {
      media = el("div", "cmp");
      var a = el("img"); a.src = g.before; a.alt = "До: " + g.after; a.loading = "lazy";
      var b = el("img"); b.src = g.src; b.alt = "Після: " + g.after; b.loading = "lazy";
      var r = document.createElement("input");
      r.type = "range"; r.min = 0; r.max = 100; r.value = 50; r.setAttribute("aria-label", "Порівняти до і після");
      r.addEventListener("input", function () { b.style.clipPath = "inset(0 " + (100 - r.value) + "% 0 0)"; });
      media.appendChild(a); media.appendChild(b); media.appendChild(r);
    } else {
      media = el("img");
      media.src = g.src; media.alt = g.after + " після грумінгу"; media.loading = "lazy";
    }
    fig.appendChild(media);
    var cap = el("figcaption");
    cap.appendChild(el("span", null, g.after));
    cap.appendChild(el("span", "tag", g.before ? "До / після" : "Після"));
    fig.appendChild(cap);
    $("galleryGrid").appendChild(fig);
  });

  /* ---------- booking modal ---------- */
  var modal = $("bookingModal");
  var form = $("bookingForm");
  var thanks = $("thanks");

  D.services.forEach(function (s) {
    var o = document.createElement("option");
    o.value = s.id; o.textContent = s.name;
    $("bookService").appendChild(o);
  });
  D.times.forEach(function (t) {
    var o = document.createElement("option");
    o.value = t; o.textContent = t;
    $("bookTime").appendChild(o);
  });
  var today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  $("bookDay").min = today.toISOString().slice(0, 10);

  function openBooking(serviceId) {
    form.reset();
    form.hidden = false; thanks.hidden = true; $("formError").hidden = true;
    Array.prototype.forEach.call(form.elements, function (f) { f.classList && f.classList.remove("bad"); });
    if (serviceId) $("bookService").value = serviceId;
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
  }
  document.querySelectorAll("[data-open-booking]").forEach(function (b) {
    b.addEventListener("click", function () { openBooking(); });
  });
  $("bookFromCalc").addEventListener("click", function () {
    openBooking(state.service);
    var size = D.sizes[state.animal].filter(function (s) { return s.id === state.size; })[0];
    var w = form.elements.weight;
    if (size && size.hint && !w.value) w.placeholder = size.hint;
  });
  modal.addEventListener("click", function (e) { if (e.target === modal) modal.close(); });
  $("thanksClose").addEventListener("click", function () { modal.close(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    Array.prototype.forEach.call(form.elements, function (f) {
      if (!f.name) return;
      var bad = !f.value.trim() || (f.name === "phone" && f.value.replace(/\D/g, "").length < 9);
      f.classList.toggle("bad", bad);
      if (bad) ok = false;
    });
    $("formError").hidden = ok;
    if (!ok) return;
    var svc = D.services.filter(function (s) { return s.id === form.elements.service.value; })[0];
    $("thanksSummary").textContent = form.elements.pet.value + ", " + svc.name.toLowerCase() + ", " +
      form.elements.day.value.split("-").reverse().join(".") + " о " + form.elements.time.value + ".";
    form.hidden = true; thanks.hidden = false;
  });
})();
