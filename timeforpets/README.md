# Time for pets: grooming salon demo site

Live site: https://blessedrbls.github.io/demos/timeforpets/

Static demo (HTML, CSS, JS) for the Kyiv grooming salon [@time_forpets](https://www.instagram.com/time_forpets/). The site is in Ukrainian. The booking form sends nothing anywhere, and there are no reviews.

## Source of content

- Prices: the Instagram "Price list" story (23 August): complex and hygiene by breed, cats, extras, large breeds.
- Phone `+380963134455`, rules and cancellation policy: Instagram stories.
- Opening hours (Mon-Fri 10:00-20:00, Sat 10:00-18:00, Sun closed): the sign on the salon door, read from a photo.
- Photos: cropped from Instagram screenshots, in `images/`.

## To confirm with the owner

- [ ] **Estimated prices.** The price list has no entries for these, so `data.js` uses approximate "from ... UAH" values flagged `est: true`: dog haircut, bath, express shedding care, large-dog hygiene, and cat hygiene and bath. The rest (`est: false`) come from the price list, mapped from breeds to the four weight sizes of the calculator.
- [ ] Calculator size mapping: mini (to 5 kg) uses Yorkie/Spitz/Chihuahua prices, small (5-10 kg) Shih Tzu/Maltese/Pekingese, medium (10-25 kg) mixed breed from 10 kg, spaniel, corgi, large (25+ kg) Labrador/Retriever level. Check that this matches how the salon prices by weight.
- [ ] **No real before/after pairs.** The screenshots only had finished results, so the gallery shows "after" photos. To add a pair, set `before: "images/xxx.jpg"` for an item in `gallery` (`data.js`), and a comparison slider appears automatically.
- [ ] Street address (the site only says Kyiv).
- [ ] Telegram link: `t.me/+380963134455` is built from the phone number, a real username is needed.
- [ ] Prices are from a story dated 23 August; check they are current.
- [ ] Permission to use the photos.

## Editing

Prices, services, extras, gallery, hours and contacts all live in `data.js`.

Run locally: `python3 -m http.server 8000`
