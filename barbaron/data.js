// Дані сайту. Ціни взято зі сторіс "Price" @barbaron.bc (28 серпня).
// Імена майстрів: тільки ті, що згадані в підписах до публікацій.
window.SHOP = {
  name: "BARBARON",
  tagline: "Чоловічі стрижки на Чорновола 25",
  address: "Київ, вул. В'ячеслава Чорновола, 25",
  phone: "+380677272577",
  phoneView: "+38 067 727 25 77",
  hours: "Щодня 10:00 – 20:00", // ПЛЕЙСХОЛДЕР: уточнити
  instagram: "https://www.instagram.com/barbaron.bc/",
  viber: "viber://chat?number=%2B380677272577",
  telegram: "https://t.me/+380677272577",
  gift: { title: "Подарунковий сертифікат", price: 1500 },
  slotStart: "10:00",
  slotEnd: "20:00",
  slotStepMin: 30
};

window.LEVELS = [
  { id: "junior", name: "Молодший барбер" },
  { id: "barber", name: "Барбер" },
  { id: "top",    name: "Топ-барбер" },
  { id: "brand",  name: "Бренд-барбер" }
];

// null = цього пункту немає в прайсі рівня
window.SERVICES = [
  { id: "cut",      name: "Стрижка",                       prices: { junior: 800,  barber: 900,  top: 1000, brand: 1100 } },
  { id: "scissors", name: "Стрижка ножицями, подовжена",   prices: { junior: null, barber: 1000, top: 1200, brand: 1300 } },
  { id: "clipper",  name: "Стрижка під насадку",           prices: { junior: 650,  barber: 700,  top: 800,  brand: 900 } },
  { id: "combo",    name: "Стрижка та борода",             prices: { junior: 1000, barber: 1200, top: 1400, brand: 1400 } },
  { id: "camo",     name: "Камуфлювання",                  prices: { junior: null, barber: 700,  top: 800,  brand: "800–900" } },
  { id: "beard",    name: "Стрижка бороди",                prices: { junior: 550,  barber: 650,  top: 750,  brand: 800 } },
  { id: "style",    name: "Укладка",                       prices: { junior: null, barber: 300,  top: 300,  brand: 300 } },
  { id: "wax",      name: "Видалення волосся воском",      prices: { junior: 100,  barber: 200,  top: 100,  brand: 300 } }
];

// photo: null = фото майстра немає на скрінах (плейсхолдер)
window.MASTERS = [
  { id: "dmytro", name: "Дмитро",           level: "brand",  photo: "images/cut-4.jpg", note: "Бренд-барбер" },
  { id: "yulia",  name: "Юлія",             level: "top",    photo: "images/cut-6.jpg", note: "Топ-барбер" },
  { id: "barber", name: "Ім'я уточнюється", level: "barber", photo: null,               note: "Барбер" },
  { id: "junior", name: "Ім'я уточнюється", level: "junior", photo: null,               note: "Молодший барбер" }
];

window.GALLERY = [
  { src: "images/cut-1.jpg",   alt: "Об'ємна стрижка, вигляд збоку" },
  { src: "images/work-1.jpg",  alt: "Майстер працює з бородою клієнта" },
  { src: "images/cut-2.jpg",   alt: "Кучерява стрижка з фейдом" },
  { src: "images/cut-3.jpg",   alt: "Короткий фейд" },
  { src: "images/interior.jpg",alt: "Робоче місце барбера в BARBARON" },
  { src: "images/cut-5.jpg",   alt: "Довша чілка та фейд" },
  { src: "images/work-2.jpg",  alt: "Команда BARBARON біля вивіски" },
  { src: "images/cut-4.jpg",   alt: "Стрижка від бренд-барбера" },
  { src: "images/cut-6.jpg",   alt: "Textured crop зі skin fade" }
];
