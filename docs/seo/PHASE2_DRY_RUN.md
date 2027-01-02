# Phase 2 — search intent: dry runs (2026-12-27)

Branch `feat/phase2-search-intent-dec-2026`, built on `fix/phase1-bugs-dec-2026` (PR #19). **Nothing in this
file has been written to the database.** Each part says which script applies it, after approval.

No paid pattern is made free: the only instructions added anywhere are the bunny's, which the free PDF already
gives away.

---

## a. Floppy Ear Bunny: complete the free pattern on the page

**Finding.** The free PDF (`/downloads/floppy-ear-bunny-crochet-pattern.pdf`, 5 pages, live and downloadable)
contains everything the page was missing:

- page 3: Dress, rows 1–9 with counts and turning notes;
- page 4: Little bows (make 2), Back ties (make 4) and a 7-step assembly.

The page's pattern card stopped after the ears. It then said "Get the complete crochet pattern on Etsy", but
the link pointed to the Fourthwall Babydoll Bunny product.

The dress counts add up:

- Row 3: 3 + 8 + 3 sc plus 2 × 5 armhole chains = 24.
- Row 8: 16 × 3 = 48.
- Row 9: 16 × 4 = 64.

**Script:** `node --env-file=.env.local scripts/bunny-complete-pattern.mjs` (dry run; `--apply` writes, with a
backup in `backups/posts/`).

**What it does:**

- **Removes** the section "Want to Finish Your Crochet Bunny?", its bullet list and the Fourthwall link to
  `babydoll-bunny-in-a-dress-amigurumi-crochet-pattern-pdf`.
- **Adds**, after the ears, the four PDF sections in the PDF's own wording:
  - Dress — pink or sage, make 1 (Ch 25, Rows 1–9, the turning and armhole note)
  - Little bows — pink or sage, make 2
  - Back ties — make 4
  - Put your bunny together (steps 1–7)

  Layout is the only change: one row per line, labelled "Row N:" (the PDF says these are turned rows), the
  count written as "(24 sts)" like the head and body, a capital on a leading word, and a full stop.
- **FAQ:** "Is the complete Floppy Ear Bunny pattern?" becomes "Is the complete Floppy Ear Bunny pattern on this
  page?". Its answer, "All stitch counts and assembly steps are on this page", becomes true with this change.

The full before/after text is what the script prints.

**Also noticed:**

- The PDF cover says "Maker-tested pattern".
- The article says "The maker has crocheted a bunny from these instructions".
- The step photos look like real photos of a finished bunny.

Those claims are yours to confirm (Phase 3). Nothing here repeats them.

### Etsy bunny listing: suggested name

The blog gives the same pattern away, including a free PDF. So the honest reason to buy on Etsy is
convenience or support, not extra content. Suggested title (108 characters; Etsy allows 140):

> Floppy Ear Bunny Crochet Pattern PDF, Also Free on My Blog, Chenille Amigurumi Bunny in a Pink or Sage Dress

First line of the description:

> This is the same Floppy Ear Bunny pattern I share for free on my blog, Crochet by Henouda. Buying this PDF is
> a simple way to keep a copy in your Etsy library and support new free patterns.

Leave out a clickable link to the blog. Etsy limits links to outside sites in listings, so check its current
rules before naming the blog. If the Etsy file has more than the free one, such as extra photos, say what
instead.

---

## b. Reusable free-pattern layout (code, on the branch)

These changes apply to every post that has a `pattern`. Nothing in the database changes.

| Piece | What changed | Where |
| --- | --- | --- |
| Pattern card order | Project photo and title → skill level, time, finished size, yarn, hook, gauge → materials → abbreviations → links to each part → instructions | `components/PatternCard.tsx` |
| Project photo | The cover as a small thumbnail at the head of the card, so the printed card shows what you are making. It replaces the yarn-ball icon. It is not labelled "finished photo": several covers are AI illustrations (Phase 3). | same |
| Parts | Each `### ` heading in the pattern gets an anchor. With 3 or more parts, a row of links appears (Head, Body, Legs…). | `renderPattern()` in `lib/markdown.ts` |
| Rounds and stitch counts | Rounds written as a list ("- **Rnd 1:** …") now look like paragraph rounds: one per row, red label. A trailing count such as `*(36 sts)*` becomes a count badge. Numbered steps (assembly) get number badges. | `lib/markdown.ts`, `app/globals.css` |
| Assembly, step photos, troubleshooting | Written in the pattern text as `### Assembly`, images, `### Troubleshooting`. The card styles them; it never invents them. | — |
| Page order after the card | Ad → FAQ → "Prefer an ad-free printable PDF?" offer → Pinterest. Before: offer → Pinterest → ad → FAQ. Paid previews keep the old order. | `app/(site)/blog/[slug]/page.tsx` |
| Jump to pattern | Already existed (first button under the cover, plus "The free pattern" in the contents). Kept as is; the new part links take over inside the card. | — |
| Print | "Print pattern" still prints the card alone. Both it and Ctrl+P now hide the sign-up box, likes, lightbox and part links. Tinted panels become outlines, a round or photo never splits across two pages, and photos are capped at 11 cm instead of a full sheet. The card ends with the post's own address. | `app/globals.css` |
| Long URLs | A bare URL in an article can now break, instead of widening the page on a phone. The bunny page was 383 px wide on a 375 px screen, live as well, because of the Fourthwall URL in its pattern. | `app/globals.css` |

**Tested on the local production build** (headless Chrome):

- **Bunny** (list rounds, 6 parts) and **jack-o'-lantern top** (paragraph rounds), at 375 px and 1280 px.
- **Print emulation** of the bunny card.
- A real **print-to-PDF** of the bunny page: 10 pages, none of "Jump to pattern", "Join the conversation",
  "Advertisement", "Save to Pinterest" or "Subscribe".
- The bunny test ran on its **current** pattern; the completed one uses the same markup (### parts, list rounds,
  a numbered list). It will be checked again after the database write.

Not changed: the AdSense display ad uses Google's full-width mode on phones (359 px). That is Google's own
behaviour and is the same live; it belongs to Phase 5 (ads and layout shift).

---

## c. Paid previews: titles, H1s and the box at the top

**New box (code):** "PDF pattern at a glance", under the buy buttons. It shows:

- **Price:** the live Fourthwall price, "From $3.00 USD · 2 PDFs" when a post presents two, or "See the price
  on Etsy" (the site cannot read Etsy prices).
- **Pages:** the count the article already states.
- **Skill level, finished size, yarn, hook:** from the post's fields.

A fact that is not known is left out. Component: `components/PdfAtAGlance.tsx`.

**Script:** `node --env-file=.env.local scripts/phase2-paid-previews.mjs` (dry run). Apply with
`--apply --skip <slugs>`. It writes `title` (the H1), `seo_title` (the Google title), and empty
size/yarn/hook fields, each copied from that post's own text.

| Post | H1 now → proposed | Google title now → proposed | Box fills (from the article) | Note |
| --- | --- | --- | --- | --- |
| matching-heart-keychains | Matching Heart Keychains Crochet Pattern: Two Styles for a Pair → **Matching Heart Keychains Crochet PDF Pattern: Two Styles** | …Crochet Pattern PDF \| Crochet by Henouda → **…Crochet PDF Pattern \| Crochet by Henouda** | — | |
| three-flat-cat-bookmarks | Three Flat Cat Bookmarks Crochet Pattern: Tuxedo, Tabby & Calico → **Flat Cat Bookmarks Crochet PDF Pattern: Tuxedo, Tabby & Calico** | → **Cat Bookmark Crochet PDF Pattern: Tuxedo, Tabby & Calico** | — | |
| daisy-baby-booties | → **Daisy Baby Booties Crochet PDF Pattern With a Fold-Over Cuff** | → **Crochet Baby Booties PDF Pattern: Daisy Booties in 2 Sizes** | two sizes with sole lengths; DK cream and sage; 3.5 mm (US E-4) | box shows "7-page PDF" until you update the post |
| pocket-dragon | → **Pocket Garden Dragon Crochet PDF Pattern: Leaf-Winged Amigurumi** | → **Pocket Dragon Crochet PDF Pattern: Leaf-Wing Amigurumi** | 4½–5 in seated; sport cotton 25/10/5 g; 2.5 mm | |
| crochet-bookmark-patterns | → **7 Crochet Bookmark PDF Patterns: Roses, Hearts, Daisies and a Bow** | → **7 Crochet Bookmark PDF Patterns: Flowers, Hearts and a Bow** | DK / worsted cotton; 2–5.5 mm | |
| crochet-book-sleeve | → **Crochet Book Sleeve PDF Pattern: Envelope Flap or Retro Daisy** | → **Crochet Book Sleeve PDF Pattern with a Daisy Pocket** | book sizes; cotton or acrylic; hooks per design | **wait**: title measured until mid-January |
| christmas-gnome-door-hanger | → **Christmas Gnome Door Hanger Crochet PDF Pattern With a Curly Beard** | → **Christmas Gnome Crochet PDF Pattern: Scandinavian Door Hanger** | worsted, six colors; 4 mm and 3.5 mm | **wait**: SEO title set 12-14 for the gnome redirect |
| valentine-teddy-bear | Valentine Teddy Bear Crochet Pattern (PDF) → **Valentine Teddy Bear Crochet PDF Pattern** | → **Valentine Teddy Bear Crochet PDF Pattern \| Crochet by Henouda** | — (no skill level is stated) | in season now |
| crochet-game-controller | → **Crochet Game Controller PDF Pattern: A Smiling Gamer Plushie** | …Pattern PDF \| … → **…PDF Pattern \| …** | — | **wait**: most-clicked page; suggest the H1 only |
| hooded-duster-cardigan | → **Hooded Duster Cardigan Crochet PDF Pattern with Pockets** | Crochet Hooded Cardigan Pattern: Long Duster with Pockets → **Hooded Duster Cardigan Crochet PDF Pattern with Pockets** | sample size Small, no graded chart; 6 mm | its searches are "hooded duster cardigan" |
| mosaic-christmas-stocking | → **Modern Mosaic Crochet Christmas Stocking PDF Pattern** | → **Mosaic Crochet Christmas Stocking PDF Pattern (US Terms)** | 5 mm (US H/8) | |
| motorcycle-keychain | → **Crochet Motorcycle Keychain PDF Pattern: A Mini Bike Gift** | → **Crochet Motorcycle Keychain PDF Pattern (Mini Bike Gift)** | — | |
| gingerbread-man | → **Crochet Gingerbread Man PDF Pattern: Easy Christmas Amigurumi** | → **Crochet Gingerbread Man PDF Pattern (Easy Amigurumi)** | — | |
| strawberry-plush | My Sweet Strawberry: Giant Crochet Strawberry Plush → **Giant Crochet Strawberry Plush PDF Pattern** | → **Giant Crochet Strawberry Plush PDF Pattern (Easy Amigurumi)** | — | **wait**: measured until mid-January, 145 impressions |
| chunky-storage-basket | → **Crochet Basket With Handles PDF Pattern: Chunky Storage Basket** | → **Crochet Basket With Handles: Easy Chunky PDF Pattern** | — | |
| candy-cane-curly-wreath | → **Candy Cane Curly Wreath Crochet Ornament PDF Pattern** | → same as the H1 | — (no page count stated) | |
| fir-tree-garland | → **Fir Tree Garland Crochet PDF Pattern: Textured Christmas Trees** | Fir Tree Garland Crochet Project Preview → **Fir Tree Garland Crochet PDF Pattern** | — | **wait**: links only to the Etsy shop home. No buy button and no box until it has a listing link. |

Every proposed Google title is 30–65 characters.

The URLs, the three posts that are not paid (mesh hat, simple granny cardigan, hexagon ideas), and the free
patterns are not touched. Suggested run: everything except the five **wait** rows:

```
--apply --skip crochet-book-sleeve-pattern,christmas-gnome-door-hanger-crochet-pattern,crochet-game-controller-pattern,crochet-strawberry-plush-pattern,fir-tree-garland-crochet-pattern
```

---

## d. The four granny / hexagon cardigan posts: proposal (no change made)

Positions below are from Search Console (docs/seo/SEO_KEYWORD_MAP.csv, SEO_WORKLOG.md). Search volumes are
treated as unknown.

| Post | What it is today | Search Console | Proposed job (one intent each) |
| --- | --- | --- | --- |
| sunflower-granny-square-crochet-cardigan | Free pattern + PDF, 54 squares, 11 photos | sunflower cardigan crochet 8.6; sunflower granny square cardigan 24; 154 impressions | **The pattern**: "granny square cardigan pattern (free)". Keep as is. |
| granny-square-cardigan-layout | How-to: five panels, squares per size, kids' size chart | "how many granny squares for a size 8 kids cardigan" 5; "…for a cardigan" 10–11 | **The maths**: how many squares, layout, size chart, assembly. The hub, linking to the other three. Keep. |
| crochet-granny-square-cardigan | "Simple Granny Square Cardigan: A Cozy Neutral Classic". It repeats how to join, lay out and add ribbing, which the layout post and the joining guide cover better. | "crochet granny square cardigan" 8.0; "granny square cardigan" 14.3 | **The overview** for the broad search "granny square cardigan": styles (classic neutral, sunflower, hexagon), choosing colors and yarn, then where to go next. Replace the joining/layout sections with two-line summaries that link to those guides. Proposed title: "Granny Square Cardigan Ideas: Styles, Colors and Where to Start". |
| crochet-hexagon-cardigan-ideas-for-fall | Hexagon shape + 3 color ideas | hexagon granny square cardigan 23.6; 83 impressions | **The hexagon shape**: how two hexagons make a cardigan, plus colors. It links to none of the other three; add links both ways. Title untouched until mid-January (it was rewritten 12-12/13). |

**Why not merge:** the four already answer different searches, and the two with traction (sunflower, layout)
rank for different words. The real overlap is the simple cardigan repeating the layout post. Narrowing it to
the overview fixes that without losing the position it holds for "crochet granny square cardigan".

**The merge alternative** (if you prefer fewer pages): simple cardigan → 301 to the layout post, and its color
section moved into the layout post. It is simpler, but it gives up the one page ranking for the broad term.

Rewriting the simple cardigan post would be new text for your review (a later dry run). It needs no pattern
facts from you.
