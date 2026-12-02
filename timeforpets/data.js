// Усі дані сайту в одному місці.
// est: true  = ціни немає на скріншотах, це орієнтовна оцінка (треба уточнити у власника).
// est: false = ціна взята з прайсу в Instagram (story "Прайс лист", 23 серпня).
window.DATA = {
  phone: "+380963134455",
  phoneView: "096 313 44 55",
  instagram: "https://www.instagram.com/time_forpets/",
  telegram: "https://t.me/+380963134455",
  viber: "viber://chat?number=%2B380963134455",

  hours: [
    { days: "Пн – Пт", time: "10:00 – 20:00" },
    { days: "Сб", time: "10:00 – 18:00" },
    { days: "Нд", time: "вихідний" }
  ],

  animals: [
    { id: "dog", label: "Собака" },
    { id: "cat", label: "Кіт" }
  ],

  // Розміри. Для котів лише три варіанти, великі коти (мейнкун) у групі "large".
  sizes: {
    dog: [
      { id: "mini", label: "Міні", hint: "до 5 кг" },
      { id: "small", label: "Малий", hint: "5–10 кг" },
      { id: "medium", label: "Середній", hint: "10–25 кг" },
      { id: "large", label: "Великий", hint: "25+ кг" }
    ],
    cat: [
      { id: "mini", label: "Малий", hint: "до 5 кг" },
      { id: "small", label: "Середній", hint: "5–10 кг" },
      { id: "large", label: "Великий", hint: "10+ кг, мейнкун" }
    ]
  },

  services: [
    {
      id: "hygiene",
      name: "Гігієнічний",
      short: "Для тих, кому не потрібна стрижка",
      includes: "Чистка вушок, стрижка кігтів, купання, маска для кращого стану шерсті, сушіння."
    },
    {
      id: "complex",
      name: "Комплекс",
      short: "Повний догляд з нуля",
      includes: "Гігієна вух, очей і кігтів, купання зі спеціальними шампунями, сушіння, гігієнічна та модельна стрижка. Для великих порід замість стрижки вичісування та підрівнювання контурів."
    },
    {
      id: "haircut",
      name: "Стрижка",
      short: "Модельна стрижка за породою",
      includes: "Стрижка за стандартом породи або за вашим побажанням, підрівнювання контурів, фінальне вичісування."
    },
    {
      id: "molt",
      name: "Експрес-линька",
      short: "Коли шерсть лізе скрізь",
      includes: "Купання з косметикою для линьки, сушіння та ретельне вичісування підшерстку."
    },
    {
      id: "bath",
      name: "Купання",
      short: "Чиста шерсть без стрижки",
      includes: "Купання з шампунем під тип шерсті, сушіння феном, укладка."
    }
  ],

  // Ціни "від", грн. Ключі: тварина → розмір → послуга.
  prices: {
    dog: {
      mini:   { hygiene: { from: 800,  est: false }, complex: { from: 900,  est: false }, haircut: { from: 700,  est: true }, molt: { from: 800,  est: true }, bath: { from: 600,  est: true } },
      small:  { hygiene: { from: 850,  est: false }, complex: { from: 1000, est: false }, haircut: { from: 800,  est: true }, molt: { from: 900,  est: true }, bath: { from: 700,  est: true } },
      medium: { hygiene: { from: 1000, est: false }, complex: { from: 1300, est: false }, haircut: { from: 1000, est: true }, molt: { from: 1200, est: true }, bath: { from: 900,  est: true } },
      large:  { hygiene: { from: 1500, est: true },  complex: { from: 2000, est: false }, haircut: { from: 1500, est: true }, molt: { from: 1800, est: true }, bath: { from: 1300, est: true } }
    },
    cat: {
      mini:  { hygiene: { from: 350, est: true }, complex: { from: 1200, est: false }, haircut: { from: 1000, est: false }, molt: { from: 1000, est: false }, bath: { from: 800, est: true } },
      small: { hygiene: { from: 350, est: true }, complex: { from: 1200, est: false }, haircut: { from: 1000, est: false }, molt: { from: 1000, est: false }, bath: { from: 800, est: true } },
      large: { hygiene: { from: 350, est: true }, complex: { from: 1500, est: false }, haircut: { from: 1000, est: false }, molt: { from: 1200, est: false }, bath: { from: 900, est: true } }
    }
  },

  // Примітки під результатом калькулятора.
  notes: {
    large: "Для великих порід ціна визначається індивідуально. Надішліть фото улюбленця, і ми зорієнтуємо по вартості.",
    general: "Остаточна вартість залежить від стану шерсті, ковтунів і часу з останнього візиту. Ковтуни розбираємо окремо, 300 грн/год."
  },

  extras: [
    { name: "Чистка вух", price: "200 грн" },
    { name: "Стрижка кігтів", price: "200–300 грн (коти 150 грн)" },
    { name: "Чистка зубів пастою", price: "200–300 грн" },
    { name: "Розчісування ковтунів", price: "300 грн/год" },
    { name: "Тримінг", price: "400 грн/год" },
    { name: "Креативне вистригання", price: "+200–300 грн" }
  ],

  times: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"],

  // before: шлях до фото "до". Поки є лише фото "після", тому before: null.
  gallery: [
    { src: "images/pomeranian.jpg", after: "Шпіц, комплекс", before: null, size: "tall" },
    { src: "images/maltipoo.jpg", after: "Мальтіпу", before: null },
    { src: "images/yorkie.jpg", after: "Йорк, модельна стрижка", before: null },
    { src: "images/shihtzu.jpg", after: "Ши-тцу", before: null, size: "wide" },
    { src: "images/maine-coon.jpg", after: "Мейнкун", before: null },
    { src: "images/retriever.jpg", after: "Золотистий ретривер", before: null },
    { src: "images/autumn-spitz.jpg", after: "Шпіц", before: null },
    { src: "images/bulldog.jpg", after: "Французький бульдог", before: null },
    { src: "images/scottish-fold.jpg", after: "Шотландський кіт", before: null },
    { src: "images/black-dog.jpg", after: "Метис", before: null }
  ]
};
