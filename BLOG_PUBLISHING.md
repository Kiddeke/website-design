# Blog publishing guide (used by the automated OneStream news publisher)

This site is built from `src/` into `public/` — **never edit `public/` by hand**. Publishing a
post means these steps, all of which must stay in sync:

1. **Create the post page** at `src/pages/blogpostN.html`, where N is the next unused number
   (check `src/pages/` and `blog-posts.json`). Copy the structure of the most recent
   `src/pages/blogpostN.html` exactly: `<!-- include:head.html -->`, canonical URL
   `https://www.fullclearsolutions.com/blogpostN`, the seo:meta block, JSON-LD Article with
   author Grant Deker and the correct `datePublished`, `<!-- include:navbar.html -->`,
   `<main id="main">` containing `<article class="article">` (a `.lead` opening paragraph,
   then **`<h2>` section headings** — never `<h3>` directly under `<h1>` — ending with a
   practical section answering what a buyer or admin should verify, plus the author footer),
   the topic-relevant "Book an assessment" CTA `<section>` inside `<main>`, and
   `<!-- include:footer.html -->`. Source links go inline in the article text as
   `<a href="..." rel="noopener noreferrer" target="_blank">` — every fact must trace to a
   linked source.
2. **Add an article entry to `src/pages/blog.html`**, copying an existing `<article class="row-card ...">`
   block exactly (single descriptive link using `.row-card-link`, no duplicate "Read →" link,
   pointing at `/blogpostN`). The page has two lists:
   - **News posts** (category `Industry news`) go at the TOP of `<div id="news-list">` (compact date + linked title + one-sentence summary).
   - **Original articles** (category `Technical` or `Consulting`) go at the TOP of
     `<div id="insights-list">`. The automated news publisher never writes here.
3. **Prepend an entry to `blog-posts.json`** (title, date, page, category, summary, topics,
   sources). Validate: `node -e "JSON.parse(require('fs').readFileSync('blog-posts.json','utf8'))"`.
4. **Add the post to `public/sitemap.xml`**: insert a `<url>` entry for
   `https://www.fullclearsolutions.com/blogpostN` above the previous newest post, with
   `<lastmod>` set to the post date (`YYYY-MM-DDT00:00:00+00:00`) and `<priority>0.64</priority>`.
   The sitemap is hand-maintained in `public/` (the build does not touch it), so a skipped
   entry means Google finds the post late.
5. **Build**: `npm install` (first time in a fresh environment) then `npm run build`. This
   regenerates `public/` from `src/`. Confirm `public/blogpostN.html` and `public/blog.html`
   were produced and contain the new content.
6. **Commit both `src/` and `public/` changes** and push to `master` (the deployed branch).

## Editorial rules for the automated publisher

- Only publish about **genuinely new OneStream news** (roughly the last 1–2 days): product
  releases, company announcements, acquisitions, major customer/government contract news,
  Splash and other events, analyst recognition (e.g. Gartner), significant partner news.
  "OneStream" means the CPM/EPM software company — ignore unrelated uses of the word.
- **Maximum 2 posts per run/day.** One strong post beats two thin ones. If there is no real
  news, publish nothing — do not pad, and do not write generic evergreen content.
- **De-duplicate first**: check every candidate story against the titles, topics, and source
  URLs already in `blog-posts.json`. A story already covered (even under a different
  headline) must be skipped.
- **Never fabricate.** Every fact must come from a real source found via web search and be
  linked inline in the article. If details can't be verified, leave them out. Never include
  invented case studies or unattributed vendor benchmarks.
- **SEO lengths, sentence case & titles**: use **sentence case** for headlines, H1s, and `blog.html` / `blog-posts.json` titles (per BRAND.md §7). Keep every `<title>` at 60 characters or fewer AND always end with ` | Full Clear` (shorten the headline portion before ` | Full Clear` rather than dropping the brand suffix). Keep meta/og/twitter descriptions at 160 characters or fewer.
- **Author bio**: include `<!-- include:author-bio.html -->` in the article footer instead of duplicating bio copy.
- **No em dashes**: never write `—`, `&mdash;`, or ` -- ` in a post, its title, meta
  descriptions, or `blog-posts.json`. Use a comma, colon, parentheses, or a period. En dashes
  (`&ndash;` / `–`) are for numeric/date ranges only.
- **Tone & closing**: direct, candid, practical — written for enterprise finance and EPM
  leaders, 250–500 words. End with a specific `<h2>` heading describing what a buyer or
  OneStream administrator should check or verify (avoid repeating a generic "Our Take"
  heading or "No commitment required" CTA). No prices, promises, or invented claims about
  Full Clear beyond what the site itself says.
