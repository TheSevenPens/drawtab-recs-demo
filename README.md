# Drawing tablet recommendations (prototype)

> **This is a prototype.** It's published to collect feedback and changes often.
> Ratings, wording and layout are not final. The current recommendations live at
> [docs.sevenpens.com](https://docs.sevenpens.com/drawtab/recs).

Live demo: https://thesevenpens.github.io/drawtab-recs-demo/

Seven Pens' recommendations for pen tablets, pen displays, standalone devices
and pens, in one filterable, sortable site with specs inline. It is meant to
replace the ranked lists on docs.sevenpens.com/drawtab/recs.

Built with SvelteKit (same stack as the DrawTabData Explorer) and exported as a
static site, so it can be hosted on GitHub Pages.

## Run it

Needs Node 20 or newer.

```
npm install
npm run dev
```

Then open http://localhost:5178.

## Rebuild the data

The app reads `static/data/catalog.json`, built from a DrawTabData checkout.
Ratings, notes, lists and prices are DrawTabData data now
(`data/recommendations/`, `data/prices/`), so to change a rating or add a
price check, change DrawTabData, then rebuild here:

```
npm run data                                  (finds ..\GitHub\DrawTabData or the Explorer's data-repo)
npm run data -- --data C:\path\to\DrawTabData
```

The committed `static/data/catalog.json` is for local development only. The
live site never uses it: every deploy rebuilds the catalog from DrawTabData
(see Publishing), so you don't need to commit a rebuilt catalog for the site to
pick up a DrawTabData change.

`npm run check-catalog` runs the same sanity check deploys do (record counts,
duplicate ids, ratings present, no build-data issues).

## Publishing

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub
Pages. It fetches DrawTabData `master` (or the commit it is given), rebuilds
`static/data/catalog.json` with `npm run data`, sanity-checks it with
`npm run check-catalog`, then runs `npm run check` and the build. A catalog
that fails the check is not deployed.

It runs on every push to `main`, by hand from the Actions tab, and from
`.github/workflows/refresh-data.yml`, which keeps the live site current with
DrawTabData: at :12 and :42 past every hour it compares the DrawTabData commit
the live catalog was built from (`source.drawTabDataCommit`) with the tip of
DrawTabData `master` and, if they differ, starts a deploy for that commit. A
DrawTabData commit whose deploy failed is not retried on every run; the next
DrawTabData commit gets a fresh try, or run `deploy.yml` by hand to retry.

Pages must be set to "GitHub Actions" under Settings > Pages.

## Build for hosting

```
npm run build                                 (site at the domain root)
set BASE_PATH=/repo-name && npm run build     (GitHub Pages project site)
```

The output is in `build/`. Every recommendation gets its own page at
`/device/<id>/`, so shared links preview with that device's name and rating.

## Layout

- DrawTabData `data/recommendations/sevenpens-{ratings,notes,lists}.json`:
  Seven's dated ratings for tablets and pens, notes and the beginner list
  (see DrawTabData `docs/RECOMMENDATIONS.md`).
- DrawTabData `data/prices/<BRAND>-prices.json`: dated price observations,
  imported from the price workbook by DrawTabData `scripts/import-prices.py`
  (see `docs/PRICES.md`).
- DrawTabData `data/reference/pressure-tiers.json`: the IAF and max pressure
  tiers (see `docs/PRESSURE-TIERS.md`). The app never defines its own.
- `recs/app-recs.json`: what isn't a DrawTabData entity yet: family
  recommendations (iPad, Galaxy Tab S, …), "also sold as" names and rating
  label aliases.
- `recs/notes-pages.json`: tablet to "Seven's notes" page links (stopgap until
  DrawTabData carries them).
- `scripts/build-data.mjs`: reads DrawTabData (specs, pressure, ratings, prices) plus
  `recs/app-recs.json` and writes the catalog.
- `src/lib/catalog.ts`: types, filtering, sorting and labels.
- `src/routes/+page.svelte`: the main page (simple / expert, cards / table).
- `src/routes/device/[id]/`, `pen/[id]/`, `family/[id]/`: detail pages.
- `static/data/catalog.json`: the generated catalog the site loads. Specs,
  pens, families, links and pressure measurements come from the public
  [DrawTabData](https://github.com/TheSevenPens/DrawTabData) repo; so do
  ratings, notes and prices; family recommendations come from `recs/`.

## Rules the data follows

- One rating per device. The current rating is the latest record; a device
  that was on more than one page takes its newest rating.
- DECENT was merged into OK.
- Family recommendations (iPad, Galaxy Tab S, etc.) are rated as families.
- Xencelabs Pen Display 16 Lite carries the rating of the original Pen
  Display 16 (same hardware, different box contents).
