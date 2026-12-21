# Lucky Day: kids cafe and parties demo site

Live site: https://blessedrbls.github.io/demos/lucky-day/

Static one-page demo (HTML, CSS, JS, no build) for the Poltava kids cafe [@lucky_day_pl](https://www.instagram.com/lucky_day_pl/). The site is in Ukrainian.

- First screen: animators stand among floating balloons with a light parallax. Balloons move away from the pointer and pop into confetti.
- Party builder: place, programme, heroes, extras, date and contacts. The total updates at once, and what a programme already includes is never charged twice.
- The invitation next to the builder fills in as you choose.
- After sending: a phone mock-up shows the request as a Telegram message with working Accept and Decline buttons.

Nothing is sent anywhere: `send()` in `script.js` only draws the result.

## Data

All prices, programmes, heroes and services are in `data.json`, one row per line, so each list can become a sheet. In `programs`:

- `includes`: kinds of services already in the price (`kind` in `services`).
- `choice`: the client picks one of these kinds for free.
- `masterclass`: one workshop is included.
- `kidsIncluded`, `extraKid`, `table`: graduation rules.

## To confirm with the owner

- Greetings are offered only in the "at Lucky Day" branch.
- The graduation table fee (250) is added once per party.
- "Paper disco" in the 3 hour package is treated as the paper party service.
