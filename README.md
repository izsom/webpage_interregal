# interregal.hu – new website

Astro site for InterRegal Hungária Kft. (Metalsistem distributor): homepage with split hero, products,
B2B / B2C usage pages, about, contact, plus a React shelf configurator (Polckalkulátor) for Super 1-2-3 shelving.
Plans: `plan_shelf_configurator.md`, `interregal_website_rebrand_plan.md`, notes in `notes.md`.

## Run

Node 22 is installed via Homebrew as `node@22` (keg-only). Add it to your shell once:

```sh
echo 'export PATH="/opt/homebrew/opt/node@22/bin:$PATH"' >> ~/.zshrc
```

```sh
npm install
npm run dev        # http://localhost:4321/polckalkulator
npm test           # engine + order function unit tests
npm run check      # type check
npm run build      # static site into dist/
```

## Structure

| Path | What |
|---|---|
| `src/pages/` | `/`, `/termekeink` (+ `[slug]`), `/felhasznalas/ceges`, `/felhasznalas/privat`, `/cegunkrol`, `/kapcsolat`, `/adatkezeles`, `/polckalkulator`, `sitemap.xml` |
| `src/content/products.ts` | Product categories: texts, uses, product lines, photos (one page each) |
| `src/site.ts` | Company data (phones, offices, Cg., adószám) and the main menu |
| `src/components/` | `PageHero`, `ProductCard`, `ContactBlock` (offices + contact form), `TypePlate` |
| `src/assets/photos/` | Website photos, downscaled copies from `pictures/` (sources in `CREDITS.md`). `pictures/` itself is git-ignored |
| `functions/contact.ts` | `POST /api/contact` – contact form, same env vars as the order function |
| `public/_redirects` | 301 redirects from the old interregal.hu URLs (Netlify) |
| `src/configurator/catalog/articles.csv` | Article list, one article per row (**placeholder** prices for now) |
| `src/configurator/catalog/settings.json` | Non-article settings: VAT, geometry, assembly rules, load class names, `placeholder` flag |
| `scripts/build-catalog.ts` | Validates the CSV and writes `catalog.generated.json` (git-ignored); runs before dev/build/test/check |
| `src/configurator/engine/` | Pure TypeScript: wall fitting, layout, parts list, prices, validation, URL state |
| `src/configurator/ui/` | React UI: `Configurator`, `Drawing2D` (SVG), `View3D` (three.js, lazy-loaded), `Summary`, `OrderForm` |
| `src/configurator/presets.ts` | Garage / cellar / pantry starting points (links for the B2C pages) |
| `src/configurator/order.ts` | Order validation + email texts, shared by browser and server |
| `functions/order-request.ts` | `POST /api/order-request` serverless function (Netlify by default) |

## Article list (`articles.csv`)

One article per row. Edit it in Excel / Numbers / Google Sheets and save as **CSV (UTF-8)**;
`;` (Hungarian Excel) and `,` (Google Sheets) are both detected. Decimal comma is fine (`4100,50`).
Lines starting with `#` are comments. Column order doesn't matter; header names do.

| Column | Needed for | Meaning |
|---|---|---|
| `article_id` | all, unique | Article number (cikkszám) |
| `article_group` | all | `upright`, `shelf`, `clip`, `foot`, `bracing`, `anchor` |
| `name` | all | Name shown in the parts list and emails |
| `height_mm` | upright | Upright height |
| `length_mm` | shelf, bracing | Shelf / bracing length |
| `depth_mm` | shelf | Shelf depth |
| `load_class` | shelf | e.g. `S1`; display names in `settings.json` → `loadClassNames` |
| `max_load_kg` | shelf (required), upright (optional) | Max load per shelf / per bay |
| `net_price_huf` | all | Net unit price in HUF |
| *any other column* | – | Kept as extra attributes (e.g. `weight_kg`, `finish`) for later use |

The offered heights, lengths, depths and load classes are taken from the rows automatically.
After editing, run `npm run catalog` (also runs automatically before `dev`, `build`, `test`, `check`).
It stops with line-numbered errors (duplicate id, unknown group, missing/invalid values) and warns
about gaps, such as a shelf size missing in one load class.

When the real price list is in, set `placeholder` to `false` in `settings.json` and check the
geometry and assembly rules there (`pitchMm`, `uprightWidthMm`, `rules`, …) with InterRegal.

## Order emails

The function sends via [Resend](https://resend.com). Set these env vars on the host:
`RESEND_API_KEY`, `ORDER_EMAIL_TO` (InterRegal inbox), `ORDER_EMAIL_FROM` (verified sender
address on the interregal.hu domain), optional `SITE_URL`. Without them the form shows an error with
a pre-filled email link and the phone number as a fallback. In `npm run dev` the function is not
served (use `netlify dev` once hosting is chosen).

## Open items

- Real price list, part numbers and assembly rules from InterRegal.
- Confirm the public email address and phone number in `src/site.ts`.
- Hosting choice (Netlify configured in `netlify.toml`).
- Final website texts (first drafts are based on the old site) and key numbers (e.g. number of projects).
- Photos of real home installations (garage, cellar, pantry); permission to use Metalsistem photos (`ms-*.jpg`).
- `/adatkezeles` is a placeholder – the final GDPR notice is needed before go-live.
