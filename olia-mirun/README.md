# Olia Myrun, pastry chef: demo site

Live site: https://blessedrbls.github.io/demos/olia-mirun/

Static demo (HTML, CSS, JS, no build step) for a solo pastry chef in Riasne, Lviv ([@oliamirun](https://www.instagram.com/oliamirun/)): cakes, 3D cakes and bento cakes. The site itself is in Ukrainian.

- Catalogue of 14 fillings with a cross-section photo, ingredients and price per kg, taken from the chef's own price cards.
- Order form: filling, weight from 2 kg in 0.5 kg steps, date, "cake for tomorrow" rush option (+20%), decor wishes, reference photo, name, phone.
- Live price estimate: price per kg × weight, plus the chef's 20% surcharge for rush orders.
- Orders go to Telegram through a small Cloudflare Worker (`worker/`). The reference photo is shrunk in the browser and arrives in the same message. If it cannot be sent, the order still arrives with a note to ask for the photo.
- Order rules, placeholder reviews (marked as examples), phone, Viber and Telegram buttons.

Fillings live in the `FILLINGS` array in `script.js`. Set `price` to `null` to show "price on request".

## Order Worker

`worker/src/index.js` accepts orders only from `https://blessedrbls.github.io`, checks every field, ignores bots caught by a honeypot field and sends a Telegram message. The bot token and chat id are Worker secrets and are not in this repository.

```bash
node --test worker/test/worker.test.mjs
npx wrangler@4 deploy --cwd worker
bash worker/setup-secrets.sh   # asks for the bot token, finds the chat id, stores both as secrets
```

With several Cloudflare accounts, set `CLOUDFLARE_ACCOUNT_ID` first. The Worker address is `ORDER_URL` in `script.js`.
