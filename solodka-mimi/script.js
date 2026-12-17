"use strict";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, " ")} грн`;
const NO_PRICE = "ціна уточнюється";
const MAX = 99;

/* ---------- Sending ----------
   DEMO STUB: nothing leaves the browser.
   In the live version this posts to a small server (for example a Cloudflare
   Worker) that keeps the Telegram bot token and forwards the text to Maria.
   Never put the token in this file: everything here is public. */
async function sendToTelegram(lines) {
  console.info("Demo, nothing sent:\n" + lines.filter(Boolean).join("\n"));
}

/* ---------- Pickers in the site's style ---------- */

let openPicker = null;
document.addEventListener("pointerdown", (e) => {
  if (openPicker && !openPicker.root.contains(e.target)) openPicker.close();
});

// Shared part of the size list and the calendar: button and popup
function makePicker(root, popup, role, labelledby) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "picker__btn";
  popup.className = `popup ${popup.className}`;
  popup.hidden = true;
  popup.setAttribute("role", role);
  popup.setAttribute("aria-labelledby", labelledby);
  popup.id = `${root.id}-popup`;
  btn.id = `${root.id}-btn`;
  btn.setAttribute("aria-haspopup", role);
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", popup.id);
  btn.setAttribute("aria-labelledby", `${labelledby} ${btn.id}`);
  root.append(btn, popup);
  const p = {
    root, btn, popup, render() {}, onopen() {},
    open() {
      openPicker?.close();
      openPicker = p;
      p.render();
      popup.hidden = false;
      popup.classList.remove("popup--right");
      popup.classList.toggle("popup--right", popup.getBoundingClientRect().right > document.documentElement.clientWidth - 8);
      btn.setAttribute("aria-expanded", "true");
      popup.scrollIntoView({ block: "nearest" });
      p.onopen();
    },
    close(refocus) {
      if (popup.hidden) return;
      popup.hidden = true;
      openPicker = null;
      btn.setAttribute("aria-expanded", "false");
      btn.removeAttribute("aria-activedescendant");
      if (refocus) btn.focus({ preventScroll: true });
    },
  };
  btn.addEventListener("click", () => (popup.hidden ? p.open() : p.close()));
  root.addEventListener("focusout", (e) => { if (e.relatedTarget && !root.contains(e.relatedTarget)) p.close(); });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !popup.hidden) { e.preventDefault(); p.close(true); }
  });
  return p;
}

// List: focus stays on the button, arrows move the highlighted option
function makeList(root, labelledby, items, onpick) {
  const p = makePicker(root, document.createElement("ul"), "listbox", labelledby);
  let active = 0, value = 0;
  p.btn.setAttribute("role", "combobox");
  p.btn.textContent = items[0].text;
  p.popup.innerHTML = items.map((it, i) =>
    `<li id="${root.id}-${i}" role="option"><span>${esc(it.text)}</span><b>${esc(it.side)}</b></li>`).join("");
  const options = [...p.popup.children];
  const highlight = (i) => {
    active = Math.max(0, Math.min(items.length - 1, i));
    options.forEach((o, k) => o.classList.toggle("is-active", k === active));
    p.btn.setAttribute("aria-activedescendant", options[active].id);
  };
  const pick = (i) => { value = i; p.btn.textContent = items[i].text; p.close(true); onpick(i); };
  p.render = () => options.forEach((o, k) => o.setAttribute("aria-selected", k === value));
  p.onopen = () => highlight(value);
  p.popup.addEventListener("mousedown", (e) => e.preventDefault());
  p.popup.addEventListener("click", (e) => { const i = options.indexOf(e.target.closest("li")); if (i >= 0) pick(i); });
  p.popup.addEventListener("mousemove", (e) => { const i = options.indexOf(e.target.closest("li")); if (i >= 0 && i !== active) highlight(i); });
  p.btn.addEventListener("keydown", (e) => {
    const move = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: items.length - 1 }[e.key];
    if (p.popup.hidden) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); p.open(); }
    } else if (move !== undefined) { e.preventDefault(); highlight(move); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(active); }
  });
}

/* ---------- Dates: tomorrow is the earliest ---------- */

const DAYS_AHEAD = 180;
const MONTHS = ["січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"];
const pad = (n) => String(n).padStart(2, "0");
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };
const clampDay = (s) => (s < addDays(1) ? addDays(1) : s > addDays(DAYS_AHEAD) ? addDays(DAYS_AHEAD) : s);
const longDate = (s) => fromIso(s).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" }).replace(/\s*р\.$/, "");

function makeCalendar(root, labelledby, onpick) {
  const cal = document.createElement("div");
  cal.className = "cal";
  const p = makePicker(root, cal, "dialog", labelledby);
  let day;
  p.value = "";
  p.set = (v) => {
    p.value = v;
    p.btn.textContent = v ? longDate(v) : "Оберіть дату";
    p.btn.removeAttribute("aria-invalid");
    onpick(v);
  };
  cal.innerHTML = `<div class="cal__head"><button type="button" aria-label="Попередній місяць"></button><span aria-live="polite"></span><button type="button" aria-label="Наступний місяць"></button></div>
    <table role="grid"><thead><tr>${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map((d) => `<th scope="col">${d}</th>`).join("")}</tr></thead><tbody></tbody></table>`;
  const [prev, next] = cal.querySelectorAll(".cal__head button");
  const body = cal.querySelector("tbody");

  const draw = () => {
    const cur = fromIso(day), y = cur.getFullYear(), m = cur.getMonth();
    cal.querySelector(".cal__head span").textContent = `${MONTHS[m]} ${y}`;
    prev.disabled = isoDay(new Date(y, m, 0)) < addDays(1);
    next.disabled = isoDay(new Date(y, m + 1, 1)) > addDays(DAYS_AHEAD);
    const lead = (new Date(y, m, 1).getDay() + 6) % 7, count = new Date(y, m + 1, 0).getDate();
    let html = "<tr>" + "<td></td>".repeat(lead);
    for (let k = 1; k <= count; k++) {
      const v = isoDay(new Date(y, m, k));
      html += `<td aria-selected="${v === p.value}"><button type="button" data-day="${v}" aria-label="${longDate(v)}" tabindex="${v === day ? 0 : -1}"${v !== clampDay(v) ? " disabled" : ""}>${k}</button></td>`;
      if ((lead + k) % 7 === 0 && k < count) html += "</tr><tr>";
    }
    body.innerHTML = html + "</tr>";
  };
  const focusDay = () => body.querySelector(`[data-day="${day}"]`).focus({ preventScroll: true });
  const shiftMonth = (n) => {
    const d = fromIso(day), last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
    day = clampDay(isoDay(new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last))));
    draw();
  };
  p.render = () => { day = clampDay(p.value || addDays(1)); draw(); };
  p.onopen = focusDay;
  prev.addEventListener("click", () => { shiftMonth(-1); if (prev.disabled) focusDay(); });
  next.addEventListener("click", () => { shiftMonth(1); if (next.disabled) focusDay(); });
  body.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) { p.set(b.dataset.day); p.close(true); }
  });
  body.addEventListener("keydown", (e) => {
    const d = fromIso(day), wd = (d.getDay() + 6) % 7;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -wd, End: 6 - wd }[e.key];
    if (e.key === "PageUp" || e.key === "PageDown") shiftMonth(e.key === "PageUp" ? -1 : 1);
    else if (step !== undefined) { d.setDate(d.getDate() + step); day = clampDay(isoDay(d)); draw(); }
    else return;
    e.preventDefault();
    focusDay();
  });
  p.set("");
  return p;
}

/* ---------- Catalogue ---------- */

const CATEGORIES = ["Усе", "Букети", "Коробки", "Тюльпани", "Мікси", "Компліменти", "Макарон", "Кошики", "Новорічні"];
const src = (photo) => (/^https?:/.test(photo) ? photo : `img/${photo}`);

let rows = []; // one row per size, exactly as in the table
const photoOf = (row) => row.photo || rows.find((r) => r.name === row.name && r.photo)?.photo || "";
const clampQty = (n, min) => Math.max(min, Math.min(Math.max(MAX, min), Math.round(n) || min));
const stepper = (row, qty) => `<div class="stepper">
    <button type="button" data-step="-1" aria-label="Менше"${qty <= row.min ? " disabled" : ""}></button>
    <input inputmode="numeric" value="${qty}" aria-label="Кількість, від ${row.min} шт.">
    <button type="button" data-step="1" aria-label="Більше"></button>
  </div>`;

// Plus, minus and typing; never below the minimum from the price list
function wireStepper(box, getMin, getQty, setQty) {
  const input = box.querySelector("input"), minus = box.querySelector("[data-step='-1']");
  const set = (n) => {
    const q = clampQty(n, getMin());
    input.value = q;
    minus.disabled = q <= getMin();
    setQty(q);
  };
  box.addEventListener("click", (e) => { const b = e.target.closest("[data-step]"); if (b) set(getQty() + Number(b.dataset.step)); });
  input.addEventListener("change", () => set(parseInt(input.value, 10)));
  return set;
}

function makeCard(name, sizes, id) {
  const el = document.createElement("article");
  let row = sizes[0], qty = row.min;
  el.className = "good";
  el.dataset.categories = [...new Set(sizes.flatMap((s) => s.categories))].join("|");
  el.innerHTML = `
    <button class="good__photo" type="button" aria-label="Збільшити фото: ${esc(name)}"><img width="900" height="900" loading="lazy" alt=""><small hidden>На фото інший розмір</small></button>
    <h3 id="g${id}">${esc(name)}</h3>
    <p class="good__price" aria-live="polite"></p>
    ${sizes.length > 1 ? `<span class="sr" id="g${id}-size">Розмір, ${esc(name)}</span><div class="picker" id="g${id}-picker"></div>` : `<p class="good__size">${esc(row.size)}</p>`}
    <div class="good__qty">${stepper(row, qty)}<span class="good__min"></span></div>
    <button class="btn btn--small" type="button">У кошик</button>
    ${row.note ? `<details><summary>Деталі</summary><p>${esc(row.note)}</p></details>` : ""}`;
  const img = el.querySelector("img");
  const setQty = wireStepper(el.querySelector(".stepper"), () => row.min, () => qty, (q) => { qty = q; });
  const show = () => {
    img.src = src(photoOf(row));
    img.alt = [name, row.size].filter(Boolean).join(", ");
    el.querySelector(".good__photo small").hidden = !!row.photo;
    el.querySelector(".good__price").textContent = row.price ? money(row.price) + (row.min > 1 ? "/шт." : "") : NO_PRICE;
    el.querySelector(".good__price").classList.toggle("is-open", !row.price);
    el.querySelector(".good__min").textContent = row.min > 1 ? `від ${row.min} шт.` : "";
    setQty(qty);
  };
  if (sizes.length > 1) {
    makeList(el.querySelector(".picker"), `g${id}-size`, sizes.map((s) => ({ text: s.size, side: s.price ? money(s.price) : NO_PRICE })),
      (i) => { row = sizes[i]; show(); });
  }
  el.querySelector(".good__photo").addEventListener("click", () => zoom(sizes, row));
  const add = el.querySelector(".btn");
  let timer;
  add.addEventListener("click", () => {
    addToCart(row, qty);
    add.textContent = "Додано";
    $("live").textContent = `${name} додано в кошик`;
    clearTimeout(timer);
    timer = setTimeout(() => { add.textContent = "У кошик"; }, 1600);
  });
  show();
  return el;
}

// Large photo; other photos of the same product are below it
function zoom(sizes, row) {
  const shots = sizes.filter((s, i) => s.photo && sizes.findIndex((x) => x.photo === s.photo) === i);
  const show = (r) => {
    $("zoom-img").src = src(photoOf(r));
    $("zoom-name").textContent = [r.name, shots.length > 1 && r.size].filter(Boolean).join(", ");
    [...$("zoom-more").children].forEach((b, i) => b.setAttribute("aria-pressed", shots[i].photo === photoOf(r)));
  };
  $("zoom-more").hidden = shots.length < 2;
  $("zoom-more").replaceChildren(...shots.map((s) => {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<img src="${esc(src(s.photo))}" width="72" height="72" alt="${esc(s.size)}">`;
    b.addEventListener("click", () => show(s));
    return b;
  }));
  show(shots.find((s) => s.photo === photoOf(row)) || row);
  $("zoom").showModal();
}
for (const d of document.querySelectorAll("dialog")) {
  d.querySelector(".close").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
}

function showCategory(cat) {
  for (const b of $("filters").children) b.setAttribute("aria-pressed", b.dataset.cat === cat);
  for (const g of $("goods").children) g.hidden = cat !== "Усе" && !g.dataset.categories.split("|").includes(cat);
}

function drawCatalog() {
  const groups = new Map();
  for (const r of rows) groups.set(r.name, [...(groups.get(r.name) || []), r]);
  $("goods").replaceChildren(...[...groups].map(([name, sizes], i) => makeCard(name, sizes, i)));
  $("goods").removeAttribute("aria-busy");

  // Known categories keep their order; a new one added to the table appears at the end
  const used = new Set(rows.flatMap((r) => r.categories));
  const known = CATEGORIES.filter((c) => c === "Усе" || used.delete(c));
  $("filters").innerHTML = [...known, ...used].map((c) => `<button type="button" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  showCategory("Усе");
}
$("filters").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) showCategory(b.dataset.cat);
});

/* ---------- Cart ---------- */

const KEY = "solodka-mimi-cart";
let cart = []; // { row, qty, wish }

function saveCart() {
  try { localStorage.setItem(KEY, JSON.stringify(cart.map(({ row, qty, wish }) => [row.name, row.size, qty, wish]))); } catch { /* private mode */ }
}
// Prices are always taken from the catalogue, never from the saved cart
function restoreCart() {
  try {
    cart = (JSON.parse(localStorage.getItem(KEY)) || []).map(([name, size, qty, wish]) => {
      const row = rows.find((r) => r.name === name && r.size === size);
      return row && { row, qty: clampQty(qty, row.min), wish: wish || "" };
    }).filter(Boolean);
  } catch { cart = []; }
}
function addToCart(row, qty, wish = "") {
  const line = cart.find((l) => l.row === row && l.wish === wish);
  if (line) line.qty = clampQty(line.qty + qty, row.min);
  else cart.push({ row, qty, wish });
  $("thanks").hidden = true;
  drawCart();
}

const lineSum = ({ row, qty }) => (row.price ? money(row.price * qty) : NO_PRICE);
function totals() {
  const sum = cart.reduce((s, l) => s + (l.row.price || 0) * l.qty, 0);
  const open = cart.some((l) => !l.row.price);
  return { sum, open, text: sum ? money(sum) + (open ? " + уточнення" : "") : NO_PRICE };
}
function drawTotals() {
  const { text, open } = totals();
  const count = cart.reduce((s, l) => s + l.qty, 0);
  $("top-count").textContent = count;
  $("cart-total").textContent = $("bar-total").textContent = text;
  $("bar-count").textContent = `У кошику ${count} шт.`;
  $("cart-note").hidden = !open;
  $("cart-note").textContent = "Ціну позицій без вартості Марія уточнить, у суму вони не входять.";
  updateBar();
  saveCart();
}
function drawCart() {
  const filled = cart.length > 0;
  $("cart-empty").hidden = filled || !$("thanks").hidden;
  $("order-body").hidden = !filled;
  $("cart-list").replaceChildren(...cart.map((line) => {
    const { row } = line;
    const li = document.createElement("li");
    li.innerHTML = `<img src="${esc(src(photoOf(row)))}" width="72" height="72" alt="">
      <div class="line__name"><b>${esc(row.name)}</b><span>${esc(row.size)}</span>${line.wish ? `<span>Побажання: ${esc(line.wish)}</span>` : ""}</div>
      <div class="line__qty">${stepper(row, line.qty)}${row.min > 1 ? `<span>від ${row.min} шт.</span>` : ""}</div>
      <b class="line__sum">${lineSum(line)}</b>
      <button class="line__del" type="button" aria-label="Прибрати: ${esc(row.name)}">Прибрати</button>`;
    wireStepper(li.querySelector(".stepper"), () => row.min, () => line.qty, (q) => {
      line.qty = q;
      li.querySelector(".line__sum").textContent = lineSum(line);
      drawTotals();
    });
    li.querySelector(".line__del").addEventListener("click", () => {
      cart = cart.filter((l) => l !== line);
      drawCart();
      const next = document.querySelector(".line__del") || $("cart-empty").querySelector("a");
      next.focus({ preventScroll: true });
    });
    return li;
  }));
  drawTotals();
}

// The bottom bar on phones hides while the order section is on screen
let orderVisible = false;
const updateBar = () => { $("bar").hidden = !cart.length || orderVisible; };
new IntersectionObserver(([e]) => { orderVisible = e.isIntersecting; updateBar(); }).observe($("order"));

/* ---------- Checkout ---------- */

const form = $("form"), f = form.elements;
const DATE_HINT = $("date-hint").textContent;
const date = makeCalendar($("date-picker"), "l-date", (v) => {
  const soon = v && v < addDays(3);
  $("date-hint").textContent = soon ? "До цієї дати менше 3 днів. Марія приймає замовлення мінімум за 3-7 днів, тож спершу зателефонуйте: 098 617 59 84." : DATE_HINT;
  $("date-hint").classList.toggle("is-soon", !!soon);
});

const WAYS = {
  "Самовивіз у Рівному": "Вул. Біла, в обумовлений час.",
  "Доставка по Рівному": "За тарифами таксі, оплачується окремо.",
  "Нова пошта": "Доставка й пакування оплачуються окремо. Післяплатою Марія не відправляє.",
};
function showWay() {
  for (const el of form.querySelectorAll("[data-way]")) {
    el.hidden = el.dataset.way !== f.way.value;
    for (const i of el.querySelectorAll("input")) i.required = !el.hidden;
  }
  $("way-hint").textContent = WAYS[f.way.value];
}
form.addEventListener("change", (e) => { if (e.target.name === "way") { showWay(); $("error").hidden = true; } });
showWay();

const MESSAGES = {
  name: "Вкажіть ім’я", phone: "Вкажіть телефон", address: "Вкажіть адресу доставки в Рівному",
  city: "Вкажіть місто", branch: "Вкажіть номер відділення Нової пошти",
};
function problem(field) {
  const v = field.value.trim();
  if (field.required && !v) return MESSAGES[field.name];
  if (field.name === "phone" && !/^(\+?38)?0\d{9}$/.test(v.replace(/[\s()-]/g, ""))) return "Перевірте номер телефону, наприклад 098 000 00 00";
  return "";
}
// Marks every wrong field, shows the first message, focuses the first field
function validate(frm, extra = []) {
  const bad = [...frm.querySelectorAll("input[required]")].map((field) => {
    const msg = problem(field);
    if (msg) field.setAttribute("aria-invalid", "true"); else field.removeAttribute("aria-invalid");
    return { field, msg };
  }).concat(extra).filter((b) => b.msg);
  bad.sort((a, b) => (a.field.compareDocumentPosition(b.field) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  const error = frm.querySelector(".error");
  error.hidden = !bad.length;
  if (bad.length) { error.textContent = bad[0].msg; bad[0].field.focus(); }
  return !bad.length;
}
for (const frm of [form, $("ask-form")]) {
  frm.addEventListener("input", (e) => {
    e.target.removeAttribute("aria-invalid");
    frm.querySelector(".error").hidden = true;
  });
}

$("pay").addEventListener("click", () => { $("pay-notice").hidden = false; });

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  $("pay-notice").hidden = true;
  const dateMsg = !date.value ? "Оберіть дату" : date.value !== clampDay(date.value) ? "Ця дата вже недоступна, оберіть іншу" : "";
  if (dateMsg) date.btn.setAttribute("aria-invalid", "true");
  if (!cart.length || !validate(form, [{ field: date.btn, msg: dateMsg }])) return;

  const way = f.way.value;
  const where = { "Доставка по Рівному": f.address.value.trim(), "Нова пошта": `${f.city.value.trim()}, відділення ${f.branch.value.trim()}` }[way];
  await sendToTelegram([
    "Нове замовлення",
    ...cart.map((l) => `${[l.row.name, l.row.size].filter(Boolean).join(", ")}: ${l.qty} шт., ${lineSum(l)}${l.wish ? ` (побажання: ${l.wish})` : ""}`),
    `Разом: ${totals().text}`,
    `Ім’я: ${f.name.value.trim()}`,
    `Телефон: ${f.phone.value.trim()}`,
    `Дата: ${longDate(date.value)}`,
    `Отримання: ${way}${where ? `, ${where}` : ""}`,
    f.card.value.trim() && `Листівка: ${f.card.value.trim()}`,
    f.comment.value.trim() && `Коментар: ${f.comment.value.trim()}`,
  ]);
  $("thanks-sum").textContent = `${way}, ${longDate(date.value)}. Разом: ${totals().text}.`;
  cart = [];
  f.card.value = f.comment.value = "";
  date.set("");
  $("thanks").hidden = false;
  drawCart();
  $("order").scrollIntoView();
  $("thanks").focus({ preventScroll: true });
});
$("again").addEventListener("click", () => {
  $("thanks").hidden = true;
  drawCart();
  $("catalog").scrollIntoView();
});

/* ---------- Workshop request ---------- */

const dialog = $("ask-dialog"), askForm = $("ask-form");
$("ask").addEventListener("click", () => {
  askForm.hidden = false;
  $("ask-thanks").hidden = true;
  dialog.showModal();
});
$("ask-thanks").querySelector("button").addEventListener("click", () => dialog.close());
askForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!validate(askForm)) return;
  const a = askForm.elements;
  await sendToTelegram([`Заявка: ${a.topic.value}`, `Ім’я: ${a.name.value.trim()}`, `Телефон: ${a.phone.value.trim()}`, a.comment.value.trim() && `Коментар: ${a.comment.value.trim()}`]);
  askForm.reset();
  askForm.hidden = true;
  $("ask-thanks").hidden = false;
  $("ask-thanks").focus();
});

/* ---------- Box builder ---------- */

function startBuilder() {
  const b = $("builder"), el = b.elements, submit = b.querySelector("[type=submit]");
  const sizesOf = (name) => rows.filter((r) => r.name === name).map((row) => {
    const [, cm, macarons] = row.size.match(/Діаметр (\d+) см(?:, (\d+) макарон)?/) || [];
    return cm && { row, cm: Number(cm), macarons: Number(macarons) || 0 };
  }).filter(Boolean);
  const box = makeBox(document.querySelector(".box__stage"));
  let current = null, cm = 30;

  const update = () => {
    const pair = BOX_PRODUCTS[el.kind.value];
    const sizes = sizesOf(el.macaron.checked ? pair.macaron : pair.plain);
    current = sizes.find((s) => s.cm === cm) || sizes[0];
    if (!current) { $("builder").hidden = $("box").hidden = true; return; } // these products left the catalogue
    cm = current.cm;
    $("box-sizes").innerHTML = sizes.map((s) => `<label><input type="radio" name="cm" value="${s.cm}"${s === current ? " checked" : ""}><span>${s.cm}</span></label>`).join("");
    const withMacaron = sizesOf(pair.macaron).find((s) => s.cm === cm);
    $("box-macaron").textContent = withMacaron ? `Додати ${withMacaron.macarons} макарон` : "Додати макарон";
    $("box-price").textContent = current.row.price ? money(current.row.price) : NO_PRICE;
    submit.disabled = false;
    box.show({ kind: el.kind.value, cm, macarons: current.macarons });
  };
  b.addEventListener("change", (e) => {
    if (e.target.name === "cm") cm = Number(e.target.value);
    update();
    if (e.target.name === "cm") b.querySelector("[name=cm]:checked").focus({ preventScroll: true });
  });
  let timer;
  b.addEventListener("submit", (e) => {
    e.preventDefault();
    addToCart(current.row, current.row.min, box.wish());
    submit.textContent = "Додано";
    $("live").textContent = `${current.row.name} додано в кошик`;
    clearTimeout(timer);
    timer = setTimeout(() => { submit.textContent = "У кошик"; }, 1600);
  });
  $("box-shuffle").addEventListener("click", () => box.shuffle());
  update();
}

/* ---------- Start ---------- */

loadCatalog().then((list) => {
  rows = list;
  drawCatalog();
  restoreCart();
  drawCart();
  startBuilder();
}).catch((err) => {
  console.error(err);
  $("goods").removeAttribute("aria-busy");
  $("goods").innerHTML = `<p class="goods__fail">Каталог не завантажився. Оновіть сторінку або зателефонуйте: <a href="tel:+380986175984">098 617 59 84</a>.</p>`;
});
