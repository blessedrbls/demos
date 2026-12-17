# KrasaPETa: grooming salon demo site

Live site: https://blessedrbls.github.io/demos/krasapeta/

Static one-page demo (HTML, CSS, JS) for the Odesa grooming salon [@grooming_salon_krasapeta](https://www.instagram.com/grooming_salon_krasapeta/). The site is in Ukrainian.

- Interactive header: comb Molly, the salon's real "before" photo gives way to the "after" one.
- Breed picker: photos of the salon's work and prices for the chosen breed.
- Services, extras and client rules.
- Custom lists, calendar and time slots in the style of the site, with keyboard support.
- Booking form, 10:00 to 18:00. It sends nothing yet: `sendToTelegram()` in `script.js` is a stub.
- The look follows the salon's own Instagram price cards. Colours are CSS variables at the top of `style.css`.

## Source of content

- Prices, extras, rules: the "Ціни" Instagram highlight (2 July).
- Photos: cropped from the breed highlights, in `img/`.

## To confirm with the owner

- **Estimated prices**, marked `est: true` in `script.js`: bathing and express shedding care for every breed, hygiene for medium and large dogs and for cats.
- Descriptions of bathing and express shedding care.
- Whether the July prices are current, and permission to use the photos.
