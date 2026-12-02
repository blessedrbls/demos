// Каталог букетів. Формат плоский — легко переноситься в Google Таблицю:
// кожен об'єкт = один рядок, ключі = назви колонок.
//   id | name | price | category | image | inStock | note
// price: число в гривнях або null (— тоді на сайті "ціна за запитом").
// inStock: true / false — чи є в наявності сьогодні.
// Ціни — лише ті, що видно на скріншотах Instagram магазину.

const UPDATED_AT = "2026-12-02"; // дата останнього оновлення асортименту (РРРР-ММ-ДД)

const BOUQUETS = [
  { id: 1, name: "Композиція «Кораини» у коробці", price: 580,  category: "Композиції", image: "images/korayini.jpg",        inStock: true, note: "Рожеві троянди, хризантеми, альстромерії" },
  { id: 2, name: "Найпопулярніша композиція",       price: null, category: "Композиції", image: "images/popular.jpg",         inStock: true, note: "Білі хризантеми та жовті троянди" },
  { id: 3, name: "Кошик із рожевим зайчиком",       price: null, category: "З іграшкою", image: "images/pink-bunny.jpg",      inStock: true, note: "Квіти в кошику з м'якою іграшкою" },
  { id: 4, name: "Кошик із зайчиком",               price: null, category: "З іграшкою", image: "images/bunny-basket.jpg",    inStock: true, note: "Орхідеї, троянди, гвоздики" },
  { id: 5, name: "Букет із зайчиком",               price: null, category: "З іграшкою", image: "images/bunny-hydrangea.jpg", inStock: true, note: "Гортензія, хризантеми, троянди" },
  { id: 6, name: "Ведмедик у кошику з квітами",     price: null, category: "З іграшкою", image: "images/bear.jpg",            inStock: true, note: "Білі квіти та орхідея" },
  { id: 7, name: "Букет для чарівної нареченої",    price: null, category: "Весільні",   image: "images/bride.jpg",           inStock: true, note: "Кремові та персикові троянди, евкаліпт" },
  { id: 8, name: "Весільний букет з персикових троянд", price: null, category: "Весільні", image: "images/wedding-basket.jpg", inStock: true, note: "Кущові троянди, гіпсофіла, евкаліпт" },
  { id: 9, name: "Міні-троянди в горщику",          price: null, category: "Рослини",    image: "images/mini-roses.jpg",      inStock: true, note: "Червоні, жовті та помаранчеві" }
];
