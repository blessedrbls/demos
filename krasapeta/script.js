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

/* ---------- Breed picker ---------- */

const $ = (id) => document.getElementById(id);
const form = $("form");
const f = form.elements;

$("breeds").innerHTML = BREEDS.map((b) => `<button type="button" data-id="${b.id}">${b.name}</button>`).join("");
f.breed.innerHTML = '<option value="">Оберіть породу</option>' +
  [...BREEDS.map((b) => b.name), "Інша порода або тварина"].map((n) => `<option>${n}</option>`).join("");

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

  f.breed.value = b.name;
}

$("breeds").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (btn) showBreed(btn.dataset.id);
});
$("book-breed").addEventListener("click", () => {
  $("booking").scrollIntoView();
  f.service.focus({ preventScroll: true });
});
showBreed("york");

/* ---------- Booking form ---------- */

const pad = (n) => String(n).padStart(2, "0");
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Start times every 30 minutes; the last one is 17:30 because the salon closes at 18:00
const SLOTS = [];
for (let m = 10 * 60; m < 18 * 60; m += 30) SLOTS.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);

function refreshTimes() {
  const now = new Date();
  f.date.min = isoDay(now);
  const nowTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const keep = f.time.value;
  const free = SLOTS.filter((t) => f.date.value !== isoDay(now) || t > nowTime);
  f.time.innerHTML = `<option value="">${free.length ? "Час" : "Немає"}</option>` + free.map((t) => `<option>${t}</option>`).join("");
  f.time.value = free.includes(keep) ? keep : "";
}
f.date.addEventListener("change", refreshTimes);
refreshTimes();

function problem(field) {
  const v = field.value.trim();
  if (field.name === "date" && field.validity.badInput) return "Перевірте дату";
  if (field.required && !v) {
    return {
      breed: "Оберіть породу", service: "Оберіть послугу", owner: "Вкажіть ваше ім'я", phone: "Вкажіть телефон",
      pet: "Вкажіть ім'я улюбленця", date: "Оберіть дату", time: "Оберіть час з 10:00 до 18:00",
    }[field.name];
  }
  if (field.name === "phone" && !/^(\+?38)?0\d{9}$/.test(v.replace(/[\s()-]/g, ""))) return "Перевірте номер телефону, наприклад 093 000 00 00";
  if (field.name === "date" && v < isoDay(new Date())) return "Ця дата вже минула, оберіть іншу";
  return "";
}

form.addEventListener("input", (e) => {
  e.target.removeAttribute("aria-invalid");
  $("error").hidden = true;
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  refreshTimes();
  let first = null;
  for (const field of f) {
    if (!field.name) continue;
    const msg = problem(field);
    if (msg) field.setAttribute("aria-invalid", "true"); else field.removeAttribute("aria-invalid");
    if (msg && !first) first = { field, msg };
  }
  if (first) {
    $("error").textContent = first.msg;
    $("error").hidden = false;
    first.field.focus();
    return;
  }

  $("error").hidden = true;
  const submit = form.querySelector("[type=submit]");
  submit.disabled = true;
  try {
    await sendToTelegram(Object.fromEntries(new FormData(form)));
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
  for (const n of ["pet", "service", "comment", "time"]) f[n].value = "";
  $("thanks").hidden = true;
  form.hidden = false;
  f.breed.focus();
});
