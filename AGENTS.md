# black-friday-desk

A static Black Friday deal board for make.fun's `black-friday-deal-finder-01`: plain HTML, CSS and ES modules under `app/`, no framework and no build step, plus a Node 22 `main.ts` that assembles the grader's output.

## Status

Updated 2026-11-27. The board, the seven deal pages and the method page render and work end to end; the kit's `check` passes `competition_open`, `snapshot`, `license_osi` and `entrypoint`, and fails only `transcripts_present` until the bundle is made. The seven reads were taken from the retailers' own search pages at 2026-11-27T17:35Z; no page has been re-read since.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # assembles out/: app/, screenshots/, dossier.json
node serve.ts --port 8099                             # serves app/ at http://127.0.0.1:8099/
```

## Map

`app/data.js` holds the seven reads and every derived figure (money, percent off, saving, the cut signal). `app/views.js` returns the markup for the board, a deal and the method page. `app/main.js` is the hash router plus search, the three filters and sort, and keeps state in the hash's query string. `app/style.css` is the whole design. `serve.ts`, `vendor/makefun-frontend.ts` and `LICENSE` are kit scaffolding and are not to be edited.

## Decisions

Prices are held in whole cents so the percent and the saving are arithmetic on the two figures shown, never a stored number. The outbound link is the retailer's search page, which is what keeps a deal checkable after a product page is retired. The cut signal grades only the size of the discount, because the board keeps no price history and cannot honestly claim a record low. Driving the page in Chromium is the check that matters; a change to `views.js` or `main.js` needs that pass run again.
