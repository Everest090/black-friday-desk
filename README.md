# black-friday-desk

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Everest090/black-friday-desk/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Everest090/black-friday-desk/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A short, sourced board of Black Friday deals rather than another endless list. Every deal shows the sale price, the usual price, the money saved, the retailer's own link, and the minute the price was read at the retailer. The board was re-read on 27 November 2026; one deal had stopped being a deal and came off.

## Why it is different

Most deal sites optimise for volume and affiliate clicks. This one optimises for being right:

- **Every price is re-read at the retailer.** No "up to" figures, no roundups passed off as listings, no invented list prices.
- **Every deal carries a receipt**: usual price, saving, listing date, and where it was seen.
- **No affiliate links and no sponsored placements.** The outbound link goes straight to the product.
- **A deal leaves the board when it stops being a deal.** One did on the last re-read. The board is deliberately a handful of items, not eight hundred.
- **Filters that match how people shop**: category chips, store, search over product/store/tag, and sorting by percentage off, absolute saving, price, or how recently the price was checked.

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
screenshots/            four captures: board, board grid, deal page, phone
vendor/                 make.fun's dossier builder (unmodified)
```

## The board's method

A price qualifies only if it was read at the retailer, is measured against the price the item actually sells for the rest of the year, and links straight to the store rather than an affiliate redirect. The site's method page says the same to the reader, including the part most deal sites leave out: the stamp is when the price was read, not a promise about this minute, so check the store before buying.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
