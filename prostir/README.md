# PROSTIR: demo site

Live site: https://blessedrbls.github.io/demos/prostir/

Static demo (HTML, CSS, JS) for the Kyiv fly yoga and fitness studio [@prostir_kyiv](https://www.instagram.com/prostir_kyiv/). The site is in Ukrainian.

- Direction cards with photos.
- Weekly timetable with a filter by direction. On phones it turns into day tabs.
- Trial class form that opens Telegram with a prefilled message. The site stores nothing.
- Contacts with an embedded Google map.

Directions, address, class times and photos come from the studio's Instagram screenshots. Anything missing there is marked "уточнюйте" (ask the studio).

## To confirm with the owner

- **Timetable.** The screenshots show only one day, Friday, April 28, 2023. The other days are empty. Add classes to `CLASSES` in `script.js`.
- **Prices.** The only visible price is 300 UAH per group class, also from April 2023. Trial class, passes and personal training are not shown.
- **Loyalty program.** Only the discount sizes are visible (3, 5, 7 and 10%), not the terms.
- **Audience and level** for each direction. Fill in `who` and `level` in `DIRECTIONS` in `script.js`.
- **Yoga, Body Sculpt, Fly Kids.** They are on the door sign but not in the pinned list of directions.
- **Photos.** The source posts do not name the direction, so photos were matched by what they show. "Здорова спина" uses a photo of the hall.
- Opening hours.
- Telegram must be active on the phone number and allow finding the account by number.
- Permission to use the photos of clients and trainers.
