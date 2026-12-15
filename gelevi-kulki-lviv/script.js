"use strict";

/* ---------- Placeholder drawings (replace with real photos) ---------- */
const C = { rasp: "#d3194f", rose: "#f0718f", blush: "#f9a9bc", white: "#fffafa", wine: "#8c1237", silver: "#c9c3cb", gold: "#e2b45c", blue: "#8fbfe0", sky: "#c3def0" };
const STRING = "#8a5566";

const shine = (x, y, r, c) => `<path d="M${x - r * .6} ${y - r * .1}Q${x - r * .6} ${y - r * .65} ${x - r * .12} ${y - r * .8}" fill="none" stroke="${c === C.white ? C.blush : "#fff"}" stroke-opacity=".75" stroke-width="${r * .13}" stroke-linecap="round"/>`;
const round = (x, y, r, c, extra = "") =>
  `<path d="M${x} ${y + r * 1.08}l${-r * .16} ${r * .22}h${r * .32}z" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="${c}"/>${shine(x, y, r, c)}${extra}`;
const ball = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>${shine(x, y, r, c)}`;
const heart = (x, y, s, c) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 .95C-1.35 .1-1.1-.9-.5-.9-.2-.9 0-.7 0-.5 0-.7 .2-.9 .5-.9 1.1-.9 1.35 .1 0 .95Z" fill="${c}"/>${shine(x - s * .08, y + s * .05, s, c)}`;
function star(x, y, s, c) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .52 : s;
    return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
  });
  return `<polygon points="${pts.join(" ")}" fill="${c}" stroke="${c}" stroke-width="${s * .3}" stroke-linejoin="round"/>${shine(x + s * .1, y + s * .2, s * .7, c)}`;
}
const label = (x, y, size, t, c = C.white) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="800" font-size="${size}" fill="${c}">${t}</text>`;
const digit = (x, y, size, t, c) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="800" font-size="${size}" fill="${c}" stroke="${c}" stroke-width="${size * .12}" stroke-linejoin="round">${t}</text>`;
const line = (x, y, tx, ty) => `<path d="M${x} ${y}Q${x} ${(y + ty) / 2} ${tx} ${ty}" fill="none" stroke="${STRING}" stroke-width="1.2"/>`;
const weight = (x, y) => `<path d="M${x - 11} ${y}h22l-4 14h-14z" fill="${C.wine}"/>`;
const bow = (x, y, c = C.rasp) => `<path d="M${x} ${y}l-13-8v16zM${x} ${y}l13-8v16z" fill="${c}"/><circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`;

// Bunch: [x, y, size, colour, shape] tied at one point
const shapes = { round, heart, star };
const bunch = (items, tx = 100, ty = 184) =>
  items.map(([x, y, r, , s]) => line(x, y + r * (s === "star" ? .5 : .8), tx, ty)).join("") +
  items.map(([x, y, r, c, s = "round"]) => shapes[s](x, y, r, c)).join("") + bow(tx, ty);

function animal(kind, c, inner) {
  const ears = kind === "bunny"
    ? `<ellipse cx="78" cy="36" rx="13" ry="32" fill="${c}"/><ellipse cx="122" cy="36" rx="13" ry="32" fill="${c}"/><ellipse cx="78" cy="38" rx="6" ry="21" fill="${inner}"/><ellipse cx="122" cy="38" rx="6" ry="21" fill="${inner}"/>`
    : `<circle cx="64" cy="54" r="19" fill="${c}"/><circle cx="136" cy="54" r="19" fill="${c}"/><circle cx="64" cy="54" r="9" fill="${inner}"/><circle cx="136" cy="54" r="9" fill="${inner}"/>`;
  return `${line(100, 150, 100, 200)}${ears}<ellipse cx="100" cy="94" rx="53" ry="47" fill="${c}"/><ellipse cx="100" cy="109" rx="22" ry="16" fill="${inner}"/><circle cx="80" cy="86" r="5" fill="#3b1322"/><circle cx="120" cy="86" r="5" fill="#3b1322"/><ellipse cx="100" cy="102" rx="6" ry="4.5" fill="#3b1322"/><path d="M92 112q8 7 16 0" fill="none" stroke="#3b1322" stroke-width="2.5" stroke-linecap="round"/>${shine(84, 88, 46, c)}${bow(100, 148)}`;
}

// Garland of balls along an ellipse arc, angles in degrees
function garland(cx, cy, rx, ry, from, to, n, colours) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const a = (from + (to - from) * i / (n - 1)) * Math.PI / 180;
    const r = [13, 9, 15, 10][i % 4], off = i % 2 ? 5 : -4;
    out += ball(+(cx + (rx + off) * Math.cos(a)).toFixed(1), +(cy + (ry + off) * Math.sin(a)).toFixed(1), r, colours[i % colours.length]);
  }
  return out;
}
const floor = `<path d="M0 178h200v44H0z" fill="#f9cbd6"/>`;
const pinks = [C.rasp, C.blush, C.white, C.rose];

function fountain(cx, colours, top = "", r = 17) {
  const pos = [[0, 50], [-19, 72], [19, 76], [-3, 94], [-21, 112], [18, 116], [0, 134]];
  return pos.map(([dx, y]) => line(cx + dx, y, cx, 178)).join("") + top +
    pos.slice(top ? 1 : 0).reverse().map(([dx, y], i) => round(cx + dx, y, r, colours[i % colours.length])).join("") + weight(cx, 178);
}
const confetti = (x, y, r) => [[-.4, .2], [.1, .5], [.4, .1], [-.1, -.2], [.35, -.4], [-.2, .7], [.5, .5], [0, .1]]
  .map(([a, b], i) => `<circle cx="${x + a * r}" cy="${y + b * r}" r="${r * .08}" fill="${[C.rasp, C.gold, C.rose][i % 3]}"/>`).join("");

/* ---------- Catalogue. Prices are examples. ---------- */
const catalog = [
  { id: "figures", name: "Фігурні", items: [
    { id: "digit", name: "Цифра з фольги", price: 450, art: () => line(100, 140, 100, 200) + digit(100, 140, 130, "5", C.rose) },
    { id: "bear", name: "Ведмедик", price: 380, art: () => animal("bear", "#d59a72", "#f4d9c3") },
    { id: "bunny", name: "Зайчик", price: 380, art: () => animal("bunny", C.white, C.blush) },
    { id: "star", name: "Велика зірка", price: 290, art: () => line(100, 140, 100, 200) + star(100, 94, 62, C.gold) }
  ] },
  { id: "round", name: "Круглі", items: [
    { id: "pink7", name: "Зв'язка «Рожевий настрій», 7 кульок", price: 560, art: () => bunch([[62, 50, 22, C.blush], [138, 50, 22, C.rasp], [100, 36, 23, C.white], [44, 88, 22, C.rasp], [156, 88, 22, C.blush], [82, 82, 23, C.rose], [119, 92, 23, C.white]]) },
    { id: "confetti", name: "Кульки з конфеті, 5 шт.", price: 480, art: () => bunch([[60, 54, 25, C.white], [140, 54, 25, C.white], [100, 42, 26, C.blush], [76, 98, 25, C.blush], [126, 98, 25, C.white]]) + confetti(60, 54, 25) + confetti(140, 54, 25) + confetti(126, 98, 25) },
    { id: "giant", name: "Велика кулька з написом", price: 690, art: () => line(100, 150, 100, 200) + round(100, 82, 64, C.rasp) + label(100, 88, 15, "Зі святом,") + label(100, 108, 15, "Оля!") },
    { id: "chrome", name: "Хромовані, 5 шт.", price: 520, art: () => bunch([[58, 58, 25, C.silver], [142, 58, 25, C.silver], [100, 40, 26, C.wine], [76, 100, 25, C.wine], [126, 100, 25, C.silver]]) }
  ] },
  { id: "baby", name: "На виписку з пологового", items: [
    { id: "girl", name: "Набір «Це дівчинка»", price: 1200, art: () => bunch([[46, 78, 22, C.blush], [154, 78, 22, C.blush], [56, 38, 21, C.white], [144, 38, 21, C.rose], [100, 76, 42, C.rasp, "heart"]]) + label(100, 72, 10.5, "Це") + label(100, 85, 10.5, "дівчинка") },
    { id: "boy", name: "Набір «Це хлопчик»", price: 1200, art: () => bunch([[46, 78, 22, C.sky], [154, 78, 22, C.blue], [56, 38, 21, C.blue], [144, 38, 21, C.white], [100, 76, 34, "#3f7fb0", "star"]]) + label(100, 77, 7, "Це") + label(100, 86, 7, "хлопчик") },
    { id: "pram", name: "Візочок з кульками", price: 950, art: () => line(150, 60, 152, 92) + line(168, 80, 152, 92) + round(146, 38, 20, C.white) + round(172, 62, 18, C.rose) + `<path d="M40 100a52 52 0 0 1 52-52v52z" fill="${C.rasp}"/><path d="M40 106h108q-4 42-54 42t-54-42z" fill="${C.blush}"/><path d="M146 108l14-20h14" fill="none" stroke="${C.wine}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="68" cy="164" r="14" fill="${C.wine}"/><circle cx="120" cy="164" r="14" fill="${C.wine}"/><circle cx="68" cy="164" r="5" fill="${C.white}"/><circle cx="120" cy="164" r="5" fill="${C.white}"/>` },
    { id: "car", name: "Прикраса на авто", price: 800, art: () => floor + `<path d="M22 148q0-26 26-28l18-28q4-6 12-6h46q8 0 13 6l20 28q22 2 22 28v12H22z" fill="${C.white}"/><path d="M74 118l12-20h14v20zM108 98h16l15 20h-31z" fill="${C.sky}"/><circle cx="58" cy="162" r="15" fill="#3b1322"/><circle cx="144" cy="162" r="15" fill="#3b1322"/><circle cx="58" cy="162" r="6" fill="${C.silver}"/><circle cx="144" cy="162" r="6" fill="${C.silver}"/>` + line(80, 64, 102, 86) + line(102, 52, 102, 86) + line(126, 64, 102, 86) + round(74, 50, 18, C.blush) + round(130, 50, 18, C.rose) + round(102, 34, 19, C.rasp) + bow(102, 86) }
  ] },
  { id: "hearts", name: "Серця", items: [
    { id: "heart1", name: "Серце з фольги", price: 180, art: () => line(100, 140, 100, 200) + heart(100, 88, 62, C.rasp) },
    { id: "heart5", name: "Зв'язка сердець, 5 шт.", price: 780, art: () => bunch([[58, 54, 29, C.blush, "heart"], [142, 54, 29, C.rasp, "heart"], [100, 40, 30, C.white, "heart"], [74, 100, 29, C.rasp, "heart"], [126, 100, 29, C.rose, "heart"]]) },
    { id: "heartLove", name: "Велике серце з написом", price: 620, art: () => line(100, 150, 100, 200) + heart(100, 88, 72, C.rose) + label(100, 88, 19, "Кохаю") },
    { id: "heartMix", name: "Серце з круглими кульками", price: 690, art: () => bunch([[48, 70, 23, C.white], [152, 70, 23, C.white], [64, 108, 22, C.blush], [136, 108, 22, C.blush], [100, 60, 42, C.rasp, "heart"]]) }
  ] },
  { id: "zones", name: "Фотозони", items: [
    { id: "arch", name: "Арка з кульок", price: 3200, art: () => floor + garland(100, 172, 70, 128, 180, 360, 27, pinks) },
    { id: "ring", name: "Коло з гірляндою", price: 2800, art: () => floor + `<circle cx="100" cy="98" r="72" fill="${C.white}" stroke="${C.gold}" stroke-width="4"/>` + label(115, 94, 11.5, "З днем", C.rasp) + label(115, 109, 11.5, "народження", C.rasp) + garland(100, 98, 72, 72, 75, 235, 18, pinks) },
    { id: "wall", name: "Стіна з кульок", price: 4500, art: () => floor + Array.from({ length: 48 }, (_, i) => ball(30 + (i % 8) * 20, 34 + Math.floor(i / 8) * 27, 13.5, pinks[(i * 3 + Math.floor(i / 8)) % 4])).join("") },
    { id: "year", name: "Фотозона з цифрою", price: 3600, art: () => floor + `<path d="M38 178V60q0-38 62-38t62 38v118z" fill="${C.white}"/>` + digit(100, 164, 100, "1", C.gold) + garland(100, 120, 72, 92, 170, 290, 15, pinks) + garland(150, 168, 24, 8, 180, 360, 5, pinks) }
  ] },
  { id: "fountains", name: "Композиційні фонтани", items: [
    { id: "f7", name: "Фонтан, 7 кульок", price: 650, art: () => fountain(100, pinks) },
    { id: "fstar", name: "Фонтан із зіркою", price: 820, art: () => fountain(100, [C.blush, C.white, C.rose], star(100, 36, 22, C.gold)) },
    { id: "fdigit", name: "Фонтан із цифрою", price: 1050, art: () => fountain(142, pinks, "", 16) + line(60, 130, 60, 178) + digit(60, 130, 82, "3", C.rose) + weight(60, 178) },
    { id: "f2", name: "Пара фонтанів", price: 1250, art: () => fountain(54, [C.rasp, C.white, C.blush], heart(54, 38, 24, C.rasp)) + fountain(146, [C.rasp, C.white, C.blush], heart(146, 38, 24, C.rasp)) }
  ] }
];
const products = new Map(catalog.flatMap((g) => g.items.map((p) => [p.id, p])));
const $ = (id) => document.getElementById(id);
const money = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, " ")} грн`;

/* ---------- Hero ---------- */
$("heroArt").innerHTML = `<svg viewBox="0 0 400 440"><g class="sway">${bunch([
  [110, 100, 46, C.white], [290, 96, 46, C.rose], [200, 66, 48, C.rasp], [66, 190, 45, C.rasp], [334, 186, 45, C.white],
  [148, 178, 56, C.rose, "heart"], [258, 176, 48, C.gold, "star"], [116, 268, 42, C.white], [286, 272, 42, C.rasp], [200, 262, 46, C.wine]
], 200, 424)}</g></svg>`;

/* ---------- Cart ---------- */
const KEY = "gelevi-kulki-cart";
const MAX = 50;
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem(KEY)) || {};
  for (const [id, n] of Object.entries(saved)) if (products.has(id) && Number.isInteger(n) && n > 0) cart[id] = Math.min(n, MAX);
} catch (e) { /* storage unavailable: the cart lives until reload */ }

const lines = () => Object.entries(cart).map(([id, n]) => ({ ...products.get(id), n, sum: products.get(id).price * n }));
const total = () => lines().reduce((s, l) => s + l.sum, 0);
const stepper = (id, name) => `<div class="step"><button type="button" data-id="${id}" data-d="-1" aria-label="Менше: ${name}">−</button><span>${cart[id]}</span><button type="button" data-id="${id}" data-d="1" aria-label="Більше: ${name}">+</button></div>`;
const action = (p) => cart[p.id] ? stepper(p.id, p.name) : `<button class="add" type="button" data-id="${p.id}" data-d="1" aria-label="Додати: ${p.name}">Додати</button>`;

function renderCart() {
  const ls = lines(), sum = total(), count = ls.reduce((s, l) => s + l.n, 0);
  $("cartCount").textContent = count;
  $("cart").innerHTML = ls.length
    ? `<ul class="lines">${ls.map((l) => `<li><b>${l.name}</b><span class="sum">${money(l.sum)}</span>${stepper(l.id, l.name)}<button class="drop" type="button" data-id="${l.id}" data-d="-${MAX}" aria-label="Прибрати: ${l.name}">Прибрати</button></li>`).join("")}</ul>
       <div class="total"><span>Сума від</span><span>${money(sum)}</span></div>
       <p>По телефону зі знижкою 10%: від ${money(Math.round(sum * .9))}. <a href="tel:+380969968950">Зателефонувати</a></p>
       <p>Ціни умовні, наведені як приклад.</p>`
    : `<p>Тут поки порожньо. Додайте композицію, і ми порахуємо суму.</p><a class="btn" href="#catalog">Обрати кульки</a>`;
  $("cartbar").innerHTML = `<span>У кошику: ${count}, від ${money(sum)}</span><span>Оформити</span>`;
  syncBar();
}

function change(id, d) {
  const n = Math.min((cart[id] || 0) + d, MAX);
  if (n > 0) cart[id] = n; else delete cart[id];
  save();
  const slot = document.querySelector(`[data-slot="${id}"]`);
  if (slot) slot.innerHTML = action(products.get(id));
  renderCart();
  $("e-cart").textContent = "";
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* ignore */ } }

document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-d]");
  if (!b) return;
  const area = b.closest("[data-slot]") || $("cart");
  const { id, d } = b.dataset;
  change(id, Number(d));
  // Buttons are re-rendered, so give keyboard focus back
  (area.querySelector(`[data-id="${id}"][data-d="${d}"]`) || area.querySelector("button, a"))?.focus({ preventScroll: true });
});

/* ---------- Catalogue and filters ---------- */
$("filters").innerHTML = [{ id: "all", name: "Усі" }, ...catalog].map((g) => `<button type="button" data-cat="${g.id}" aria-pressed="${g.id === "all"}">${g.name}</button>`).join("");
$("groups").innerHTML = catalog.map((g) => `<section class="group" data-group="${g.id}"><h3>${g.name}</h3><div class="grid">${g.items.map((p) => `
  <article class="card">
    <div class="card__pic"><svg viewBox="0 0 200 222" role="img" aria-label="Малюнок замість фото: ${p.name}">${p.art()}</svg><span>фото-заглушка</span></div>
    <h4>${p.name}</h4>
    <p class="card__price">від ${money(p.price)}</p>
    <div class="card__act" data-slot="${p.id}">${action(p)}</div>
  </article>`).join("")}</div></section>`).join("");

$("filters").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  for (const x of $("filters").children) x.setAttribute("aria-pressed", x === b);
  for (const g of $("groups").children) g.hidden = b.dataset.cat !== "all" && g.dataset.group !== b.dataset.cat;
});

/* ---------- Sticky cart bar: hidden while the order section is on screen ---------- */
let orderVisible = false;
function syncBar() { $("cartbar").hidden = orderVisible || !Object.keys(cart).length; }
new IntersectionObserver(([en]) => { orderVisible = en.isIntersecting; syncBar(); }).observe($("order"));

/* ---------- Order form ---------- */
const form = $("orderForm");
const f = form.elements;
const pad = (n) => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
f.date.min = today();

const delivery = () => f.way.value === "delivery";
form.addEventListener("change", (e) => { if (e.target.name === "way") $("addressField").hidden = !delivery(); });
$("addressField").hidden = !delivery(); // browsers may restore the radio after reload

const checks = {
  name: (v) => v ? "" : "Напишіть, як до вас звертатися",
  phone: (v) => /^(\+?38)?0\d{9}$/.test(v.replace(/[\s()-]/g, "")) ? "" : "Перевірте номер, наприклад +380 96 123 45 67",
  date: (v) => !v ? "Оберіть дату" : v < today() ? "Ця дата вже минула" : "",
  time: (v) => !v ? "Оберіть час" : f.date.value === today() && new Date(`${today()}T${v}`) < new Date() ? "Цей час уже минув" : "",
  address: (v) => !delivery() || v ? "" : "Вкажіть адресу доставки"
};
function check(name) {
  const msg = checks[name](f[name].value.trim());
  $(`e-${name}`).textContent = msg;
  f[name].setAttribute("aria-invalid", Boolean(msg));
  return !msg;
}
form.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid") === "true") check(e.target.name); });

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = Object.keys(checks).filter((n) => !check(n));
  const empty = !Object.keys(cart).length;
  $("e-cart").textContent = empty ? "Кошик порожній. Додайте хоча б одну композицію з каталогу." : "";
  if (bad.length) { f[bad[0]].focus(); return; }
  if (empty) return;

  const val = (n) => f[n].value.trim();
  $("tgText").textContent = [
    "Нове замовлення з сайту",
    ...lines().map((l) => `${l.name} × ${l.n}: від ${money(l.sum)}`),
    `Сума: від ${money(total())}`,
    "",
    `Ім'я: ${val("name")}`,
    `Телефон: ${val("phone")}`,
    `Коли: ${val("date").split("-").reverse().join(".")} о ${val("time")}`,
    delivery() ? `Доставка: ${val("address")}` : "Самовивіз: Торгова, 15",
    ...(val("comment") ? [`Коментар: ${val("comment")}`] : [])
  ].join("\n");

  Object.keys(cart).forEach((id) => change(id, -MAX));
  form.reset();
  $("addressField").hidden = false;
  form.hidden = true;
  $("done").hidden = false;
  $("done").focus({ preventScroll: true });
  $("done").scrollIntoView({ block: "start" });
});

$("again").addEventListener("click", () => {
  $("done").hidden = true;
  form.hidden = false;
  $("catalog").scrollIntoView();
});

renderCart();
