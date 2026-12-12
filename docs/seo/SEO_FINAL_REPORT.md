# SEO final report — 12 December 2026

**Result:** the critical leak is fixed in code (six indexed post addresses that answered 404 now redirect), the home
page now leads to the six newest paid PDF patterns with a plain "digital download" label, five articles are written as drafts
for the two clusters where Search Console shows demand, and a crawler checks the whole site in one command.
**Update, end of 12 Dec:** all of this went live the same day with the owner's approval (see Deployment status).

Supporting documents: [baseline](SEO_BASELINE.md) · [audit](SEO_AUDIT.md) · [keyword map](SEO_KEYWORD_MAP.csv) ·
[content calendar](SEO_CONTENT_CALENDAR.md) · [worklog](SEO_WORKLOG.md).

## Starting point (Search Console, measured)

| Period | Clicks | Impressions | CTR | Position |
| --- | --- | --- | --- | --- |
| 28 days | 29 | 716 | 4.1% | 16.6 |
| 3 months (data from 29 Oct) | 36 | 896 | 4.0% | 16.0 |
| 3 months, US only | 8 | 254 | 3.1% | 14.2 |

39 pages indexed, sitemap read successfully on 12 Dec, homepage canonical accepted by Google, no Core Web Vitals
field data yet. The site is about seven weeks into Google's index, so these are small numbers; the trends below
matter more than any single figure.

## Problems discovered

- **Critical:** six indexed post addresses answer 404 after their posts were set to draft, including the
  Scandinavian gnome post, which had the second-most clicks on the site.
- **High:** two sunflower cardigan posts compete for the same searches; paid PDF previews had no path from the home
  page; the brand appears under three names; previews did not say clearly that a purchase is a file; three
  high-impression pages have a CTR near 1%; the author bio claims step-by-step photos while several posts use
  generated illustrations.
- **Medium/low:** tutorials rank on page 4; pattern-name searches go to Ravelry and Ribblr; thin shop and about
  metadata; a truncated description; a misspelled tag.

The technical base needed little: canonicals, sitemap, robots, structured data, Open Graph, image optimization and
static rendering were already correct, and the crawl found no broken link, duplicate title or orphan page.

## Problems fixed (in the branch)

| Fix | Effect |
| --- | --- |
| Retired-post redirects (`lib/retired-posts.json`) | 6 addresses go from 404 to a 308 to the closest live page; the sunflower duplicate is pre-wired |
| Home page PDF section, about block, FAQ | The six newest paid previews are one click from the home page, clearly labelled; beginners get four guided links |
| Preview wording on paid posts | "A paid digital PDF pattern on Etsy … not a finished crochet item" |
| Shop page | Search-friendly title, H1 and intro; product names as image alt text; listed in the sitemap |
| About page | Title and description that answer brand searches |

## Pages optimized

Home, every paid preview post (shared template), shop, about. Metadata proposals for four live posts (strawberry
plush, hexagon cardigan, fir tree garland, pumpkin coaster) are ready in `metadata-updates.json`, not applied.

## Blog articles

- **Improved:** the preview template behind all nine paid-pattern posts. Body text of existing posts was not
  rewritten: those are live database edits awaiting approval.
- **New (drafts, ready to review):**

| Draft | Primary keyword | Words | Evidence |
| --- | --- | --- | --- |
| small-crochet-gifts | small crochet gifts | 636 + FAQ | Ahrefs >100, KD easy; seasonal now |
| how-to-join-granny-squares | how to join granny squares | 1,025 + FAQ | Autocomplete; cardigan cluster has 360+ impressions |
| granny-square-cardigan-layout | granny square cardigan layout | 902 + FAQ | Ahrefs >100, KD easy; autocomplete "how many granny squares for a cardigan" |
| easy-crochet-projects-for-beginners | easy crochet projects for beginners | 705 + FAQ | Ahrefs >1,000; beginner peak Dec–Feb |
| how-crochet-pdf-patterns-work | crochet pdf patterns | 731 + FAQ | Autocomplete; answers the buyer's main question |

Every fact about a pattern comes from its published post; no instructions for paid patterns; no invented testing,
sizes or times.

## Keywords targeted

74 keywords mapped to one page each (SEO_KEYWORD_MAP.csv). Volumes are Ahrefs bands measured on 5 Nov; positions and
impressions are Search Console; autocomplete was checked on 12 Dec. Intent, priority and commercial relevance are
estimates and labelled as such by their column.

## Technical improvements and validation

| Check | Result |
| --- | --- |
| `npm run lint` (typecheck) | Pass |
| `npm test` | 10 / 10 pass |
| `npm run build` | Pass; home page still static (ISR) |
| `npm run seo:check` on production, before | 6 errors (the 404s), 8 warnings |
| `npm run seo:check` on the local build, after | 0 errors, 5 warnings (legal-page lengths, one description awaiting approval) |
| Redirect behavior, local | Retired slug 308 · live post 200 · unknown slug 404 |
| Draft validation | 5 drafts, all titles ≤ 60 and descriptions 120–160 characters, every internal link resolves |
| Visual check | Home page PDF and FAQ sections checked in Chrome on the local build |

## Performance

| Measure | Before (live, desktop Chrome, 12 Dec) | After |
| --- | --- | --- |
| LCP | 0.78 s (cover image) | Not measured on production yet |
| CLS | 0 | 0 on the local build |
| Home page HTML | 124 KB | 160 KB (six more cards) |

No field data exists yet, and the PageSpeed Insights API was over quota during this session.

## Competitive picture (Google results, 12 Dec)

- Pattern-name searches ("crochet strawberry plush pattern", "free crochet christmas tree ornament pattern") are
  dominated by **Ravelry** and **Ribblr** listings.
- How-to searches go to established blogs with photos, video and cheat sheets: **Marching North, B.hooked,
  Repeat Crafter Me, Yarnspirations, Gathered, Make & Do Crew, Marly Bird, The Crochet Crowd, Sarah Maker,
  Moogly, AllFreeCrochet**.
- **Gap:** for granny square cardigans, results are mostly individual patterns; few pages explain how to work out
  the square count for your own size. The layout draft targets that gap, using the site's own 54-square example.

## Remaining opportunities

1. Merge and deploy; then draft the duplicate sunflower post.
2. Publish the five drafts and add links to them from older posts.
3. Apply the four metadata changes.
4. Settle the brand name and the author bio wording.
5. Replace generated images with real photos, starting with the most-visited posts.
6. Add original chart images to the hook sizes and US/UK terms tutorials.
7. List PDF patterns on Ravelry and Ribblr with a link back to each preview post.

## Deployment status

Deployed on 2026-12-12 after the owner's approval: PR #7 merged, production `seo:check` 0 errors on 42 pages. The
five articles, the four metadata changes, eight internal links and the author bio correction are live; the duplicate
sunflower post is a draft that redirects. Indexing was requested for the gifts and layout articles. See
SEO_WORKLOG.md for what is still open.

## Next 30, 60 and 90 days

- **By 12 January:** merge and deploy; request indexing for the home page and new articles; publish the five drafts
  (gifts first); apply metadata; republish the gnome post; publish calendar items 6–11 (beginner season). Re-measure.
- **By 12 February:** Valentine's content (items 12–15) before the peak; amigurumi for beginners; Easter roundup by
  early February; chart images on the two reference tutorials; Ravelry/Ribblr listings.
- **By 12 March:** bags, keychains, bouquets and Mother's Day items; refresh the bucket hat post for spring; compare
  clicks, CTR and position against SEO_BASELINE.md, and drop or merge any article with no impressions after six
  weeks.
