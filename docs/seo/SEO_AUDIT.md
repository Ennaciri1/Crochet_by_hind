# SEO audit — crochethenouda.com

Audit date: 2026-12-12. Sources: Search Console (see [SEO_BASELINE.md](SEO_BASELINE.md)), a crawl of every sitemap
URL with `npm run seo:check`, the published posts read through the public Supabase API, the code in this
repository, and Google results for five target queries. Status: **Fixed** = done in branch
`seo/organic-growth-dec-2026` (not deployed yet); **Prepared** = ready, waiting for the owner; **Open** = not done.

## Summary

The technical foundation is already sound: static (ISR) pages, self-referencing canonicals on `www`, a dynamic
sitemap with images, BlogPosting / HowTo / FAQPage / BreadcrumbList / Organization / WebSite structured data,
Open Graph and X cards on every page, optimized responsive images, self-hosted fonts and no blocking JavaScript.
The crawl found no broken internal link, duplicate title, orphan page or canonical mistake.

The losses are elsewhere: posts that earned Google traffic were set to draft and now answer 404, two posts compete
for the same sunflower cardigan searches, paid patterns were hard to find from the home page, and the brand appears
under three names.

## Critical

| # | Problem | Evidence | Status |
| --- | --- | --- | --- |
| C1 | Six indexed post addresses answer 404 since their posts were set to draft, including the second page by clicks | `/blog/scandinavian-christmas-gnome-crochet-pattern`: 6 clicks, 74 impressions, pos. 9.8 (90 days), now 404. Also the knitting gnome, the Christmas bundle, the older Christmas roundup, `crochet-for-absolute-beginners`, `crochet-abbreviations-us-uk` | **Fixed.** `lib/redirects.ts` + `lib/retired-posts.json`: a 308 to the closest live page, used only while the slug has no published post. Republishing a post brings it back with no code change. Verified locally: 308 for retired slugs, 200 for live posts, 404 for unknown slugs |

## High

| # | Problem | Evidence | Status |
| --- | --- | --- | --- |
| H1 | Two posts compete for "sunflower cardigan" searches | Main post: 149 impr., pos. 11.3. `…-free-pattern-rust-sage`: 29 impr., pos. 8.5. Same pattern, 54 squares, same layout. PR #2 (open since 2026-11-12) also redirects it | **Prepared.** The rust & sage address is in the retired list; the redirect switches on as soon as that post is set to draft in /admin, after this branch is deployed |
| H2 | The home page linked only free patterns and tutorials; paid PDF previews (amigurumi, decor, wearables) had no path from it | Home page h2s before: free patterns, tutorials, shop. The game controller (12.8% CTR) and strawberry plush (140 impr.) were reachable only through category tiles | **Fixed.** New "Printable PDF crochet patterns" section, labelled as paid digital downloads, plus an about block and a five-question FAQ linking to the beginner guides |
| H3 | The brand appears under three names | Site and Organization schema: "Crochet Henouda". Etsy, Fourthwall and 3 SEO titles: "Crochet by Hind". Pinterest handle and the brief: "Crochet by Henouda" | **Open — owner decision.** Pick one public name. Until then nothing was renamed |
| H4 | Paid previews did not say clearly that the buyer receives a file | Preview text read "the complete stitch instructions are in the PDF listing" | **Fixed.** Preview posts now say "a paid digital PDF pattern on Etsy … you download the written pattern, not a finished crochet item" |
| H5 | High-impression pages with very low CTR | Strawberry plush 1.4% (pos. 3.3 for "crochet strawberry plush", 0 clicks), hooded duster 1.2%, hexagon cardigan 1.3% | **Prepared.** `docs/seo/metadata-updates.json` + `scripts/apply-seo-metadata.mjs` (dry run by default). Not applied: it changes live content |
| H6 | Trust signal conflicts with the content | The author bio says patterns are "tested, photographed step by step"; several posts use generated design illustrations, and one draft PDF is labelled untested | **Open — owner decision.** Either replace generated images with real photos (Instagram @crochet_henouda) or soften the bio in /admin → Settings |

## Medium

| # | Problem | Evidence | Status |
| --- | --- | --- | --- |
| M1 | Reference tutorials rank on page 4 | Hook sizes chart pos. 36.1 (35 impr.), US vs UK terms pos. 38.5 (22 impr.). Competing pages offer chart images, cheat sheets and video | **Open.** Add an original chart image to each, and link both from the new beginner article |
| M2 | Pattern-name searches are dominated by marketplaces | "crochet strawberry plush pattern" and "free crochet christmas tree ornament pattern": almost every result is Ravelry or Ribblr | **Open, off-site.** List the PDFs on Ravelry/Ribblr with a link back to the preview post |
| M3 | Shop page had a generic title, description and empty image alt text | Title "Shop | Crochet Henouda", description 59 characters, 11 product images with `alt=""` | **Fixed.** Descriptive title, H1, intro stating products are PDF downloads, product names as alt text, `/shop` added to the sitemap |
| M4 | About page metadata too thin for brand searches | Title "About" (23 characters), description 58 characters | **Fixed.** "About Henouda, Crochet Designer" + a 148-character description |
| M5 | Fir Tree Garland description truncated | 172 characters | **Prepared** (metadata-updates.json) |
| M6 | No topic hubs for the two clusters with impressions (cardigans, beginners) | Cardigan pages total 360+ impressions; no article answers "how many squares" or "how to join" | **Prepared.** Two of the five new drafts are these hubs |

## Low

| # | Problem | Status |
| --- | --- | --- |
| L1 | Pumpkin coaster's only tag is the typo "begginer" | **Prepared** (metadata-updates.json) |
| L2 | Contact, terms and disclaimer titles/descriptions are short | Open, low value: legal pages are not search landing pages |
| L3 | `WebSite` → `SearchAction` markup | Kept. Google retired the sitelinks search box in 2024; the markup is harmless |
| L4 | `/category/home-decor` reported "Excluded by noindex" | No action: from before the category had posts; it is indexable now and Google will recrawl it |
| L5 | No Core Web Vitals field data | Not enough traffic yet. Desktop lab check of the live home page in Chrome: LCP 0.78 s (an image), CLS 0, TTFB 284 ms, 47 requests, 144 KB transferred |

## Decided against

- **Product structured data on preview posts.** Google's product snippets need an offer (price), a review or a
  rating. The price lives on Etsy and is not shown on the preview, and there are no on-site reviews. Adding a price
  that the page does not show, or inventing ratings, would be misleading markup. BlogPosting stays.
- **FAQPage markup on the home page.** Google shows FAQ results only for authoritative government and health sites
  since 2023. The questions are visible for readers instead.
- **Redirects in `next.config.ts`.** They would override a post that is published again. The retired-post map is
  checked only after a post is not found.
- **Rewriting post bodies in the database.** Content changes reach the live site immediately; they wait for the
  owner's approval (see SEO_WORKLOG.md).

## Verified as working

robots.txt (allows all, blocks `/admin` and `/search`, lists the sitemap) · bare domain 308 → www, `/ads.txt`
served on both · canonical on every sitemap page equals its own URL · page 2+ of listings `noindex, follow` · one H1
per page · JSON-LD parses on every page · BreadcrumbList on posts, categories and the blog · cover images in the
sitemap · `max-image-preview:large` · Open Graph + `summary_large_image` everywhere · `next/image` AVIF/WebP with
correct `sizes` · fonts via `next/font` · home page and posts prerendered (static / ISR).
