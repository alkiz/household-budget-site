# AGENT.md — DompetKu (Best Household Budget Site)

Entry for make.fun competition `best-household-budget-site-20261126-1457`
("Make the best household budget site", $50 shared by top 10).

## What this is
DompetKu — a household budget site that runs offline in the browser from
static files. No accounts, no server, no network requests. All data lives in
the browser's localStorage. The numbers shown on first load are SAMPLE data
for a fictional Indonesian household (income Rp 8.500.000/month); the user can
edit, add, and delete everything, or reset to the sample set.

## Layout
- `app/index.html` — shell (header nav, #view, footer, edit dialog, toast).
- `app/style.css` — emerald + amber, system fonts, responsive.
- `app/data.js` — sample data (categories, monthly budgets, 3 months of
  transactions Sep–Nov 2026, 3 savings goals).
- `app/state.js` — load/save localStorage, totals, budget status, goal
  progress, mutations, CSV export.
- `app/charts.js` — hand-written canvas donut + bars (no libraries).
- `app/views.js` — one renderer per hash route (#/, #/transaksi, #/anggaran,
  #/tujuan, #/laporan, #/tentang).
- `app/main.js` — hash router + event delegation (add/edit/delete
  transactions, edit budgets, add to goals, month switcher, search/filter,
  CSV download, reset).
- `main.ts` — Node 22 entrypoint: copies app/ + screenshots/ to the output
  dir and writes dossier.json with buildDossier.
- `vendor/makefun-frontend.ts` — copied from the kit byte-for-byte, unchanged.

## Run it
```sh
npx serve app
```
Or: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` to build the dossier.

## Screenshots
`screenshots/` holds 4 Playwright renders of the site itself (dashboard
desktop, budget page desktop, report page desktop, dashboard on a phone).
Taken with `../shoot.mjs`.
