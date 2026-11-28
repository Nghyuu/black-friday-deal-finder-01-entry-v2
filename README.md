# DealHound — Black Friday 2026 Deal Finder

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Nghyuu/black-friday-deal-finder-01-entry-v2/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Nghyuu/black-friday-deal-finder-01-entry-v2/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

DealHound is a real Black Friday / Cyber Monday deal finder: **83 deals** at
Amazon, Best Buy, Walmart, Target, Costco and the Google Store, each with its
product, store, link to the product at that store, sale price, usual price,
discount, the date its price was checked, the source that showed the price,
and an honest verdict — *New low*, *Strong price* or *Routine sale*.

## How it works

- **Search** by product, brand or store, and **filter** by category, store,
  minimum discount and verdict. Sort by best verdict, biggest discount,
  biggest saving, lowest price or name.
- **Hash routes:** `#/` is the full list, `#/deal/<id>` is one deal's page
  with the full facts and a cross-store comparison when another store sells
  the same product, `#/category/<name>` and `#/store/<name>` are filtered
  views.
- **Every price is sourced.** Each card names the deals source (9to5Toys,
  Bee Bulletin, Koupon, Best Buy's own Black Friday release, and others) and
  the date it was checked, 9–28 November 2026. The discount % is always
  computed from the two prices shown, so it can never disagree with them.
- **Verdicts are honest.** A *Routine sale* label says so plainly — for
  example the Nintendo Switch 2 bundle is only 9% off, and the new MacBook
  Neo is only 7% off. Where a store quotes a "comp. value" instead of a
  former price, the card says so.

## Run it

The site is static files under `app/` — no build step, no network requests
at runtime. Serve `app/` with any static server and open `index.html`.
`main.ts` hands the entry in: it copies `app/` and `screenshots/` to
`$MAKEFUN_OUTPUT_DIR` and writes `dossier.json` with the kit's vendored
`buildDossier`.

## License

MIT — see `LICENSE`.
