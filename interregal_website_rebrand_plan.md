# Interregal.hu – Website Rebrand & Execution Plan

**Project Goal:** Rebrand [interregal.hu](https://www.interregal.hu) into a modern, mobile-first, SEO-optimized website targeting both **B2B (industrial/commercial)** and **B2C (home/garage)** customers in Hungary, highlighting the official **Metalsistem** partnership.

**Core Visual References:**
* **Homepage Split Hero:** [Armada Snowboards](https://www.armadasnow.com/en-us) (50/50 visual split)
* **Product Catalog Structure:** [Interregal Current Products](https://www.interregal.hu/ajanlataink.html) (modernized into filterable cards & individual SEO pages)
* **Shelf Configurator UX:** [Regalsistem Designer](https://www.regalsistem.sk/navrhar?from=menu) & [UGP Polckalkulátor](https://ugp.hu/polckalkulator/)

---

## 1. Site Architecture & Navigation

### Primary Menu Bar (Sticky Header)
* **Left:** Interregal Logo (links to Homepage `/`)
* **Center Links:**
  * `Termékeink` (Product Catalog)
  * `Felhasználás` (Dropdown menu)
    * *Céges ügyfél (B2B)*
    * *Privát ügyfél (B2C)*
  * `Polckalkulátor` (Interactive Shelf Configurator – subtly highlighted)
  * `Cégünkről` (About Us, History, Certifications)
  * `Kapcsolat` (Contact & Inquiry)
* **Right CTA:** `[Ajánlatkérés]` button (smooth-scrolls to contact form or opens quick-quote modal)
* **Mobile/Tablet:** Collapses into a clean hamburger menu with the primary CTA easily accessible.

---

## 2. Page-by-Page Blueprint

### A. Homepage (`/`)
Vertical, full-width block structure designed for smooth scrolling and immediate audience segmentation.

1. **Block 1: Split Hero (50/50 Desktop | Stacked Mobile)**
   * **Left Side (`Céges vásárló`):** Full-bleed warehouse/pallet racking photo. Headline + subtext about industrial systems, design, and installation. CTA button -> `/felhasznalas/ceges`.
   * **Right Side (`Privát vásárló`):** Full-bleed organized home garage/pantry photo. Headline + subtext about custom-sized home shelving. CTA button -> `/felhasznalas/privat` or `/polckalkulator`.
   * *UX Note:* Subtle image zoom + overlay darkening on hover.

2. **Block 2: About Us – What We Sell (`Cégünkről – Kínálatunk`)**
   * Brief 2–3 sentence intro positioning Interregal as the official Hungarian distributor of **Metalsistem**.
   * 4-column visual card grid linking to core categories:
     1. Polcos állványok (Shelving systems)
     2. Raklapos állványok (Pallet racking)
     3. Karos állványok (Cantilever racking)
     4. Gördíthető & Galéria (Mobile shelving & Mezzanines)
   * CTA button: `[Összes termék megtekintése]` -> `/termekeink`.

3. **Block 3: Trust, History & Key Numbers (`Számokban & Tanúsítványok`)**
   * Darker contrast background section for B2B credibility.
   * **Key Metrics:** `20+ év` piaci jelenlét | `1000+` sikeres projekt | `100%` európai minőség (Olaszország)
   * **Logo Strip:** Metalsistem, TÜV SÜD, ISO 9001, CE.

4. **Block 4: Contact & Quick Inquiry (`Kapcsolat`)**
   * **Left Column:** Phone, email (`info@interregal.hu`), office/warehouse address, embedded Google Map.
   * **Right Column:** Short contact form (Name/Company, Email, Phone, Message, Checkbox: `Céges` / `Privát érdeklődő`, Submit button).

---

### B. B2B Solutions (`/felhasznalas/ceges`)
* **Hero Banner:** "Raktártechnikai megoldások vállalkozásoknak" + CTA: `[Helyszíni felmérés kérése]`.
* **Industry Sector Grid:**
  * *Kereskedelem & Logisztika* (Pallet racking, pick-and-pack)
  * *Gyártás & Termelő üzemek* (Heavy-duty shelving, cantilever/karos állvány)
  * *Élelmiszeripar* (Galvanized, hygienic storage)
  * *Gumiabroncs & Nagyméretű áruk* (Tyre racks, long-span shelves)
* **Reference Projects Gallery:** Photo cards showcasing completed projects tagged by Sector, Product Used, and Load Capacity.
* **Process Strip:** 1. Konzultáció → 2. Tervezés → 3. Szállítás & Szerelés → 4. Felülvizsgálat (TÜV).

---

### C. B2C Solutions (`/felhasznalas/privat`)
* **Hero Banner:** "Hozd ki a maximumot az otthoni tárolásból!" + CTA: `[Polckalkulátor indítása]`.
* **Room-by-Room Inspiration (Alternating Image/Text Blocks):**
  * *Garázs:* Wall-to-wall shelving, tyre storage, heavy tools.
  * *Pince & Tároló:* Moisture-resistant galvanized steel, seasonal boxes.
  * *Kamra & Háztartási helyiség:* Adjustable heights, clean look for groceries/jars.
* **Value Propositions:** Csavarmentes összeszerelés (boltless), állítható polcmagasság, rozsdamentes horganyzott acél, ipari teherbírás otthoni áron.

---

### D. Product Catalog (`/termekeink`)
* **Filter Bar:** `Összes` | `Polcos` | `Raklapos` | `Karos` | `Gördíthető` | `Galéria` | `Kiegészítők`
* **Product Cards Grid:** Each card links to its own **dedicated SEO page** containing:
  * High-resolution photo gallery & technical drawings.
  * Specifications (load capacity, dimensions, material).
  * Key advantages & B2B/B2C use-case tags.
  * Sticky/prominent CTA: "Kérjen ajánlatot erre a termékre!"

---

### E. Shelf Configurator (`/polckalkulator`)
* **Desktop Layout:**
  * **Left (70%):** Interactive 2D/3D canvas displaying modules, dimensions, and shelf levels. Controls for Reset & View toggle.
  * **Right (30%):** Settings panel (Height, Depth, Number of shelves `+/-`, Add module widths e.g., `+90cm`, `+120cm`).
  * **Bottom of Panel:** Estimated price calculation + `[Kosárba / Ajánlatkérés]` button.
* **Mobile/Tablet Layout:**
  * Canvas pinned cleanly at the top (compact height).
  * Controls scrollable underneath.
  * Sticky bottom bar displaying total price and `[Ajánlatkérés]` CTA.

---

### F. About Us (`/cegunkrol`)
* **Company Story:** 20+ years of history, mission, and expertise in Hungary.
* **Metalsistem Partnership:** Highlighting Italian engineering, galvanized steel quality, and Interregal's role as an official distributor.
* **Certifications & Safety:** Details on TÜV, ISO, and mandatory annual rack inspections.
* **Key Numbers Strip & Contact Block** (reused from Homepage for consistency).

---

## 3. SEO & Technical Execution Checklist

- [ ] **URL Structure & Keyword Targeting:** Create individual URLs and unique `H1` tags for every major product (e.g., `/termekeink/karos-allvany`, `/termekeink/raklapos-allvany`) and B2C topic (e.g., `/felhasznalas/privat/garazspolc`).
- [ ] **Content Migration:** Retain existing technical content from `interregal.hu`, rewritten with natural Hungarian search keywords.
- [ ] **Media Optimization:**
  * Source high-res images from current site, Metalsistem media library, and reference shoots.
  * Convert all images to **WebP** format for fast mobile loading.
  * Add descriptive Hungarian `alt` tags (e.g., `alt="Metalsistem horganyzott garázspolc szerelés"`).
- [ ] **Responsive Breakpoints:** Test thoroughly across Mobile (`<768px`), Tablet (`768px–1024px`), and Desktop (`>1024px`).
- [ ] **Analytics & Tracking:** Install Google Analytics 4 (GA4) and Google Search Console; track clicks on `[Ajánlatkérés]` and configurator completions.
- [ ] **Redirects:** Set up `301` redirects from old `.html` URLs (like `/ajanlataink.html`) to their new counterparts so existing Google rankings are preserved.