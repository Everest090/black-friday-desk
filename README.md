# black-friday-desk

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Everest090/black-friday-desk/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Everest090/black-friday-desk/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A short, sourced board of Black Friday deals rather than another endless list. Seven deals, and every one shows the sale price, the usual price, the money saved, the retailer's own search page, and the minute its price was read. The whole board was read at **27 November 2026, 17:35 UTC**.

## Why it is different

Most deal sites optimise for volume and affiliate clicks. This one optimises for being right:

- **Every price was read at the retailer.** No "up to" figures, no roundups passed off as listings, no invented list prices.
- **Every deal carries a receipt**: the usual price, the saving, the line on the retailer's search page the price came from, and the time of the read.
- **No affiliate tags and no sponsored placements.** The outbound link opens the store's own search results, so it keeps working when a product page is retired.
- **An honest signal, and nothing beyond it.** Each deal is marked deep, strong or thin by how far the sale sits below the usual price. The board keeps no price history, so it never claims a record low.
- **Filters that match how people shop**: search over product, store, category and note; store chips, category chips, a discount floor; and sorting by biggest saving, biggest discount or lowest price.

The site is plain HTML, CSS and ES modules. No build step, no framework, no network requests, no tracking, and it works offline from `app/`.

## Run it

```sh
node main.ts      # assembles ./out: app/, screenshots/ and dossier.json for the grader
node serve.ts     # serves app/ at http://localhost:8080
```

Node 22.18 or newer (the entrypoint and `serve.ts` are TypeScript run directly by Node's type stripping).

## Layout

```
main.ts                 entrypoint: copies app/ and screenshots/, writes dossier.json
app/index.html          shell
app/style.css           the whole design, responsive to phone width
app/data.js             the board's deals, with provenance
app/views.js            HTML for the board, a deal page and the method page
app/main.js             hash router, search, filters, sorting
screenshots/            four captures: board, board deals, deal page, phone
vendor/                 make.fun's dossier builder (unmodified)
```

## The board's method

A price qualifies only if it was read at the retailer that sells the item, against the price that item normally sells for, with a link that opens the store rather than an affiliate redirect. The site's method page says the same to the reader, including the part most deal sites leave out: the stamp is when the price was read, not a promise about this minute, so check the store before buying.

## Verification

The page logic, routing, filters and sort were driven in Chromium: search narrows the board and writes the hash, the chip groups combine, the discount floor drops rows, each sort reorders the rows, a deal page carries its receipt and the retailer link, deep links render, the method page states the read time, and the board has no horizontal overflow at 390px.

The screenshots in `screenshots/` were taken of this code at 1280×800 and 390×844; `shots.json` names each view, its address and what it shows.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
