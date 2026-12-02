# BARBARON: barbershop demo site

Live site: https://blessedrbls.github.io/demos/barbaron/

Static demo (HTML, CSS, JS) for the Kyiv barbershop [@barbaron.bc](https://www.instagram.com/barbaron.bc/) (Chornovola St, 25). The site is in Ukrainian. The booking form sends nothing anywhere, and there are no reviews.

## Source of content

- Prices: the Instagram "Price" story (4 barber levels).
- Address, gift certificate (1500 UAH): Instagram stories.
- Photos: cropped from Instagram screenshots, in `images/`.
- Master names: only those mentioned in post captions (Dmytro, Yulia).

## To confirm with the shop

- [ ] Master names and portraits. Only two names are visible; cards show work photos instead of portraits. Two levels have an "Ім'я уточнюється" placeholder.
- [ ] Opening hours: "daily 10:00 – 20:00" is a placeholder (`SHOP.hours` in `data.js`). Booking slots run 10:00–19:30 every 30 min.
- [ ] Telegram link: `t.me/+380677272577` is built from the phone number, a real username is needed.
- [ ] "Father + son" service: not in the price screenshots, so it is not listed. Add it with a price to `SERVICES` in `data.js`.
- [ ] Prices are from a story dated 28 August; check they are current.
- [ ] Permission to use the photos.
- Busy time slots in the booking modal are generated for the demo.

## Editing

Prices, masters, gallery, contacts and slot settings all live in `data.js`.

Run locally: `python3 -m http.server 8000`
