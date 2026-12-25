# Full Clear — Brand System (Direction A)

Handoff doc for implementation. Feed this file to Claude Code as project context. It defines the visual identity, design tokens, logo assets, copy voice, and component patterns for fullclearsolutions.com.

## 1. Identity

- **Brand name (display):** Full Clear — never "Full Clear Solutions" in the logo, nav, or headlines. "Full Clear Solutions" is the legal name; use it only in the footer copyright and legal pages.
- **What we are:** Independent OneStream consultancy for enterprise finance teams. Implementation, optimization, and rescue.
- **Brand idea:** *Financials brought into focus.* Everything visual derives from this — the focus-bracket logo, the blur-to-sharp motion signature, the ledger-style content cards.
- **Personality:** Precise, candid, senior. A trusted advisor who speaks plainly, not an agency that sells. Premium but warm — editorial serif on paper, not corporate blue on white.

## 2. Design tokens

Use CSS custom properties (or the Tailwind v4 `@theme` block below). Never introduce colors outside this palette.

| Token | Hex | Use |
|---|---|---|
| `--color-paper` | `#FAF8F2` | Page background (warm off-white, never pure white pages) |
| `--color-card` | `#FFFFFF` | Card/surface background |
| `--color-ink` | `#1C171A` | Headings, primary text, dark band backgrounds |
| `--color-ink-soft` | `#4E4549` | Body text, secondary text |
| `--color-burgundy` | `#8C1833` | Brand color: primary CTAs, links, accents, logo |
| `--color-burgundy-deep` | `#5C1624` | Hover state for burgundy |
| `--color-slate` | `#3E5C76` | Secondary accent, focus rings, charts |
| `--color-line` | `#E5DFD7` | Hairline rules, borders, dividers |
| `--color-success` | `#2E6B4F` | "On time" / positive statuses (bg tint `#E8F2EC`) |

On dark (`--color-ink`) backgrounds: text `#F1ECEE`, muted text `#C9C2C5`, burgundy lifts to `#8E2A3E` for hover.

**Warm tints**, only for the uses below:

| Token | Value | Use |
|---|---|---|
| `--color-tint` | `#F2EEE6` | Homepage close calendar and `/consulting` catalog background |
| `--color-tint-deep` | `#EFEAE1` | Homepage founder strip background |
| `--color-tint-line` | `#DFD8CC` | Founder strip top and bottom rules |
| `--color-tint-rule` | `#CBBCB0` | Founder strip column divider |
| `--color-tint-hover` | `#F4EEE6` | Homepage service row hover |

Also: `--color-plate-dot` (`#86645038`) for the dot grid behind plates (§5.6), and `--radius-btn` (2px) for buttons (§6).

### 2.1 Product exception: Basin

Basin is Full Clear's own close platform, with its own identity (light by default with warm paper surfaces and one harbor slate accent, an optional warm dark mode, and the filled b logo). The palette is chosen to sit beside Full Clear's: the accent is a deeper, bluer relative of `--color-slate`. Burgundy is never used inside Basin, because in a finance app it reads as a negative figure. On the Basin page only, two things may appear outside the palette above, because they *are* the product:

- **Product screenshots** of Basin in its default light mode, shown as-is, framed by Full Clear's focus brackets (Full Clear's frame, Basin's content), captioned "seeded demo data — not client data."
- **The Basin logo**, in `--color-basin` (`#2A5A78`, about 7:1 on paper; the same value as the app's light `--color-accent`). The focus brackets around the Basin screenshot use the same token.

The logo is the name in lowercase, where the opening of the b is a basin filled to a level. The b alone is the symbol, for icons. Walls are `--color-basin`; the level is `--color-basin-level` (`#93BDD8`), and it is never used without the walls. In running text the product is always written "Basin". The source of truth for the full logo is `components/Logo.tsx` in the Basin repo. The symbol:

```svg
<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <path fill="#2A5A78" d="M4 2H8V10H28V21C28 25.97 23.97 30 19 30H13C8.03 30 4 25.97 4 21ZM8 14V21C8 23.76 10.24 26 13 26H19C21.76 26 24 23.76 24 21V14Z"/>
  <path fill="#93BDD8" d="M24 18V21C24 23.76 21.76 26 19 26H13C10.24 26 8 23.76 8 21V18H24Z"/>
</svg>
```

On dark, the walls turn `#F4EFE9` and the level stays `#93BDD8`. The a and s are Instrument Sans outlines (SIL Open Font License 1.1); the b, i and n are drawn for Basin.

**Bay** is Basin's mascot: a small basin of water in the shape of the b. On this site Bay appears only inside the Basin film and its poster on `/basin`, never as a Full Clear illustration. In the Basin app Bay keeps to empty screens, waits, errors and finished months, never reports.

Never use the Basin accent for text, buttons, links, or any Full Clear UI. Inside the Basin app, the endorsement runs the other way: a quiet "Built by Full Clear ↗" link in Basin's own styling.

### 2.2 Named offers

Full Clear sells a small set of named, fixed-scope offers. Each is a page of its own, sits inside one service line, and has its own mark and its own color scheme. They are services, not software: describe them as "a Full Clear offer" (or "diagnostic"), never as a product or platform.

| Offer | Page | Service line | Paper | Ink | Accent | Lift (on dark) |
|---|---|---|---|---|---|---|
| Sounding Line | `/sounding-line` | Rescue | `#E6F5F4` | `#0D3037` | `#075B62` teal | `#A6E7E1` |
| Rulewright | `/rulewright` | Optimize | `#F1EDF9` | `#281541` | `#563288` violet | `#DCC1FF` |
| Taper | `/taper` | Optimize | `#F4F1FF` | `#211C34` | `#483C73` plum | `#D6F879` lime |
| Camber | `/camber` | Optimize | `#F4F2ED` | `#181A1B` | `#9E5A1E` bronze | `#D98B43` |
| First Chair | `/first-chair` | For firms | `#FBF7EC` | `#1A1512` | ink | `#F2C230` gold |

Visitors see descriptive names; the names above survive only in URLs, tokens and class names: Sounding Line is **Build Diagnostic**, Rulewright is **Rule Refactoring**, Taper is **Application Cleanup**, Camber is **Readiness Check**, First Chair is **Lead Architect**.

The values live as tokens in `src/style.css` (`--color-<offer>-paper`, `-ink`, accent, lift).

Rules:

- The scheme applies inside `<main>` of that offer's own page, through the `offer-theme offer-<slug>` classes, which remap the core tokens (paper, ink, burgundy, line, on-dark). Components are unchanged: use the normal classes and they take the scheme. The header and footer stay Full Clear.
- The accent takes burgundy's role on the page (buttons, eyebrows, links, the hero underline). The lift color is for the dark band only, where it replaces the accent.
- First Chair has no accent of its own: ink does that job, the hero sits on gold, and gold is the lift on the dark band.
- Outside its own page, an offer's scheme appears in three places only: its poster (`src/partials/offer-posters.html`, used on the homepage and `/consulting#offers`), its swatch in the Services menu, and its row in an offer list (mark, link text, hover tint).
- Posters: flat, shadowless, the offer's own plate on its own paper (Lead Architect on gold). The plate draws once on arrival and moves only while pointed at or focused; on touch screens it plays for four seconds as it passes mid-screen. Two wide, then three; on phones, text beside a small plate.
- Type, layout, the ledger card and the one dark band are standard Full Clear on every offer page.
- Offer pages carry no prices, durations, or client results until the owner supplies real ones.

### Tailwind v4 theme block

```css
@theme {
  --color-paper: #FAF8F2;
  --color-card: #FFFFFF;
  --color-ink: #1C171A;
  --color-ink-soft: #4E4549;
  --color-burgundy: #8C1833;
  --color-burgundy-deep: #5C1624;
  --color-slate: #3E5C76;
  --color-line: #E5DFD7;
  --color-success: #2E6B4F;
  --font-display: "Spectral", Georgia, serif;
  --font-body: "Public Sans", system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", monospace;
  --radius-sm: 4px;
  --radius-md: 6px;
  --color-tint: #F2EEE6;
  --color-tint-deep: #EFEAE1;
  --color-tint-hover: #F4EEE6;
  --color-tint-line: #DFD8CC;
  --color-tint-rule: #CBBCB0;
  --color-plate-dot: #86645038;
  --radius-btn: 2px;
}
```

## 3. Typography

Google Fonts import: `Spectral:wght@400;500;600`, `Public+Sans:wght@400;500;600`, `IBM+Plex+Mono:wght@400;500`.

| Role | Face | Rules |
|---|---|---|
| Page titles and section headings | **Public Sans** 600 | Tight tracking (about −0.03 to −0.07em, tighter at larger sizes), line-height 1.03–1.1 |
| Display contrast | **Spectral** 400–600 | The emphasized hero phrase (`.total`, see §5.4), row titles, ledger titles, dark-band headings, the featured article title, and headings in the AI guide and articles. No italic or accent-colored headline phrases, except the burgundy second line of the homepage hero |
| Body | **Public Sans** 400–600 | 16–17px base, line-height 1.6, max width ~60ch |
| Labels / data / eyebrows | **IBM Plex Mono** 400–500 | 11–12px, uppercase, letter-spacing 0.08–0.16em. Used for eyebrows, table figures, captions, footer |

Type scale: homepage hero `clamp(3rem, 6.5vw, 4.95rem)`, with interior heroes set per page in `src/style.css`; section h2 `clamp(2rem, 3.5vw, 3rem)` on the homepage and `clamp(1.9rem, 3.35vw, 2.7rem)` on interior pages; row titles ~1.25rem Spectral 600.

Never use Spectral for body copy (an article's lead paragraph and pull quotes are the exceptions). All numbers/data use Plex Mono.

## 4. Logo

Mark = focus brackets (burgundy) framing three rising bars (two ink, tallest bar burgundy). Meaning: financials brought into focus. Lockup = mark + "Full Clear" in Spectral 600.

**Primary mark (light backgrounds):**

```svg
<svg width="34" height="34" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M4 13 V8 a4 4 0 0 1 4-4 h5" stroke="#8C1833" stroke-width="3" stroke-linecap="round"/>
  <path d="M36 27 v5 a4 4 0 0 1 -4 4 h-5" stroke="#8C1833" stroke-width="3" stroke-linecap="round"/>
  <rect x="12" y="21" width="4.5" height="7" rx="1" fill="#1C171A"/>
  <rect x="18" y="16" width="4.5" height="12" rx="1" fill="#1C171A"/>
  <rect x="24" y="11" width="4.5" height="17" rx="1" fill="#8C1833"/>
</svg>
```

**Dark-background variant:** bars `#EDE7E2` (keep tallest bar burgundy, lifted to `#A93A50` if contrast is poor), brackets `#A93A50`.

Rules: minimum 24px render size; clear space = height of one bar on all sides; never re-add the glasses; never stretch, recolor outside palette, or add effects. Favicon = mark only.

## 5. Signature elements

These make the site recognizably Full Clear. Use them; don't invent competing motifs.

1. **Focus brackets:** two corner brackets (top-left, bottom-right, 2.5px burgundy) framing a photo or product screenshot. Max one framed element per screen. Not used on the homepage hero.
2. **Resolve animation:** the featured element (the Basin screenshot on `/basin`) animates `filter: blur(7px) → blur(0)`, opacity 0.55 → 1, over 1.6s ease-out, once on load. Always wrap in `@media (prefers-reduced-motion: reduce)` to disable.
3. **Ledger statements:** content presented as close-checklist tables on a flat sheet (2px ink rule on top, double rule below, no shadow, no rounded corners) — Spectral title, hairline `--color-line` row rules, Plex Mono right-aligned figures, green "✓ Day N" statuses, mono caption bottom-right (e.g., "close cycle: 8 days → 3 days").

4. **The total rule:** the accountant's double underline that marks a final figure. It underlines one phrase in each interior hero headline (`.total`, burgundy; not used on the homepage hero) and closes ledgers and ruled tables (3px double ink border under the last row).
5. **Print Studio layout:** the homepage reads as a printed statement, not a landing page. The hero is light: headline and actions on the left, and on the right a line engraving in which many strands (local ledgers) pass through eliminations and converge into one group close (`public/images/close-study.svg`). Below it: a tinted strip introducing Grant, sections with the label in a left margin column (`.sheet` / `.sheet-label`), the close calendar as a flat workday grid (`.cal`), and fixed-scope offers as posters in their own colors. The page's one dark ink band is the closing assessment section. No floating cards and no split text-plus-mock-UI heroes. The one sanctioned card grid is the fixed-scope posters (§2.2) on the homepage and `/consulting#offers`.
6. **Plates:** interior heroes pair the headline with a bespoke line engraving (`src/partials/plate-*.svg`) on a dot grid, captioned "Illustrative, not client data." Plates take their colors from the tokens, so they follow each offer's scheme.

**Motion.** Motion explains the subject; it never decorates. Code: `public/motion.js` and the "Motion layer" block in `src/style.css`.

- **Live close study (homepage hero):** the strands draw in, breathe, and bend like strings under the pointer. Postings travel down them and land in the group close. Same curves and colors (`--color-strand-top` `#C64F32`, `--color-strand-mid` `#A11432`, `--color-strand-deep` `#57142D`) as `close-study.svg`, which stays as the static version.
- **The one-close line (homepage only):** the hero's single line runs down the left margin with the scroll, marks each section label, and ends at "Book an assessment" in the dark band.
- **Plates:** each engraving draws itself once, then moves the way its subject does (the plumb bob hangs, the arch takes load, the cube layers separate). A new plate needs a `data-plate` name and its own reason to move.
- **Steps and history:** numbered steps and dated history (`.steps`) get a margin line that follows the scroll and marks each row. Add the class to any list of ruled rows whose order matters.
- **Page pieces:** the OneStream calculation path walks from Local to Top, the contact agenda runs in proportion to its minutes, the Basin bowl fills, and articles show reading progress on the header rule. Each plays once or follows the reader.
- **Arrivals:** section headings come into focus and ruled rows post one after another, once each. Not used inside articles.
- **Limits:** no scroll-jacking, no parallax, no counting numbers. Color hovers stay at 150ms. Anything that loops has a visible Pause button, and everything is off under `prefers-reduced-motion`.

## 6. Components

- **Buttons:** radius 2px (`--radius-btn`), 12px/22px padding, Public Sans 600. Primary: burgundy bg, white text, hover burgundy-deep. Secondary: 1px ink border, transparent bg, hover inverts to ink bg / paper text. The header CTA is ink rather than burgundy. Focus-visible: 2px slate outline, 3px offset.
- **Nav:** sticky, paper at 92% opacity + backdrop blur, 1px line border-bottom, 68px tall. Lockup left; Services / OneStream / AI / Basin / About / Blog / primary CTA right. Services opens a menu of the five fixed-scope services (hover, or the arrow button for keyboard and touch).
- **Sections:** 80px vertical padding, max-width 1120px, 24px side padding. Separate with 1px `--color-line` rules, not background color changes. Exceptions: one dark ink band per page, and the warm tints on the homepage founder strip and close calendar and the `/consulting` catalog.
- **Service rows:** ruled list rows (not cards): Spectral name column, body description, mono uppercase link with → arrow. Grid `220px 1fr auto`, collapsing to stacked on mobile.
- **Eyebrows:** every section may open with a mono uppercase burgundy eyebrow label, followed by a hairline that runs to the edge of its column.
- **Footer:** small lockup + mono legal line: `© 2026 FULL CLEAR SOLUTIONS · INDEPENDENT ONESTREAM CONSULTANCY`.

Quality floor: responsive to 360px, visible keyboard focus everywhere, reduced motion respected, WCAG AA contrast (burgundy on paper passes for text ≥ 14px bold / 18px regular — use ink for long text).

## 7. Voice & copy

- No em dashes (owner's rule): use a comma, colon, parentheses or a period instead. Title separator is " | ". En dashes only as list markers and in ranges.
- Plain verbs, sentence case, no filler. "Book an assessment," not "Get Started" or "Learn More."
- Candid-advisor tone: "no discovery theater, no 40-slide deck." Confidence through specificity (close days, cycle times), never through superlatives ("world-class," "leading," "cutting-edge" are banned).
- Finance vocabulary, used correctly: close, consolidation, intercompany eliminations, FX translation, cube views, workflows, planning, reporting.
- The three services are always named **Implement / Optimize / Rescue**, in that order.
- One CTA verb site-wide: "Book an assessment." Secondary: "See capabilities," which always links to `/consulting`; in-page jumps say what they reveal ("See the scope," "See core modules"). On `/basin` the primary is "Try live demo" and "Book an assessment" is secondary. Exception: the `/partners` page speaks to firms staffing a role (C2C or SOW), where an assessment is the wrong ask — its primary CTA is "Send a role," and its secondary is "Capability statement (PDF)." `/first-chair` speaks to the same audience and uses the same pair. The homepage partner strip carries "Send a role" as a ghost button, linking to `/contact?type=c2c#form`.
- Placeholder stats and quotes in mockups (e.g., "8 days → 3 days") must be replaced with real client numbers before launch — never ship invented results.

## 8. Stack recommendation

- Tailwind CSS v4 with the `@theme` block above as the single source of truth. No DaisyUI — its themed components fight this identity.
- shadcn/ui only if interactive components (forms, dialogs) are needed; restyle with these tokens.
- Fonts via Google Fonts with `display=swap`; preconnect to fonts.googleapis.com.
- `homepage-mockup.html` is the original mockup and predates the statement layout (§5.5). The live reference is `src/pages/index.html`. Reference screenshots that informed the hero are in `brand/inspiration/astra/`.
