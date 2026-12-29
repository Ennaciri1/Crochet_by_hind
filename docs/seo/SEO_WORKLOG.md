# SEO worklog

Checkpoint for the next session. Read this first; it says what is done, what is waiting and why, so the audit does
not need repeating.

**Branch:** `seo/organic-growth-dec-2026` (local only, not pushed). **Last update:** 2026-12-12.

## Status at the end of 2026-12-12 (read this first)

Done and live, with the owner's approval:

| What | Result |
| --- | --- |
| PR #7 merged and deployed | Retired-post redirects live: the gnome post and five others 308 instead of 404 |
| Duplicate sunflower post | "Rust & Sage" set to draft; its address now 308s to the main sunflower post |
| 5 new articles | Imported and published; indexing requested for small-crochet-gifts and granny-square-cardigan-layout |
| Layout article | The sunflower "panels" photo was removed: the image shows a different square count (3×5 back) than the pattern (5×4) |
| Metadata | The 4 changes in metadata-updates.json applied |
| Internal links | 8 links from 6 older posts to the new articles (docs/seo/internal-links.json, scripts/add-internal-links.mjs) |
| Author bio | "tested, photographed step by step" replaced by "with stitch counts for every round" (the teddy bear PDF is labelled an untested prototype) |
| Follow-up PR | Home FAQ and every PDF preview link to the new articles |
| Check | `npm run seo:check` on production: 42 pages, 0 errors |

Still open (owner):

1. ~~Brand name~~ **Done 2026-12-12: "Crochet by Henouda"** — site name, SEO titles, post and page text (`scripts/rename-brand.mjs`), shop page and fallbacks. Real account names were kept: the Etsy shop URL `CrochetByHind` and the contact email. Renaming the Etsy shop itself is an Etsy setting the owner can change.
2. **Real photos** instead of generated illustrations, first on the sunflower cardigan step 7 image (it contradicts the written layout) and the most-visited previews.
3. **Republish the Scandinavian gnome crochet post** once its images are settled (its redirect switches off by itself).
4. Calendar items 6 onward (SEO_CONTENT_CALENDAR.md); "Needs owner" items need her patterns or photos.
5. Re-measure against SEO_BASELINE.md on 2027-01-12.

## Session 2026-12-12 (history)

### Done

| Area | What | Where |
| --- | --- | --- |
| Baseline | Search Console: 7/28/90-day totals, US, devices, countries, pages, queries, indexing, sitemap, CWV, homepage inspection | SEO_BASELINE.md |
| Audit | 18 findings ranked Critical → Low, with evidence and status | SEO_AUDIT.md |
| Fix (critical) | Retired posts 308 to their closest live page instead of 404; dormant while the post is published | lib/redirects.ts, lib/retired-posts.json, app/(site)/blog/[slug]/page.tsx |
| Home page | "Printable PDF crochet patterns" section; about block; five-question FAQ; clearer section headings | app/(site)/page.tsx, components/HomeAboutAndFaq.tsx, lib/posts.ts, app/globals.css |
| Product pages | Preview posts say plainly the PDF is a download, not a finished item | app/(site)/blog/[slug]/page.tsx |
| Shop / about | Descriptive titles, descriptions, H1 and alt text; /shop in the sitemap | app/(site)/shop, components/FourthwallProducts.tsx, app/sitemap.ts, app/(site)/about |
| SEO system | `npm run seo:check` crawler; draft builder with validation; metadata applier with drift protection; `--file` for the importer | scripts/seo-check.mjs, build-seo-drafts.mjs, apply-seo-metadata.mjs, import-to-supabase.mjs |
| Keywords | 74-row keyword map, one target page per keyword | SEO_KEYWORD_MAP.csv |
| Content | 5 articles written as drafts; 32-item 90-day calendar | content/seo-drafts/, SEO_CONTENT_CALENDAR.md |
| Metadata | 4 evidence-based title/description/tag changes for live posts | docs/seo/metadata-updates.json |
| Checks | `npm run lint` clean · `npm test` 10/10 · `npm run build` OK, home still static · `seo:check` on the local build: 0 errors | — |

### Waiting for the owner at the time of the first commit (items 1–4 and 6 since done, see status above)

1. **Review and merge the branch.** It has to be pushed and opened as a pull request; Vercel deploys from `main`.
2. **After deploy:** set `sunflower-granny-square-cardigan-free-pattern-rust-sage` to draft in /admin. Its redirect
   to the main sunflower post then switches on. Move its rust & sage colorway photos into the main post first if
   wanted. (PR #2 does the same with a config redirect and adds Instagram; it merges cleanly with this branch.)
3. **Approve the 5 drafts**, then: `node scripts/build-seo-drafts.mjs` →
   `npm run import:posts -- --file import/seo-drafts.json --apply` (creates drafts only) → review in /admin →
   publish. Swap the reused cover photos for real ones where possible. `small-crochet-gifts` is seasonal: publish
   it first.
4. **Approve the metadata changes**, then `node --env-file=.env.local scripts/apply-seo-metadata.mjs --apply`, or
   type them into /admin → Posts → SEO.
5. **Brand name decision:** "Crochet Henouda", "Crochet by Hind" or "Crochet by Henouda". Then align the site name
   (/admin → Settings), the three SEO titles ending "| Crochet by Hind", and the shop page text.
6. **Author bio** (/admin → Settings) says patterns are "tested, photographed step by step"; several posts use
   generated illustrations. Replace images with real photos or reword the bio.
7. **Republish the Scandinavian gnome crochet post** when its images are settled: it was the second page by clicks.

### After the owner's go-ahead (for the next session)

- Push the branch, open the PR, give the owner the link.
- After the deploy: `npm run seo:check` on production (expect 0 errors), then in Search Console request indexing
  for the home page and each new article, and check the sitemap read date.
- Add the internal links back to the new articles from older posts (listed per brief in the calendar). These are
  database edits, so they also wait for approval.
- Re-measure the baseline on 2027-01-12 and 2027-02-12 with the same filters.

### Decisions

- No Product schema on preview posts (no price on the page, no reviews); no FAQPage on the home page.
- Retired-post redirects live in a JSON map checked after "not found", not in `next.config.ts`.
- Home page FAQ copy is in code, like the existing hero text: it describes site policy (free vs PDF, US terms),
  not posts. The `pages` table only holds the four legal/about pages.
- Drafts live as Markdown in the repo, so they can be reviewed before touching the database.
- Nothing was written to the database or published in this session.

### Blockers and limits met

- Search Console: only the URL-prefix property `https://www.crochethenouda.com/` is accessible; `sc-domain:` is not.
- Core Web Vitals: no field data yet. The PageSpeed Insights API was over its shared daily quota; a desktop lab
  reading in Chrome is recorded in the audit instead.
- The service-role key was not used by Claude; scripts that write to the database are run by the owner.
- Keyword volumes are the Ahrefs free-tool bands from 2026-11-05 (Keyword Planner is unavailable while the Google
  Ads account is in setup). Autocomplete checks are from 2026-12-12.

## 2026-12-14 — Home page keywords from Search Console

Search Console, 90 days to 2026-12-14 (URL-prefix property): 37 clicks, 966 impressions, average position 15.7,
106 queries. The home page had 43 impressions (position 6.1) and almost all of its queries were hidden as rare; it
does not rank yet for "free easy crochet patterns". The impressions sit on posts, mostly on page 2–3:

| Page | Impressions | Position | Main queries |
| --- | --- | --- | --- |
| sunflower-granny-square-crochet-cardigan | 154 | 11.3 | sunflower cardigan crochet, sunflower granny square cardigan |
| crochet-strawberry-plush-pattern | 145 | 12.8 | crochet strawberry plush, strawberry plush crochet pattern |
| hooded-duster-cardigan-crochet-pattern | 93 | 17.8 | hooded duster cardigan |
| crochet-hexagon-cardigan-ideas-for-fall | 83 | 19.1 | hexagon granny square cardigan |
| free-crochet-christmas-tree-ornament-pattern | 46 | 4.0 | christmas tree ornament crochet pattern (free) |
| crochet-game-controller-pattern | 40 | 7.7 | crochet gaming controller, crochet controller |
| crochet-hook-sizes-chart | 35 | 36.1 | american crochet needle sizes |
| crochet-gingerbread-man-amigurumi | 33 | 19.5 | crochet gingerbread man |

Changes (branch `seo/home-popular-patterns`):

- `components/PopularPatterns.tsx`: a "Popular crochet patterns" row of links under the category tiles, each labelled
  with the searched words. Five of the nine pages had no link from the home page.
- Hero text, PDF section and home FAQ no longer say PDFs are sold only on Etsy; they name the pattern shop.
- Home meta description (settings, applied live with `scripts/update-home-description.mjs`) names the sunflower
  granny square cardigan and Christmas tree ornaments.
- `seo:check` on the local build: 0 errors, 0 warnings.

Re-check the list against Search Console → Pages in February.

### Same day: indexing report and two on-page fixes

Search Console → Pages (last update 2026-12-11): 39 indexed, 19 not indexed.

- *Crawled, currently not indexed* (13): the 8 posts published on 2026-12-12 (crawled that day, before most of them
  were improved on 12-13 and 12-14), plus fonts, the feed and the share image, which never need indexing.
- *Not found* (2) and *noindex* (1): the old drafts now redirected by lib/retired-posts.json, and
  /category/home-decor from when it was empty (indexable now). *Blocked by robots.txt* (2): /search, on purpose.

Applied live with `scripts/seo-gnome-and-hook-chart.mjs`:

- Gnome door hanger: the retired Scandinavian gnome page (7 clicks, the most of any page) redirects here, so the
  post now says it is a Scandinavian-style gnome (intro sentence, SEO title "Christmas Gnome Crochet Pattern:
  Scandinavian Door Hanger", description).
- Hook sizes chart: FAQ answers for "F hook in mm" and "American crochet hook sizes", queries it showed for.

Titles changed on 12-12 and 12-13 were left alone so Google can measure them first.
Next: request indexing (URL Inspection) for the 8 posts above, now that they are improved.

## 2026-12-23 — AdSense "Low value content" again: fresh audit, four free tutorials scheduled

The owner pasted the same AdSense verdict (authentic value, ongoing curation, genuine user interest) and asked for
the site to be upgraded further.

Measured today:

- Production crawl (`seo:check` on the live sitemap): 49 pages, 0 errors, 0 warnings. Nothing technical is wrong.
- Search Console, 28 days: 55 clicks, 1.42K impressions, average position 14.6 (it was 29 clicks on 2026-12-13).
  Top pages: game controller (19 clicks), the retired Scandinavian gnome URL (7, redirects to the door hanger), spiral
  tree ornament (7), cardigan layout (4), home (4).
- 36 published posts: about 17 are previews that sell a PDF, 8 are full free patterns, the rest tutorials and
  round-ups. 28 of 36 link to Etsy or Fourthwall. The next scheduled posts were all PDF previews (headband 29/12,
  Mochi bunny 5/1, String of Hearts 12/1), which would have pushed the mix further toward sales pages.

Done (all scheduled in the database, nothing to merge for them to appear):

| Date (13:00 UTC) | Post | Pictures |
| --- | --- | --- |
| Fri 26 Dec | /blog/yarn-weight-chart | weight chart (cover), how to read a yarn label |
| Fri 2 Jan | /blog/how-to-block-granny-squares | pin order on a grid (cover), wet / spray / steam |
| Fri 9 Jan | /blog/common-crochet-mistakes | 8 mistakes (cover), where the first and last stitch go |
| Fri 16 Jan | /blog/amigurumi-for-beginners | ball shaping in 11 rounds (cover), spiral rounds and right side |

- Texts: `content/seo-drafts/<slug>.md`. Pictures: `scripts/visual-guides/make-free-tutorials.mjs` →
  `content/visual-guides/*.png`. Scheduling: `scripts/schedule-free-tutorials.mjs` (dry run by default; it refuses
  a link to a post that will not be public yet by that date).
- Each post links only to posts that are already live or go live earlier. With the Tuesday previews this gives
  two posts a week through 16 January, four free and three paid.

Still to do:

- After each Friday post is live, link to it from older posts (yarn chart from the hook chart and the beginner
  projects post; blocking from the join and layout guides; mistakes and amigurumi from the beginner and bunny posts).
- Owner: do not request an AdSense review before about 1 February 2027. The two tests that only time moves
  ("consistent presence", "user interest") need the January posts indexed and clicks still rising.
- Owner: real photos of her own crocheted pieces are still the biggest missing piece; most post images are AI.

## 2026-12-23 (later) — On-page pass from Search Console, internal links, author byline

Search Console, 90 days: 70 clicks, 1.75K impressions, average position 14.2; 51 pages indexed, 14 not;
Product snippets and Merchant listings 1 valid, 0 invalid; Core Web Vitals "not enough data". Desktop reading of
the sunflower post in Chrome: LCP 2.1 s (the cover image), CLS 0.

Applied live with `scripts/seo-pass-2026-12-23.mjs` (safe to run twice; skips text edited in /admin):

| Post | Change | Search Console reason |
| --- | --- | --- |
| granny-square-cardigan-layout | Width chart for child 2–10 and women XS–1X (Craft Yarn Council chest sizes, 4/5/6-in squares), worked kids' size 8 example (50 squares), FAQ "size 8" | "how many granny squares for a size 8 kids cardigan" at position 5; "how many granny squares for a cardigan" 10–11 |
| floppy-ear-bunny-crochet-pattern | SEO title/description say "free" and "PDF"; FAQ "really free?" | "free floppy bunny crochet pattern pdf" at position 8, 15 impressions |
| how-to-join-granny-squares | Description and intro say "crochet squares" | "how to join crochet squares" at position 8, 0 clicks |
| crochet-game-controller-pattern | FAQ: no free version, points to the free bunny | top query "crochet game controller pattern free" |
| three-flat-cat-bookmarks-crochet-pattern | SEO title "Crochet by Hind" → "Crochet by Henouda" | brand rule |

Internal links added (sentence + link): gingerbread → floppy bunny; motorcycle keychain → game controller and heart
keychains; jack-o'-lantern top → bucket hat; mosaic stocking → gnome door hanger; bookmark bundle → cat bookmarks;
Valentine bear → heart keychains; mesh hat ↔ bucket hat; strawberry plush → floppy bunny. Before this, seven posts had
no link from any other post (gnome door hanger, mesh hat, pocket dragon, cat bookmarks, baby booties, jack-o'-lantern
top, heart keychains); pocket dragon and baby booties still have none.

Code (branch `seo/tutorials-and-onpage-dec-2026`): the post byline links to /about with `rel="author"`, matching the
Person `author` in the JSON-LD.

Not changed on purpose: titles rewritten on 12-12 / 12-13 (strawberry, hexagon, sunflower, book sleeve) — about ten
days of data is too little to judge them. Re-check in mid-January with the same 90-day filters.

## 2026-12-29 — New 7-phase brief, Phase 1 (technical) done locally

Full French report: [AUDIT_2026-12-29_PHASE1.md](AUDIT_2026-12-29_PHASE1.md). Branch `seo/technical-audit-dec-2026`
(on top of the Phase 2 branch, which sits on PR #19), not pushed.

- Live `seo:check`: 2 errors, dateModified before datePublished on /blog and /blog/yarn-weight-chart (PR #19 fixes;
  every scheduled post hits it until then). Local build: 0 errors.
- Home page CLS 0.6–0.7 whenever the stylesheet loads slowly: AdSense ran on the unstyled page. Fixed with
  `experimental.inlineCss`. Lab method and numbers in the report; `scripts/lab-vitals.mjs` reproduces them.
- Post pages preloaded two related-post cards: now only the cover, with fetchPriority high.
- Sideways scroll at 360 px on the cardigan layout and US/UK terms posts (wide tables): fixed in CSS.
- About page: ProfilePage + Person JSON-LD, same `@id` as the post author.
- Not done on purpose: size hints for 19 body photos in 3 posts (the DB trigger would bump "Updated").
- Search Console not read (three Chrome browsers connected); PageSpeed API over quota again.
