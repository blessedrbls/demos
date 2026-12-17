"use strict";

/* ---------- Breeds, photos, prices (UAH, always "from") ----------
   Prices come from the salon's Instagram price cards (2 July).
   est: true marks an ESTIMATE that is not on the cards: confirm it with the salon.
   cols: weight columns, when the card prices them separately. */

const W4 = ["до\u00a04\u00a0кг", "від\u00a04\u00a0кг"];

const dog = (hygiene, master, top, bath, shed) => [
  { name: "Комплекс", note: "майстер", price: master },
  { name: "Комплекс", note: "топ-грумер", price: top },
  { name: "Гігієна", price: hygiene },
  { name: "Купання", price: bath, est: true },
  { name: "Експрес-линька", price: shed, est: true },
];

const BREEDS = [
  { id: "york", name: "Йорк", photos: ["york-1", "york-2", "york-3", "york-4"],
    rows: dog([600], [800], [1000], [400], [700]) },
  { id: "biewer", name: "Бівер йорк", photos: ["biewer-1", "biewer-2"],
    rows: dog([600], [800], [1000], [400], [700]) },
  { id: "spitz", name: "Шпіц", photos: ["spitz-1", "spitz-2", "spitz-3"], cols: W4,
    rows: dog([700, 800], [800, 900], [1000, 1100], [500, 600], [800, 900]) },
  { id: "maltipoo", name: "Мальтіпу", photos: ["maltipoo-3", "maltipoo-1", "maltipoo-2"], cols: W4,
    rows: dog([700, 800], [900, 1000], [1100, 1200], [500, 600], [800, 900]) },
  { id: "poodle", name: "Пудель", photos: ["poodle-1", "poodle-2", "poodle-3"], cols: W4,
    rows: dog([700, 800], [1000, 1200], [1200, 1400], [500, 600], [800, 900]) },
  { id: "maltese", name: "Мальтійська болонка", photos: ["maltese-1", "maltese-2", "maltese-3", "maltese-4"],
    rows: dog([600], [850], [1050], [400], [700]) },
  { id: "shihtzu", name: "Ши-тцу", photos: ["shihtzu-1", "shihtzu-2", "shihtzu-3"],
    rows: dog([700], [1000], [1200], [500], [800]) },
  { id: "bichon", name: "Бішон фрізе", photos: ["bichon-1", "bichon-2"],
    rows: dog([800], [1000], [1200], [600], [900]) },
  { id: "big", name: "Великі та середні", photos: ["big-1", "big-2"], cols: ["Середні", "Великі"],
    rows: [
      { name: "Комплекс", price: [700, 800] },
      { name: "Гігієна", price: [600, 700], est: true },
      { name: "Купання", price: [500, 600], est: true },
      { name: "Експрес-линька", price: [700, 800], est: true },
    ],
    more: [
      { title: "Комплекс, середні породи", items: [
        ["Англійський бульдог", 900], ["Французький бульдог", 800], ["Джек-рассел гладкошерстий", 800],
        ["Джек-рассел жорсткошерстий", 1000], ["Вельш-коргі", 900], ["Той-тер'єр", 700], ["Мопс", 800], ["Бігль", 800]] },
      { title: "Комплекс, великі породи", items: [
        ["Стаффордширський тер'єр", 900], ["Золотистий ретривер", 1500], ["Німецька вівчарка", 1500],
        ["Ньюфаундленд", 2000], ["Чорний тер'єр", 1500], ["Ротвейлер", 1000], ["Лабрадор", 1000],
        ["Шиба-іну", 800], ["Чау-чау", 1300], ["Самоїд", 1600], ["Акіта", 1600], ["Хаскі", 1400], ["Колі", 1400]] },
    ] },
  { id: "cat", name: "Коти", photos: ["cat-1"],
    rows: [
      { name: "Комплекс", note: "вичісування", price: [700] },
      { name: "Комплекс", note: "вичісування та купання", price: [1000] },
      { name: "Мейн-кун", note: "комплекс", price: [900] },
      { name: "Мейн-кун", note: "комплекс із купанням", price: [1200] },
      { name: "Гігієна", price: [1100], est: true },
      { name: "Купання", price: [500], est: true },
      { name: "Експрес-линька", price: [1200], est: true },
    ] },
];

/* ---------- Telegram ---------- */

/* DEMO STUB: nothing is sent anywhere.
   To go live, put the bot token (from @BotFather) and the salon's chat id here
   and replace the stub line in sendToTelegram() with the fetch below.
   WARNING: anything in this file is public. On the real site keep the token on a
   small server (for example a Cloudflare Worker) and call that from here instead. */
const TELEGRAM_BOT_TOKEN = "";
const TELEGRAM_CHAT_ID = "";

async function sendToTelegram(b) {
  const text = [
    "Новий запис",
    `Порода: ${b.breed}`,
    `Послуга: ${b.service}`,
    `Улюбленець: ${b.pet}`,
    `Власник: ${b.owner}`,
    `Телефон: ${b.phone}`,
    `Коли: ${b.date}, ${b.time}`,
    b.comment && `Коментар: ${b.comment}`,
  ].filter(Boolean).join("\n");

  // const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text }),
  // });
  // if (!res.ok) throw new Error("Telegram " + res.status);

  console.info("sendToTelegram stub, nothing sent:\n" + text);
}

/* ---------- Page ---------- */

const $ = (id) => document.getElementById(id);
const form = $("form");
const f = form.elements;

$("breeds").innerHTML = BREEDS.map((b) => `<button type="button" data-id="${b.id}">${b.name}</button>`).join("");
function showBreed(id) {
  const b = BREEDS.find((x) => x.id === id);
  for (const btn of $("breeds").children) {
    const on = btn.dataset.id === id;
    btn.setAttribute("aria-pressed", on);
    btn.classList.toggle("brush", on);
  }
  $("photos").innerHTML = b.photos.map((p, i) =>
    `<img src="img/${p}.webp" width="800" height="1000" alt="${b.name}, фото роботи ${i + 1}">`).join("");
  $("photos").scrollLeft = 0;

  const cols = b.cols || ["Вартість"];
  $("price-table").innerHTML =
    `<thead><tr><th scope="col">Послуга</th>${cols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>` +
    b.rows.map((r) => `<tr><th scope="row">${r.name}${r.note ? `<small>${r.note}</small>` : ""}</th>` +
      r.price.map((p) => `<td>від ${p}${b.cols ? "" : " грн"}</td>`).join("") + "</tr>").join("") + "</tbody>";
  $("more").innerHTML = (b.more || []).map((m) =>
    `<h3 class="band">${m.title}</h3><ul class="list">` +
    m.items.map(([n, p]) => `<li><b>${n}</b><span>від ${p}</span></li>`).join("") + "</ul>").join("");

  pickers.breed.set(b.name);
}

$("breeds").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (btn) showBreed(btn.dataset.id);
});
$("book-breed").addEventListener("click", () => {
  $("booking").scrollIntoView();
  $("b-service").focus({ preventScroll: true });
});

/* ---------- Booking form ---------- */

const pad = (n) => String(n).padStart(2, "0");
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Start times every 30 minutes; the last one is 17:30 because the salon closes at 18:00
const SLOTS = [];
for (let m = 10 * 60; m < 18 * 60; m += 30) SLOTS.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);

function freeSlots(day) {
  const now = new Date();
  const nowTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  return day === isoDay(now) ? SLOTS.filter((t) => t > nowTime) : SLOTS;
}

const DAYS_AHEAD = 180;
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };
const firstDay = () => addDays(freeSlots(addDays(0)).length ? 0 : 1);
const clampDay = (s) => (s < firstDay() ? firstDay() : s > addDays(DAYS_AHEAD) ? addDays(DAYS_AHEAD) : s);
const fromIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

/* ---------- Pickers in the site's style instead of the system ones ---------- */

const pickers = {};
const closeAll = (except) => Object.values(pickers).forEach((p) => p !== except && p.close());

// Shared part: hidden input with the value, button, popup
function makePicker(name, popup, role) {
  const root = document.querySelector(`[data-picker="${name}"]`);
  const btn = root.querySelector("button");
  const input = root.querySelector("input");
  const placeholder = btn.textContent;
  popup.id = `p-${name}`;
  popup.hidden = true;
  popup.classList.add("popup");
  popup.setAttribute("role", role);
  popup.setAttribute("aria-labelledby", `l-${name}`);
  btn.setAttribute("aria-haspopup", role);
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", popup.id);
  root.append(popup);

  const p = {
    root, btn, input, popup,
    label: (v) => v,
    onset() {},
    set(v) {
      input.value = v;
      btn.textContent = v ? p.label(v) : placeholder;
      btn.removeAttribute("aria-invalid");
      p.onset(v);
    },
    pick(v) { p.set(v); $("error").hidden = true; p.close(true); },
    open() {
      closeAll(p);
      p.render();
      popup.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      popup.scrollIntoView({ block: "nearest" });
      p.onopen?.();
    },
    close(refocus) {
      if (popup.hidden) return;
      popup.hidden = true;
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
  return (pickers[name] = p);
}
document.addEventListener("pointerdown", (e) => closeAll(Object.values(pickers).find((p) => p.root.contains(e.target))));

// List: focus stays on the button, arrows move the highlighted option
function makeList(name, getItems, cols = 1) {
  const p = makePicker(name, document.createElement("ul"), "listbox");
  let items = [], active = 0, typed = "", timer;
  p.btn.setAttribute("role", "combobox");
  if (cols > 1) p.popup.classList.add("slots");

  const highlight = (i) => {
    active = Math.max(0, Math.min(items.length - 1, i));
    [...p.popup.children].forEach((o, k) => o.classList.toggle("is-active", k === active));
    p.btn.setAttribute("aria-activedescendant", `${name}-${active}`);
  };
  p.render = () => {
    items = getItems();
    p.popup.innerHTML = items.map((v, i) => {
      const on = v === p.input.value;
      return `<li id="${name}-${i}" role="option" aria-selected="${on}"${on ? ' class="brush"' : ""}>${v}</li>`;
    }).join("");
  };
  p.onopen = () => highlight(items.indexOf(p.input.value));

  // Keep focus on the button while the mouse is used
  p.popup.addEventListener("mousedown", (e) => e.preventDefault());
  p.popup.addEventListener("click", (e) => {
    const i = [...p.popup.children].indexOf(e.target.closest("li"));
    if (i >= 0) p.pick(items[i]);
  });
  p.popup.addEventListener("mousemove", (e) => {
    const i = [...p.popup.children].indexOf(e.target.closest("li"));
    if (i >= 0 && i !== active) highlight(i);
  });
  p.btn.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const step = { ArrowDown: cols, ArrowUp: -cols, ArrowRight: cols > 1 ? 1 : 0, ArrowLeft: cols > 1 ? -1 : 0 }[e.key];
    if (p.popup.hidden) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); p.open(); }
      return;
    }
    if (step) {
      e.preventDefault();
      if (items[active + step] !== undefined) highlight(active + step);
    } else if (e.key === "Home") { e.preventDefault(); highlight(0); }
    else if (e.key === "End") { e.preventDefault(); highlight(items.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); p.pick(items[active]); }
    else if (e.key.length === 1) {
      clearTimeout(timer);
      typed += e.key.toLowerCase();
      timer = setTimeout(() => { typed = ""; }, 700);
      const i = items.findIndex((v) => v.toLowerCase().startsWith(typed));
      if (i >= 0) highlight(i);
    }
  });
  return p;
}

const MONTHS = ["січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"];
const longDate = (s) => fromIso(s).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" });

function makeCalendar(name) {
  const p = makePicker(name, document.createElement("div"), "dialog");
  const cal = p.popup;
  let day; // the day that has keyboard focus
  cal.classList.add("cal");
  cal.innerHTML = `<div class="cal__head"><button type="button" aria-label="Попередній місяць"></button><span aria-live="polite"></span><button type="button" aria-label="Наступний місяць"></button></div>
    <table role="grid"><thead><tr>${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map((d) => `<th scope="col">${d}</th>`).join("")}</tr></thead><tbody></tbody></table>`;
  const [prev, next] = cal.querySelectorAll(".cal__head button");

  const draw = () => {
    const cur = fromIso(day), y = cur.getFullYear(), m = cur.getMonth();
    cal.querySelector(".cal__head span").textContent = `${MONTHS[m]} ${y}`;
    prev.disabled = isoDay(new Date(y, m, 0)) < firstDay();
    next.disabled = isoDay(new Date(y, m + 1, 1)) > addDays(DAYS_AHEAD);
    const lead = (new Date(y, m, 1).getDay() + 6) % 7, count = new Date(y, m + 1, 0).getDate();
    let html = "<tr>" + "<td></td>".repeat(lead);
    for (let k = 1; k <= count; k++) {
      const v = isoDay(new Date(y, m, k)), on = v === p.input.value;
      html += `<td aria-selected="${on}"><button type="button" class="cal__day${on ? " brush" : ""}" data-day="${v}" aria-label="${longDate(v)}" tabindex="${v === day ? 0 : -1}"${v !== clampDay(v) ? " disabled" : ""}>${k}</button></td>`;
      if ((lead + k) % 7 === 0 && k < count) html += "</tr><tr>";
    }
    cal.querySelector("tbody").innerHTML = html + "</tr>";
  };
  const focusDay = () => cal.querySelector(`[data-day="${day}"]`).focus({ preventScroll: true });
  const shiftMonth = (n) => {
    const d = fromIso(day), last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
    day = clampDay(isoDay(new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last))));
    draw();
  };

  p.label = (s) => fromIso(s).toLocaleDateString("uk-UA", { day: "numeric", month: "long" });
  p.render = () => { day = clampDay(p.input.value || firstDay()); draw(); };
  p.onopen = focusDay;
  prev.addEventListener("click", () => { shiftMonth(-1); if (prev.disabled) focusDay(); });
  next.addEventListener("click", () => { shiftMonth(1); if (next.disabled) focusDay(); });
  cal.addEventListener("click", (e) => {
    const b = e.target.closest(".cal__day");
    if (b) p.pick(b.dataset.day);
  });
  cal.querySelector("tbody").addEventListener("keydown", (e) => {
    const d = fromIso(day), wd = (d.getDay() + 6) % 7;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -wd, End: 6 - wd }[e.key];
    if (e.key === "PageUp" || e.key === "PageDown") shiftMonth(e.key === "PageUp" ? -1 : 1);
    else if (step !== undefined) { d.setDate(d.getDate() + step); day = clampDay(isoDay(d)); draw(); }
    else return;
    e.preventDefault();
    focusDay();
  });
  return p;
}

makeList("breed", () => [...BREEDS.map((b) => b.name), "Інша порода або тварина"]);
makeList("service", () => ["Комплекс", "Гігієна", "Купання", "Експрес-линька", "Інше, напишу в коментарі"]);
makeCalendar("date");
makeList("time", () => freeSlots(f.date.value), 4);
// A time that has already passed today is dropped when the date changes
pickers.date.onset = () => { if (!freeSlots(f.date.value).includes(f.time.value)) pickers.time.set(""); };

showBreed("york");

/* ---------- Comb Molly ---------- */

{
  const box = $("comb"), stage = $("comb-stage"), canvas = stage.querySelector("canvas"), tool = stage.querySelector("svg");
  const ctx = canvas.getContext("2d");
  const SIZE = 800, R = 95, CELL = 50, N = SIZE / CELL;
  const before = new Image();
  let combed, last, done, ready = false;

  const reset = () => {
    combed = new Set();
    last = null;
    done = false;
    ctx.globalCompositeOperation = "source-over";
    ctx.shadowBlur = 0;
    ctx.drawImage(before, 0, 0, SIZE, SIZE);
    box.classList.remove("comb--done");
    box.classList.add("comb--idle");
    $("comb-text").textContent = "Розчешіть Моллі";
    $("comb-btn").textContent = "Показати після";
  };
  const finish = () => {
    done = true;
    box.classList.remove("comb--idle");
    box.classList.add("comb--done");
    $("comb-text").textContent = "Красуня Моллі";
    $("comb-btn").textContent = "Ще раз";
  };
  const stroke = (e) => {
    if (!ready || done) return;
    const r = stage.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * SIZE, y = ((e.clientY - r.top) / r.height) * SIZE;
    box.classList.remove("comb--idle");
    tool.style.setProperty("--x", `${e.clientX - r.left - tool.clientWidth / 2}px`);
    tool.style.setProperty("--y", `${e.clientY - r.top - tool.clientHeight / 2}px`);
    const from = last || { x, y };
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineWidth = R * 2;
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 40;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(x + 0.1, y);
    ctx.stroke();
    // Remember which cells of the photo are combed, finish at 60%
    const steps = Math.ceil(Math.hypot(x - from.x, y - from.y) / CELL) || 1;
    for (let s = 1; s <= steps; s++) {
      const px = from.x + ((x - from.x) * s) / steps, py = from.y + ((y - from.y) * s) / steps;
      for (let i = 0; i < N * N; i++) {
        if (Math.hypot(((i % N) + 0.5) * CELL - px, (Math.floor(i / N) + 0.5) * CELL - py) < R) combed.add(i);
      }
    }
    last = { x, y };
    if (combed.size > N * N * 0.6) finish();
  };

  // A mouse combs by moving over the photo, a finger by dragging sideways
  stage.addEventListener("pointerdown", (e) => { last = null; stroke(e); });
  stage.addEventListener("pointermove", stroke);
  for (const t of ["pointerleave", "pointerup", "pointercancel"]) stage.addEventListener(t, () => { last = null; });
  $("comb-btn").addEventListener("click", () => (done ? reset() : finish()));
  before.onload = () => { ready = true; reset(); };
  before.src = "img/molly-before.webp";
}

/* ---------- Paw trails ---------- */

const walk = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.replace("trail--wait", "trail--walk");
  walk.unobserve(e.target);
}), { threshold: 1 });
document.querySelectorAll(".trail").forEach((t) => {
  [...t.children].forEach((p, i) => { p.style.animationDelay = `${i * 0.16}s`; });
  t.classList.add("trail--wait");
  walk.observe(t);
});

/* ---------- Validation and sending ---------- */

function problem(field) {
  const v = field.value.trim();
  if (field.required && !v) {
    return {
      breed: "Оберіть породу", service: "Оберіть послугу", owner: "Вкажіть ваше ім'я", phone: "Вкажіть телефон",
      pet: "Вкажіть ім'я улюбленця", date: "Оберіть дату", time: "Оберіть час з 10:00 до 18:00",
    }[field.name];
  }
  if (field.name === "phone" && !/^(\+?38)?0\d{9}$/.test(v.replace(/[\s()-]/g, ""))) return "Перевірте номер телефону, наприклад 093 000 00 00";
  if (field.name === "date" && v !== clampDay(v)) return "Ця дата вже недоступна, оберіть іншу";
  if (field.name === "time" && !freeSlots(f.date.value).includes(v)) return "Цей час уже минув, оберіть інший";
  return "";
}

form.addEventListener("input", (e) => {
  e.target.removeAttribute("aria-invalid");
  $("error").hidden = true;
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  closeAll();
  let first = null;
  for (const field of f) {
    if (!field.name) continue;
    const msg = problem(field);
    const target = pickers[field.name]?.btn || field;
    if (msg) target.setAttribute("aria-invalid", "true"); else target.removeAttribute("aria-invalid");
    if (msg && !first) first = { target, msg };
  }
  if (first) {
    $("error").textContent = first.msg;
    $("error").hidden = false;
    first.target.focus();
    return;
  }

  $("error").hidden = true;
  const submit = form.querySelector("[type=submit]");
  submit.disabled = true;
  try {
    await sendToTelegram(Object.fromEntries(new FormData(form)));
    $("thanks-sum").textContent = `${f.pet.value.trim()}, ${longDate(f.date.value)}, ${f.time.value}`;
    form.hidden = true;
    $("thanks").hidden = false;
    $("thanks").focus();
  } catch {
    $("error").textContent = "Не вдалося надіслати запис. Зателефонуйте нам: 093 534 31 95";
    $("error").hidden = false;
  } finally {
    submit.disabled = false;
  }
});

$("again").addEventListener("click", () => {
  f.pet.value = f.comment.value = "";
  pickers.service.set("");
  pickers.time.set("");
  $("thanks").hidden = true;
  form.hidden = false;
  pickers.breed.btn.focus();
});
