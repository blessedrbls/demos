// LaVanda (Чернігів): demo site. No prices in the source screenshots, so every item is "ціна за запитом".
const TG = "https://t.me/+380975982095";

// type: "bouquet" or "box" (composition in a box or basket)
const items = [
  { name: "Гортензії ніжного міксу", img: "hydrangea-mix", type: "bouquet" },
  { name: "Півонії з гортензією", img: "peonies", type: "bouquet" },
  { name: "Кущові троянди з альстромерією", img: "pink-roses-alstroemeria", type: "bouquet" },
  { name: "Бордові хризантеми й троянди", img: "dahlia-roses", type: "bouquet" },
  { name: "Гортензія з трояндами й ромашками", img: "hydrangea-chrysanthemum", type: "bouquet" },
  { name: "Яскравий мікс з альстромерією", img: "roses-alstroemeria-bright", type: "bouquet" },
  { name: "Рожеві троянди з ромашками", img: "pink-spray-roses", type: "bouquet" },
  { name: "Блакитна гортензія з трояндами", img: "blue-hydrangea-bouquet", type: "bouquet" },
  { name: "Білі кущові троянди", img: "white-spray-roses", type: "bouquet" },
  { name: "Білий букет з хризантем", img: "white-chrysanthemum", type: "bouquet" },
  { name: "Гербери й троянди в коробці", img: "box-gerbera", type: "box" },
  { name: "Кошик з трояндами й гортензією", img: "basket-roses", type: "box" },
  { name: "Блакитна гортензія в коробці", img: "box-blue-hydrangea", type: "box" },
  { name: "Коралові троянди в коробці", img: "box-coral-roses", type: "box" },
  { name: "Бузкові кущові троянди", img: "lilac-roses-box", type: "box" },
  { name: "Персикові троянди в коробці LaVanda", img: "lavanda-box", type: "box" },
  { name: "Ніжна композиція в коробці", img: "basket-lisianthus", type: "box" },
];

const grid = document.getElementById("bouquets");
grid.innerHTML = items.map((b) => `
  <article class="card" data-type="${b.type}">
    <img src="images/${b.img}.jpg" alt="${b.name}" loading="lazy">
    <div class="card__body">
      <h3>${b.name}</h3>
      <p class="card__price">Ціна за запитом</p>
      <button class="btn btn--primary btn--block" data-order="Хочу замовити «${b.name}». Підкажіть, будь ласка, ціну та коли можлива доставка.">Замовити</button>
    </div>
  </article>`).join("");

// Catalog filter
const tabs = document.querySelectorAll(".tab");
tabs.forEach((tab) => tab.addEventListener("click", () => {
  tabs.forEach((t) => {
    const on = t === tab;
    t.classList.toggle("is-active", on);
    t.setAttribute("aria-selected", on);
  });
  const f = tab.dataset.filter;
  grid.querySelectorAll(".card").forEach((c) => {
    c.hidden = f !== "all" && c.dataset.type !== f;
  });
}));

// Floating Telegram button: hidden while the hero (with its own buttons) is on screen
const fab = document.querySelector(".fab");
const hero = document.querySelector(".hero");
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => fab.classList.toggle("is-hidden", entry.isIntersecting), { threshold: 0.25 }).observe(hero);
}

// Toast
const toast = document.getElementById("toast");
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 4500);
}

// Opens the Telegram chat with the text prefilled. The text is also copied,
// because some Telegram clients ignore ?text= for chats opened by phone number.
function openTelegram(text) {
  const msg = `Вітаю! ${text}`;
  try { navigator.clipboard?.writeText(msg).catch(() => {}); } catch (e) {}
  window.open(`${TG}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  showToast("Відкриваємо Telegram. Текст скопійовано: вставте його, якщо поле повідомлення порожнє.");
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-order]");
  if (btn) openTelegram(btn.dataset.order);
});

// Wedding request form
const form = document.getElementById("weddingForm");
const err = document.getElementById("formErr");
const dateInput = form.elements.date;
dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const date = dateInput.value;
  const place = form.elements.place.value.trim();
  const guests = parseInt(form.elements.guests.value, 10);
  const wishes = form.elements.wishes.value.trim();

  let msg = "";
  if (!date) msg = "Оберіть дату весілля.";
  else if (date < dateInput.min) msg = "Дата весілля не може бути в минулому.";
  else if (!place) msg = "Вкажіть місце святкування.";
  else if (!guests || guests < 1 || guests > 1000) msg = "Вкажіть кількість гостей (від 1 до 1000).";
  err.textContent = msg;
  err.hidden = !msg;
  if (msg) return;

  const nice = new Date(date + "T12:00").toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" });
  const lines = [
    "Хочу замовити весільне оформлення.",
    `Дата весілля: ${nice}`,
    `Місце: ${place}`,
    `Кількість гостей: ${guests}`,
  ];
  if (wishes) lines.push(`Побажання: ${wishes}`);
  openTelegram(lines.join("\n"));
});
