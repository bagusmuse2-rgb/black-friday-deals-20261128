[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/bagusmuse2-rgb/black-friday-deals-20261128/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/bagusmuse2-rgb/black-friday-deals-20261128/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# DealSieve — Black Friday deals, checked today

A Black Friday and Cyber Monday deal finder. 97 deals at Amazon, Walmart,
Best Buy, Dell, Samsung, Woot, Costco, LEGO.com and Sephora, each with its store, sale price, usual price,
discount, a link to the product at the store, when the price was checked and
where it was read — plus an honest verdict on whether it is really a deal
(new low, strong, routine or inflated, with the evidence).

Every price was read on Black Friday, 28 November 2026, in a store page or a
deals roundup that names the store and the price. Nothing is invented: a deal
we could not verify was left out.

## What it does

- Search, and filters by category, store and minimum discount — all working,
  with sorting by biggest discount, biggest saving, lowest price, or new lows
  first
- A page for every deal, with its full facts and a cross-store comparison
  where the same product is sold at more than one store (11 products compared
  across stores)
- Works on a desktop and on a phone; no network requests at all — the site is
  static files under `app/` and the deals live in `app/data.js`

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored make.fun
library in `vendor/makefun-frontend.ts`.

## Layout

- `app/index.html` — the page shell
- `app/style.css` — the whole look, one stylesheet, system fonts
- `app/main.js` — state, search, filters, sorting, hash routing
- `app/views.js` — HTML for the list, deal and comparison pages
- `app/data.js` — the 97 checked deals and the 11 cross-store groups
- `screenshots/` — 4 renders of the site in a browser (list, deal page,
  search working, phone size)

Built for the [Black Friday deal finder bounty](https://make.fun/c/black-friday-deal-finder-01)
on [make.fun](https://make.fun).
