// Успіх (Київ, ДВРЗ): demo site. Schedule and prices are not published, so every card says "уточнюйте".
const TG = "https://t.me/+380503844258";

// ages: toddler 1.5–3, preschool 3–6, school 6+, adult
const clubs = [
  {
    name: "Ранній розвиток", img: "early", age: "від 2 років", ages: ["toddler", "preschool"], color: "coral",
    alt: "Плакат занять раннього розвитку: малюки граються кубиками",
    skills: ["мовлення й спілкування", "дрібну моторику", "пізнання світу через гру"],
  },
  {
    name: "Хореографічна студія", img: "dance", age: "від 3 років", ages: ["preschool", "school"], color: "grape",
    alt: "Плакат хореографічної студії: дівчатка на розтяжці",
    skills: ["гнучкість і поставу", "координацію", "партерна гімнастика, ЛФК, йога, стретчинг"],
  },
  {
    name: "Образотворче мистецтво", img: "art", age: "від 4 років", ages: ["preschool", "school"], color: "sun",
    alt: "Плакат студії образотворчого мистецтва: діти з пензлями й фарбами",
    skills: ["уяву й фантазію", "відчуття кольору", "посидючість"], note: "Усі матеріали надаємо",
  },
  {
    name: "Майстер-класи", img: "craft-owl", age: "дошкільнята й школярі", ages: ["preschool", "school"], color: "leaf",
    alt: "Паперова сова, зроблена на майстер-класі",
    skills: ["дрібну моторику", "акуратність", "вміння доводити справу до кінця"], note: "Сови, динозаври та інші поробки з паперу",
  },
  {
    name: "Карате", img: "karate", age: "від 4 років", ages: ["preschool", "school"], color: "sky",
    alt: "Плакат секції карате: діти в кімоно",
    skills: ["силу й витривалість", "дисципліну", "впевненість у собі"], note: "Учні виступали на чемпіонаті Дарницького району",
  },
  {
    name: "Англійська для школярів", img: "english", age: "школярі", ages: ["school"], color: "sky",
    alt: "Плакат курсу англійської для школярів",
    skills: ["розмовну англійську", "словниковий запас", "впевненість на уроках"], note: "Мінігрупи та індивідуально, будь-який рівень",
  },
  {
    name: "Арт-терапія для дорослих", img: "art-therapy", age: "від 16 років", ages: ["adult"], color: "grape",
    alt: "Плакат тренінгу зі зниження стресу: арт-терапія та пілатес",
    skills: ["спокій і зниження стресу", "розслаблення через малювання", "м'яке розтягування м'язів"], note: "Чай і знайомство, малювання, вправи",
  },
];

const AGE_NOTES = {
  toddler: "Для малюків від 1,5 року підберемо групу раннього розвитку: напишіть нам вік дитини.",
  adult: "Для дорослих від 16 років: тренінг зі зниження стресу.",
};

const grid = document.getElementById("cards");
grid.innerHTML = clubs.map((c) => `
  <article class="card card--${c.color}" data-ages="${c.ages.join(" ")}">
    <img src="images/${c.img}.jpg" alt="${c.alt}" loading="lazy">
    <div class="card__body">
      <p class="card__age">${c.age}</p>
      <h3>${c.name}</h3>
      <p class="card__label">Що розвиває:</p>
      <ul class="card__skills">${c.skills.map((s) => `<li>${s}</li>`).join("")}</ul>
      ${c.note ? `<p class="card__note">${c.note}</p>` : ""}
      <p class="card__sched">Розклад і вартість: уточнюйте</p>
      <button class="btn btn--primary btn--block" type="button" data-pick="${c.name}">Записатись</button>
    </div>
  </article>`).join("");

// Age filter
const ageBtns = document.querySelectorAll(".age");
const ageNote = document.getElementById("agesNote");
ageBtns.forEach((btn) => btn.addEventListener("click", () => {
  ageBtns.forEach((b) => {
    const on = b === btn;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-pressed", on);
  });
  const a = btn.dataset.age;
  grid.querySelectorAll(".card").forEach((card) => {
    card.hidden = a !== "all" && !card.dataset.ages.split(" ").includes(a);
  });
  ageNote.textContent = AGE_NOTES[a] || "";
  ageNote.hidden = !AGE_NOTES[a];
}));

// Signup form
const form = document.getElementById("signupForm");
const err = document.getElementById("formErr");
const clubSelect = form.elements.club;
const ageField = document.getElementById("ageField");
[...clubs.map((c) => c.name), "Зимовий табір"].forEach((name) => clubSelect.add(new Option(name, name)));

const isAdult = () => clubSelect.value === "Арт-терапія для дорослих";
function syncAgeField() {
  ageField.hidden = isAdult();
}
clubSelect.addEventListener("change", syncAgeField);

// "Записатись" on a card or in the camp block: preselect the club and jump to the form
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-pick]");
  if (!btn) return;
  clubSelect.value = btn.dataset.pick;
  syncAgeField();
  document.getElementById("signup").scrollIntoView({ behavior: "smooth" });
  setTimeout(() => form.elements.name.focus({ preventScroll: true }), 500);
});

// Toast
const toast = document.getElementById("toast");
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 5000);
}

// Opens the Telegram chat with the text prefilled. The text is also copied,
// because some Telegram clients ignore ?text= for chats opened by phone number.
function openTelegram(msg) {
  try { navigator.clipboard?.writeText(msg).catch(() => {}); } catch (e) {}
  window.open(`${TG}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  showToast("Відкриваємо Telegram. Текст скопійовано: вставте його, якщо поле повідомлення порожнє.");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.elements.name.value.trim();
  const age = form.elements.age.value.trim();
  const club = clubSelect.value;

  let msg = "";
  if (!name) msg = "Вкажіть, будь ласка, ваше ім'я.";
  else if (!club) msg = "Оберіть гурток.";
  else if (!isAdult() && !age) msg = "Вкажіть вік дитини.";
  err.textContent = msg;
  err.hidden = !msg;
  if (msg) return;

  const lines = isAdult()
    ? ["Вітаю! Хочу записатися на пробне заняття.", `Напрям: ${club}`, `Мене звати: ${name}`]
    : ["Вітаю! Хочу записати дитину на пробне заняття.", `Гурток: ${club}`, `Вік дитини: ${age}`, `Мене звати: ${name}`];
  lines.push("Підкажіть, будь ласка, розклад і вартість.");
  openTelegram(lines.join("\n"));
});

// Floating Telegram button: hidden while the hero is on screen
const fab = document.querySelector(".fab");
const hero = document.querySelector(".hero");
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => fab.classList.toggle("is-hidden", entry.isIntersecting), { threshold: 0.25 }).observe(hero);
}
