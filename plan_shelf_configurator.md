# Polckalkulátor (shelf configurator) – implementation plan

## Context
The new interregal.hu site (see `interregal_website_rebrand_plan.md`, `notes.md`) needs a B2C shelf configurator
for home/garage users, comparable to regalsistem.sk/navrhar and ugp.hu/polckalkulator. Product line: Metalsistem
Super 1-2-3 (boltless, galvanised). Phase 1 ends in an order/quote request (email), no online payment yet.
The repo is empty, so this plan also bootstraps the project; the rest of the site follows in later plans
(wireframe → design → content, as described in `notes.md`).

## Decisions made
- Input flow: **"fit my wall" → automatic bay proposal → per-bay editing**.
- Preview: **2D SVG drawing** (front + side view with dimensions) in v1; **optional "3D nézet" button** that
  lazy-loads a simple procedural 3D view (boxes/plates, no CAD). CAD models are an optional later upgrade.
- Price list: provided by InterRegal later → build against a placeholder catalog JSON, clearly marked.
- Prices shown gross (27% VAT) for B2C, net also listed.

## Reference analysis (for UX)
- **regalsistem.sk**: per-column height/depth/length/shelf count/load class; server-rendered PNG; cart. Dated.
- **ugp.hu**: React + Tailwind + three.js + jsPDF, wall length up to 7000 mm → auto bays; ~1.3 MB JS. Good flow, heavy.

## Stack
- **Astro** (static site, Hungarian, SEO-friendly) + **React island** for the configurator.
- **TypeScript**, **Vitest** for the calculation logic.
- 3D: **three.js via @react-three/fiber + drei**, loaded with dynamic `import()` only on button click.
- Order request: one serverless function (Netlify/Vercel/Cloudflare – decided at hosting time) sending email
  (e.g. Resend/Brevo) to InterRegal + customer copy.

## Structure (new files)
```
src/
  pages/polckalkulator.astro          page shell, SEO text, mounts the island
  configurator/
    catalog/super123.json             PLACEHOLDER parts: id, type, dims, load class, net price
    engine/
      types.ts                        Config, Bay, Layout, BomLine, Catalog
      layout.ts                       fitWall(): wall width → bay widths (fewest bays, valid shelf lengths)
      bom.ts                          layout → parts list (shared uprights between neighbouring bays,
                                      shelves, connectors/clips, foot plates, bracing if required)
      price.ts                        BOM × catalog → net, VAT, gross
      validate.ts                     load limits, height/depth ratio → wall-anchoring warning
      url.ts                          encode/decode config in URL (shareable link)
      *.test.ts
    ui/
      Configurator.tsx                state, step 1 (wall inputs) + step 2 (bay editor)
      Drawing2D.tsx                   SVG front + side view, dimension lines, click bay to select
      View3D.tsx                      lazy-loaded; boxes/plates from the same Layout, orbit controls
      Summary.tsx                     parts list, prices, print/PDF (print stylesheet), request form
functions/order-request.ts            validates payload, re-calculates price server-side, sends emails
```
Key principle: `engine/` is pure and framework-free; both views and the server function consume the same
`Layout`/BOM, so 3D, CAD models or a later webshop cart plug in without rework.

## Steps
1. Bootstrap Astro + React + TS + Vitest; base layout and `/polckalkulator` page.
2. Define catalog schema + placeholder Super 1-2-3 data (flag `placeholder: true`, banner in UI).
3. Engine: fitWall, BOM, price, validation, URL state — with unit tests.
4. UI: inputs, 2D SVG drawing, bay editor, summary; mobile layout (drawing on top, sticky price bar).
5. Presets (garázs / pince / kamra) as URL configs, to be linked from B2C pages.
6. Lazy 3D view behind "3D nézet" button.
7. Print/PDF offer via print CSS (no jsPDF dependency).
8. Order-request function + email; form with name, email, phone, address, note, GDPR consent.

## Open inputs (from InterRegal)
- Super 1-2-3 price list with part numbers, available heights/lengths/depths, load classes per shelf.
- Assembly rules they apply (e.g. when bracing/wall anchoring is required, max shelves per bay).
- Email recipient for requests; hosting choice.

## Verification
- `npm test`: engine unit tests (fitWall edge cases, shared uprights count, load limit errors, price/VAT rounding).
- `npm run dev`: manual check at 375 / 768 / 1280 px; 2D drawing dimensions match inputs; URL share restores config.
- Check that the 3D chunk is not downloaded until "3D nézet" is clicked (browser Network tab) and initial JS stays small.
- Submit a test request locally against the function and confirm both emails arrive.
