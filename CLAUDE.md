# Project: Full Clear Website (fullclearsolutions.com)

## Brand
- **`/brand/BRAND.md` is the single source of truth** for colors, typography, logo, components, motion, and copy voice. Read it before styling anything.
- Display name is **"Full Clear"** — "Full Clear Solutions" (legal name) appears only in the footer copyright line, the privacy page, and JSON-LD `legalName`.
- CTAs site-wide: primary **"Book an assessment"**, secondary **"See capabilities"**. "See capabilities" always links to `/consulting`; in-page jumps say what they reveal ("See the scope", "See core modules"). On `/basin` the primary is **"Try live demo"**, with "Book an assessment" as its secondary. No "Get Started" / "Learn More". One audience-specific exception: `/partners` and `/first-chair` (for SIs, consulting firms and staffing partners) use **"Send a role"** → `./contact#form`, with **"Capability statement (PDF)"** as its secondary. The homepage partner strip carries the same "Send a role" as a ghost button → `/contact?type=c2c#form`. The homepage Basin section also carries a **"Download for Windows"** ghost button for the Basin desktop app (source in the Basin repo under `desktop/`); bump its version, size and URL together when a new installer ships.
- Services are always **Implement / Optimize / Rescue**, in that order.
- **No em dashes** anywhere on the site (no `—`, `&mdash;`, or ` -- `): use a comma, colon, parentheses or a period. Page titles use `Page | Full Clear`. En dashes only for list markers and ranges (`2024 &ndash; present`).
- The site contains **no client stats or testimonials** — never add invented results or quotes. Illustrative visuals (e.g. the hero ledger) must be labeled as such ("not client data").

## Architecture
- Static HTML site -- no framework, no client-side routing
- Source files: `src/pages/` (pages) and `src/partials/` (reusable fragments)
- Built output: `public/` (this is what gets deployed)
- Partials use `<!-- include:filename.html -->` syntax, processed by `build-html.js`

## Build
- `npm run build` -- builds HTML (partial includes) then rebuilds CSS (postcss)
- `npm run build:html` -- HTML only
- `npm run build:css` -- CSS only
- **Always run `npm run build` after editing files in `src/`**
- No watch mode or dev server -- rebuild manually

## Stack
- **Tailwind CSS v4** (via `@tailwindcss/postcss`). No DaisyUI, no component libraries.
- Design tokens live in the `@theme` block in `src/style.css` (copied exactly from BRAND.md §2). **Never hardcode hex values, font families, or radii** — any value outside the tokens is a bug. The sanctioned extra tokens are the warm tints (`--color-tint*`), `--color-plate-dot`, the hero strand gradient (`--color-strand-*`) and `--radius-btn` (2px, buttons only; see BRAND.md §2), `--color-basin` and `--color-basin-level` (Basin's logo and screenshot frame on `/basin` only, see BRAND.md §2.1) and the named-offer scheme tokens (`--color-sounding-*`, `--color-rulewright-*`, `--color-taper-*`, `--color-camber-*`, `--color-chair-*`), which apply only under `.offer-theme.offer-<slug>`: `<main>` on that offer's page, its poster, its Services menu swatch and its offer-list row (see BRAND.md §2.2). The offer theme remaps the core tokens, so offer pages still use the normal classes (`text-burgundy`, `bg-ink`, `.btn-primary`).
- **Named offers** (`/sounding-line`, `/rulewright`, `/taper`, `/camber`, `/first-chair`) are fixed-scope services, not software. They are listed on the homepage, `/consulting#offers` and the Services menu, and carry no prices, durations, or client results.
- Fonts: Public Sans (page titles, most section headings, body), Spectral (hero emphasis phrase, row and ledger titles, dark-band headings), IBM Plex Mono (eyebrows/data); see BRAND.md §3. Linked from Google Fonts with `display=swap` + preconnect (in `src/partials/head.html`); Cloudflare Fonts rewrites the link in production so files are served from our domain. Keep `/privacy` in step if this changes.
- Signature component classes (defined in `src/style.css`): `.btn/.btn-primary/.btn-ghost`, `.eyebrow`, `.total`, `.sheet/.sheet-label`, `.cal*`, `.focus-frame`, `.ledger*`, `.resolve`, `.quote`, `.field-*`, `.article`, `.on-dark`.
- Hero headlines emphasize one phrase with `<em class="total">` (Spectral, double underline), never italic or accent-colored text; the homepage hero is the one exception (burgundy Spectral second line, no underline). No floating shadowed cards or card grids: use ruled rows, flat `.ledger` sheets and margin-label `.sheet` sections (BRAND.md §5). The one sanctioned grid is the fixed-scope posters (`offer-posters.html`) on the homepage and `/consulting#offers`.
- Motion lives in `public/motion.js` plus the "Motion layer" block at the end of `src/style.css`; rules in BRAND.md §5 (Motion). It runs only under `html.motion` (set in `head.html` unless the visitor prefers reduced motion), and every page must be complete without it. Each plate is animated by its `data-plate` name. Looping scenes need the Pause button. No counters, no parallax, no scroll-jacking. Bump `motion.js?v=` in `footer.html` when it changes.
- No JS framework -- vanilla JS in `public/script.js`, loaded on every page that includes `footer.html`

## Key Files
- `brand/BRAND.md` -- brand system (tokens, voice, components); `brand/homepage-mockup.html` -- original mockup (superseded by `src/pages/index.html`)
- `src/style.css` -- Tailwind v4 entry: `@theme` tokens + component layer (edit this for styling)
- `src/pages/*.html` -- page source files (edit these, not public/)
- `src/partials/offer-posters.html` -- the five fixed-scope posters (partials can include other partials)
- `src/partials/navbar.html`, `head.html`, `footer.html` -- shared fragments
- `public/style.css` -- Tailwind build output (do not edit directly)
- `public/script.js` -- mobile nav, Services menu, contact form (partner mode via `?type=c2c`, Basin enquiries via `?type=basin`, service context via `?service=<slug>` from the offer pages, inline submit), AI page comparison switcher, dashboard sample Q&A (edit directly; not built from `src/`)
- `public/motion.js` -- motion layer: live homepage hero, the one-close line, plate animations, arrivals (edit directly; not built from `src/`)
- `public/images/mark.svg`, `mark-dark.svg` -- logo mark (light/dark); `og.png`, `apple-touch-icon.png` -- generated brand images
- `public/videos/basin-film.mp4` and `basin-film-poster.webp` -- the 88 second Basin film with music, at the top of `/basin` (source and full-size master in `/Users/grantdeker/Basin-film/v3`, not in this repo). Its text version and the speed-test note sit under it: keep them in step with the film. Keep any video under 25 MB, the most Cloudflare Pages will serve
- `public/videos/basin-demo.mp4` and `basin-demo-poster.webp` -- the silent `/basin` demo film, recorded from the Basin app on its seeded demo data; replace both together (and the "under two minutes" caption if the length changes)
- `brand/og.html` -- source for `public/images/og.png` (1200x630 share image; regenerate with headless Chrome, command in the file)
- `build-html.js` -- build script: partial includes, active nav state per page, and the "Send a role" header CTA on `/partners` and `/first-chair`
- `brand/capability-statement.html` -- source for `public/files/full-clear-capability-statement.pdf` (one Letter page, linked from `/partners`); after editing run `node brand/build-capability-statement.js` (needs Playwright/Chromium)

## External Services
- **Formspree** (`formspree.io/f/xgejqdlo`) -- contact form
- No analytics, no tracking, no cookies

## Git
- Default branch: `master`
- Remote: `https://github.com/Kiddeke/website-design.git`

## Conventions
- Tailwind utilities for layout/spacing; the component classes above for repeated brand patterns
- Sections: 80px vertical padding, max-width 1120px (`max-w-[1120px] px-6`), separated by 1px `border-line` rules — not background changes, except the warm tints listed in BRAND.md §6. Max one dark `bg-ink` band per page (`.on-dark`).
- Every section may open with a mono uppercase burgundy `.eyebrow` label
- Quality floor: responsive to 360px, visible keyboard focus (2px slate outline), WCAG AA contrast, semantic HTML
- Keep pages SEO-friendly: proper `<title>`, meta descriptions, OG tags, structured data (og:image is `images/og.png`)
