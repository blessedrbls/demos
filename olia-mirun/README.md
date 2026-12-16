# Olia Myrun, pastry chef: demo site

Live site: https://blessedrbls.github.io/demos/olia-mirun/

Static demo (HTML, CSS, JS, no build step) for a solo pastry chef in Riasne, Lviv ([@oliamirun](https://www.instagram.com/oliamirun/)): cakes, 3D cakes and bento cakes. The site itself is in Ukrainian.

- Catalogue of 14 fillings with a cross-section photo, ingredients and price per kg, taken from the chef's own price cards.
- Order form: filling, weight from 1 kg in 0.5 kg steps, date, "cake for tomorrow" rush option (+20%), decor wishes, reference photo, name, phone.
- Live price estimate: price per kg × weight, plus the chef's 20% surcharge for rush orders.
- After submitting: a thank-you message and a preview of the Telegram message the chef would get in the production version. The demo sends nothing.
- Order rules, placeholder reviews (marked as examples), phone, Viber and Telegram buttons.

Fillings live in the `FILLINGS` array in `script.js`. Set `price` to `null` to show "price on request".
