# Helium Balloons Lviv: demo site

Live site: https://blessedrbls.github.io/demos/gelevi-kulki-lviv/

One-page static demo (HTML, CSS, JS, no build step) for the balloon shop [@gelevi_kulki_lviv](https://www.instagram.com/gelevi_kulki_lviv/), Lviv, 15 Torhova St. The site itself is in Ukrainian.

- Catalogue of compositions with a filter by occasion: birthday, maternity discharge, gender party, for her, fountains, digits.
- Order window: chosen composition, name, phone, date, time, delivery address, comment.
- How to order in three steps, address, click-to-call phones, Instagram link.

The demo sends nothing: `sendToTelegram()` in `script.js` is a stub with a note on where the bot token goes. Photos come from the shop's Instagram; example prices are labelled "демо-ціна" (demo price) on the page. Compositions live in the `CATALOG` array in `script.js`.
