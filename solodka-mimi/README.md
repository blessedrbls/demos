# Solodka Mimi: marshmallow bouquets demo shop

Live site: https://blessedrbls.github.io/demos/solodka-mimi/

Static one-page demo shop (HTML, CSS, JS) for the Rivne confectioner [@solodka_mimi](https://www.instagram.com/solodka_mimi/). The site is in Ukrainian.

- Box builder on the first screen (`box.js`): pick flowers or tulips, a size and macarons, and the box fills with flowers cut out of the owner's photos (`img/box/`). Tap a flower to swap it. Prices and macaron counts come from the catalogue, and the chosen flowers go into the order as a wish.
- Catalogue with category filters, size picker, minimum order quantities and large photos on click.
- Cart with an automatic total, kept in the browser.
- Checkout: date from tomorrow on, pickup, Rivne delivery or Nova Poshta, greeting card text. Custom calendar and lists with keyboard support.
- Workshop request form.

Nothing is sent yet: `sendToTelegram()` in `script.js` is a stub, and the LiqPay button only shows a message.

## Catalogue data

`catalog.json` holds one row per size, with the same columns a Google Sheet would have: `категорія`, `назва`, `розмір`, `ціна`, `мін. кількість`, `фото`, `примітка` (optional).

To switch to a Google Sheet, publish it to the web as CSV and put the link into `CATALOG_URL` in `source.js`. JSON and CSV are both supported, and the rest of the code stays the same. An empty price shows "ціна уточнюється"; an empty photo falls back to another size of the same product, with a label saying so.

## Source of content

- Prices, sizes, minimums and order terms: the "ПРАЙС" Instagram highlight.
- Favour box price: the 30 November post. New Year boxes: a December 2024 story.
- Storage advice and the "about" text: the owner's posts.
- Photos: cropped from the owner's Instagram, in `img/`.

## To confirm with the owner

- Whether the New Year prices from December 2024 are still valid.
- Prices of baskets, macaron boxes, the mandarin box and the men's box.
- Permission to use the photos.
