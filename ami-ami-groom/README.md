# Ami Ami Groom: demo site

Live site: https://blessedrbls.github.io/demos/ami-ami-groom/

Static demo (HTML, CSS, JS) for the Kyiv grooming salon [@ami.ami.groom](https://www.instagram.com/ami.ami.groom/), which has two locations. The site is in Ukrainian.

- Salon picker with Google Maps links.
- Price calculator: dog or cat, size, service.
- Gallery of works, cropped from the salon's Instagram screenshots.
- Booking form that opens Telegram with a prefilled message. The site stores nothing.

## To confirm with the owner

- **Prices.** None were available, so the calculator shows "to be confirmed after inspection". Add numbers to `PRICES` in `script.js`, for example `dog: { mini: { haircut: 100 } }`, and they appear as "from" prices.
- **Services.** The list in `SERVICES` (`script.js`) comes from what the screenshots show: haircuts, bathing and brushing, and "SPA" on the sign.
- Telegram and Viber must be active on the phone number, and Telegram must allow finding the account by number.
- Permission to use the photos.
