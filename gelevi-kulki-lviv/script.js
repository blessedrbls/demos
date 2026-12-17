"use strict";

/* Catalogue. To change a price, a name or an occasion, edit the rows below.
   "tags" are the occasions from FILTERS; items without tags show only under "Усі".
   "demo: true" marks an example price and adds the "демо-ціна" label; remove it once the price is real. */
const FILTERS = [
  ["all", "Усі"],
  ["birthday", "День народження"],
  ["discharge", "Виписка"],
  ["gender", "Гендер-паті"],
  ["her", "Для неї"],
  ["fountain", "Фонтани"],
  ["digits", "Цифри"],
];

const CATALOG = [
  { img: "fontan-barvystyi", name: "Різнокольоровий фонтан", price: "від 500 грн", tags: ["birthday", "fountain"] },
  { img: "cyfra-8", name: "Цифра з фольги, 76‑80 см", price: "280 грн", tags: ["birthday", "digits"] },
  { img: "sertsia-rozhevi", name: "Два рожеві серця", price: "240 грн", tags: ["her"] },
  { img: "cyfry-20-black", name: "Чорні цифри з бордовим фонтаном", price: "від 1500 грн", demo: true, tags: ["birthday", "fountain", "digits"] },
  { img: "cyfra-3-skye", name: "Цифра, зірки та Скай", price: "від 1150 грн", demo: true, tags: ["birthday", "digits"] },
  { img: "fontan-maliatko", name: "Рожевий фонтан з малятком", price: "від 1100 грн", demo: true, tags: ["discharge", "gender", "fountain"] },
  { img: "cyfry-30-rose", name: "Цифри «рожеве золото»", price: "від 850 грн", demo: true, tags: ["birthday", "her", "digits"] },
  { img: "happy-birthday", name: "Прозорі кулі з написом", price: "від 950 грн", demo: true, tags: ["birthday"] },
  { img: "fontan-khrom", name: "Фонтан з хромованих кульок", price: "від 700 грн", demo: true, tags: ["birthday", "her", "fountain"] },
  { img: "baby-girl-figury", name: "Фігури Baby Girl", price: "від 750 грн", demo: true, tags: ["discharge", "gender"] },
  { img: "cyfry-30-red", name: "Червоні цифри та серця під стелею", price: "від 2900 грн", demo: true, tags: ["birthday", "her", "digits"] },
  { img: "cyfry-20-gold", name: "Золоті цифри з великою кулею", price: "від 1200 грн", demo: true, tags: ["birthday", "digits"] },
  { img: "fontan-violet", name: "Фонтан і кульки під стелю", price: "від 2200 грн", demo: true, tags: ["birthday", "fountain"] },
  { img: "cyfry-18-hearts", name: "Срібні цифри з серцями", price: "від 920 грн", demo: true, tags: ["birthday", "her", "digits"] },
  { img: "vypyska-ditiacha", name: "Оформлення дитячої на виписку", price: "від 3200 грн", demo: true, tags: ["discharge", "gender", "fountain"] },
  { img: "cyfry-27-pink", name: "Рожеві цифри з фонтаном", price: "від 1600 грн", demo: true, tags: ["birthday", "her", "fountain", "digits"] },
  { img: "cyfry-12-violet", name: "Фіолетові цифри з фонтаном", price: "від 1300 грн", demo: true, tags: ["birthday", "fountain", "digits"] },
  { img: "novorichna-zona", name: "Новорічна фотозона", price: "від 7500 грн", demo: true, tags: [] },
  { img: "novorichna-tsukerky", name: "Новорічна гірка з цукерками", price: "від 4500 грн", demo: true, tags: [] },
];

/* ---------- Telegram ---------- */

/* DEMO STUB: nothing is sent anywhere.
   To go live, put the bot token (from @BotFather) and the owner's chat id here
   and replace the stub line in sendToTelegram() with the fetch below.
   WARNING: anything in this file is public. On the real site keep the token on a
   small server (for example a Cloudflare Worker) and call that from here instead. */
const TELEGRAM_BOT_TOKEN = "";
const TELEGRAM_CHAT_ID = "";

async function sendToTelegram(order) {
  const text = [
    "Нове замовлення",
    `Композиція: ${order.item} (${order.price})`,
    `Ім'я: ${order.name}`,
    `Телефон: ${order.phone}`,
    `Коли: ${order.date}, ${order.time}`,
    `Адреса: ${order.address}`,
    order.comment && `Коментар: ${order.comment}`,
  ].filter(Boolean).join("\n");

  // const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text }),
  // });
  // if (!res.ok) throw new Error("Telegram " + res.status);

  console.info("sendToTelegram stub, nothing sent:\n" + text);
}

/* ---------- Catalogue and filter ---------- */

const DEMO_LABEL = ' <small class="demo-price">демо-ціна</small>';
const $ = (id) => document.getElementById(id);
const grid = $("grid");

CATALOG.forEach((item, i) => {
  const li = document.createElement("li");
  li.className = "card";
  li.innerHTML = `
    <img src="img/${item.img}.webp" width="400" height="500" alt="${item.name}"${i > 3 ? ' loading="lazy"' : ""}>
    <h3>${item.name}</h3>
    <p>${item.price}${item.demo ? DEMO_LABEL : ""}</p>
    <button class="btn" type="button" aria-label="Замовити: ${item.name}">Замовити</button>`;
  const img = li.querySelector("img");
  const ready = () => img.classList.add("ready");
  if (img.complete) ready();
  else { img.addEventListener("load", ready); img.addEventListener("error", ready); }
  li.querySelector("button").addEventListener("click", () => openOrder(item));
  grid.append(li);
});

FILTERS.forEach(([id, label]) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.setAttribute("aria-pressed", id === "all");
  b.addEventListener("click", () => {
    for (const other of $("filters").children) other.setAttribute("aria-pressed", other === b);
    CATALOG.forEach((item, i) => { grid.children[i].hidden = id !== "all" && !item.tags.includes(id); });
  });
  $("filters").append(b);
});

/* ---------- Order window ---------- */

const modal = $("modal");
const form = $("form");
let picked = null;

const pad = (n) => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const now = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

function openOrder(item) {
  picked = item;
  $("pickedImg").src = `img/${item.img}.webp`;
  $("pickedName").textContent = item.name;
  $("pickedPrice").innerHTML = item.price + (item.demo ? DEMO_LABEL : "");
  $("f-date").min = today();
  form.hidden = false;
  $("done").hidden = true;
  modal.setAttribute("aria-labelledby", "modalTitle");
  document.body.classList.add("locked");
  modal.showModal();
  modal.scrollTop = 0;
  $("modalTitle").focus({ preventScroll: true }); // keeps the phone keyboard closed until a field is tapped
}

modal.addEventListener("close", () => document.body.classList.remove("locked"));
$("close").addEventListener("click", () => modal.close());
$("doneClose").addEventListener("click", () => modal.close());
// A press that both starts and ends on the backdrop closes the window
let downOnBackdrop = false;
const outside = (e) => {
  const r = modal.getBoundingClientRect();
  return e.target === modal && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
};
modal.addEventListener("pointerdown", (e) => { downOnBackdrop = outside(e); });
modal.addEventListener("click", (e) => { if (downOnBackdrop && outside(e)) modal.close(); });

const CHECKS = {
  name: (v) => v ? "" : "Вкажіть ім'я",
  phone: (v) => /^(\+?38)?0\d{9}$/.test(v.replace(/[\s()-]/g, "")) ? "" : "Вкажіть номер, наприклад 096 000 00 00",
  date: (v) => !v ? "Оберіть дату" : v < today() ? "Ця дата вже минула" : "",
  time: (v, all) => !v ? "Оберіть час" : all.date === today() && v < now() ? "Цей час уже минув" : "",
  address: (v) => v ? "" : "Вкажіть адресу доставки",
};

const values = () => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));

function check(name, all) {
  const msg = CHECKS[name](all[name], all);
  $("e-" + name).textContent = msg;
  form.elements[name].setAttribute("aria-invalid", !!msg);
  return !msg;
}

form.addEventListener("input", (e) => {
  if (e.target.getAttribute("aria-invalid") === "true") check(e.target.name, values());
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const all = values();
  const bad = Object.keys(CHECKS).filter((name) => !check(name, all));
  if (bad.length) { form.elements[bad[0]].focus(); return; }

  $("e-form").textContent = "";
  $("submit").disabled = true;
  try {
    await sendToTelegram({ item: picked.name, price: picked.price, ...all });
    form.reset();
    form.hidden = true;
    $("done").hidden = false;
    modal.setAttribute("aria-labelledby", "doneTitle");
    modal.scrollTop = 0;
    $("doneTitle").focus();
  } catch {
    $("e-form").textContent = "Не вдалося відправити. Зателефонуйте нам: 096 996 89 50";
  } finally {
    $("submit").disabled = false;
  }
});
