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
