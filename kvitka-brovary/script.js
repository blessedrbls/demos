// Kvitka (Бровари): demo site. No prices are known for bouquets, so there is no budget filter.
const TG = "https://t.me/+380733931010";

const bouquets = [
  { name: "Рожеві троянди у вазі", img: "pink-roses-vase" },
  { name: "Червоні троянди з бантом", img: "red-roses" },
  { name: "Біло-рожеві троянди", img: "pink-white-roses" },
  { name: "Сині троянди", img: "blue-roses" },
  { name: "Велика куля з рожевих троянд", img: "pink-roses-ball" },
  { name: "Мікс троянд", img: "mix-roses" },
  { name: "Малинові троянди", img: "pink-roses" },
  { name: "Червоно-рожеві троянди", img: "red-pink-roses" },
  { name: "Троянди чотирьох кольорів", img: "four-colors" },
  { name: "Троянди та ведмедик", img: "bear-roses" },
  { name: "Гортензії в кошику", img: "hydrangea-basket" },
  { name: "Півонії", img: "peonies" },
  { name: "Тюльпани мікс", img: "tulips-mix" },
  { name: "Червоні тюльпани", img: "red-tulips" },
  { name: "Білі хризантеми", img: "white-chrysanthemum" },
  { name: "Хризантеми з зеленню", img: "green-white" },
];

const grid = document.getElementById("bouquets");
grid.innerHTML = bouquets.map((b) => `
  <article class="card">
    <img src="images/${b.img}.jpg" alt="${b.name}" loading="lazy">
    <div class="card__body">
      <h3>${b.name}</h3>
      <p class="card__price">Ціна за запитом</p>
      <button class="btn btn--primary btn--block" data-order="Хочу замовити букет «${b.name}». Підкажіть, будь ласка, ціну.">Замовити</button>
    </div>
  </article>`).join("");

const toast = document.getElementById("toast");
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 4000);
}

// Opens the Telegram chat with the text prefilled; the text is also copied
// because some Telegram clients ignore ?text= for direct chats.
function openTelegram(text) {
  const msg = `Вітаю! ${text}`;
  try { navigator.clipboard?.writeText(msg).catch(() => {}); } catch (e) {}
  window.open(`${TG}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  showToast("Відкриваємо Telegram. Текст замовлення скопійовано: вставте його, якщо поле порожнє.");
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-order]");
  if (btn) openTelegram(btn.dataset.order);
});

// Workshop form
const form = document.getElementById("workshopForm");
const err = document.getElementById("formErr");
const dateInput = form.elements.date;
dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.elements.name.value.trim();
  const people = parseInt(form.elements.people.value, 10);
  const date = dateInput.value;
  let msg = "";
  if (!name) msg = "Вкажіть, будь ласка, ім'я.";
  else if (!people || people < 1 || people > 20) msg = "Кількість людей: від 1 до 20.";
  else if (!date) msg = "Оберіть бажану дату.";
  else if (date < dateInput.min) msg = "Дата не може бути в минулому.";
  err.textContent = msg;
  err.hidden = !msg;
  if (msg) return;
  const nice = new Date(date + "T12:00").toLocaleDateString("uk-UA", { day: "numeric", month: "long", weekday: "long" });
  openTelegram(`Хочу записатись на майстер-клас з новорічних вінків.\nІм'я: ${name}\nКількість людей: ${people}\nБажана дата: ${nice}`);
});
