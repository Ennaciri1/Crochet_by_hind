# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

A free-crochet-pattern blog (English, US crochet terms) with a public site and a self-service admin panel.
Next.js 16 App Router + React 19, Supabase (Postgres + Auth + Storage), deployed on Vercel. Plain CSS, no
Tailwind. No test suite.

The owner is **non-technical**: every piece of content — posts, categories, static pages, site name, AdSense
ids — is editable from `/admin` without a redeploy. Keep it that way; don't move editable content back into code.

## Commands

```bash
npm run dev                  # next dev on :3000
npm run build                # production build
npm run lint                 # tsc --noEmit  (this is a TYPECHECK — there is no ESLint in this project)
npm run import:posts         # CLI bulk import, reads import/posts.json; add -- --apply to write
npm run backfill:image-sizes # add "#w=&h=" size hints to photos already in posts; add -- --apply
node scripts/lab-vitals.mjs  # lab speed + layout in headless Chrome: LCP, CLS, TBT, sideways scroll, tap targets
```

`next dev` writes an `AGENTS.md` at the root (Next's own agent rules) and rewrites it whenever it is
removed. Commit it with your work rather than fighting it.

`npm run lint` is the only check that exists. Run it after edits. The stray
`// eslint-disable-next-line` in [ImportForm.tsx](app/admin/(panel)/import/ImportForm.tsx) is vestigial.

## Security model: anon key + RLS

The app ships **no secret keys**. It uses only `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and all authorization lives in
Row Level Security policies in [supabase/schema.sql](supabase/schema.sql). `SUPABASE_SERVICE_ROLE_KEY` is used by
exactly one thing — [scripts/import-to-supabase.mjs](scripts/import-to-supabase.mjs) — and must never reach the
app or a `NEXT_PUBLIC_` variable.

Writes are gated in three independent layers; keep all three when adding admin features:

1. [proxy.ts](proxy.ts) — Next 16's renamed middleware. Refreshes the session cookie and bounces anonymous
   visitors from `/admin/*` to `/admin/login`. It only checks "logged in", not "is admin".
2. [app/admin/(panel)/layout.tsx](app/admin/(panel)/layout.tsx) — calls the `is_admin()` RPC and shows "Access
   denied" to logged-in non-admins.
3. `requireAdmin()` in [app/admin/actions.ts](app/admin/actions.ts) — re-checks in every server action. RLS
   enforces it again in the database.

Admin status = a row in the `admins` table keyed on `auth.users.id`, added by hand in SQL.

## Three Supabase clients — pick deliberately

| File | Use for | Why it matters |
| --- | --- | --- |
| [lib/supabase/public.ts](lib/supabase/public.ts) | public pages, sitemap, `ads.txt`, contact form | **Reads no cookies**, so pages stay statically cacheable (ISR). Returns `null` when env vars are missing so the site still builds. |
| [lib/supabase/server.ts](lib/supabase/server.ts) | admin server components + server actions | Cookie-based, so queries run as the logged-in user and RLS grants admin reads/writes. |
| [lib/supabase/client.ts](lib/supabase/client.ts) | browser: login, image uploads | |

Using the cookie client on a public page silently makes that page dynamic and kills ISR. Using the public client
in the admin silently hides drafts.

## Data and where content lives

Tables (all in [supabase/schema.sql](supabase/schema.sql), safe to re-run): `posts`, `settings` (single row,
`id = 1`), `categories`, `pages`, `admins`, `messages`, `subscribers`, plus a public `images` storage bucket.

The article body is a `.post-layout` grid: one column everywhere, and from 1180px a second 300px column
holding a sticky `.post-aside` ([AuthorBio](components/AuthorBio.tsx) then the sign-up box). The sign-up box is rendered **once** and moves between the two by grid flow —
sticky beside the article on a wide screen, last thing in the article on a narrow one. Don't "fix" this by
rendering it twice and hiding one: that duplicates the form's `id` attributes and breaks the labels. The
breakpoint is 1180px because 760 (`--read`) + 40 gap + 300 fits inside `--wrap` minus the gutters; narrowing
the reading column to fit a sidebar earlier would undo the reading-width work.

[lib/brevo.ts](lib/brevo.ts) pushes each new address to Brevo after Supabase has stored it. Two properties
are deliberate and worth keeping: it is **optional** (no `BREVO_API_KEY` → the site behaves exactly as before,
everything still lands in Supabase) and it **never throws or blocks** — the reader has already subscribed, so a
slow or broken Brevo must not turn a successful sign-up into an error. Failures are logged and recoverable from
`/admin/subscribers` → Download CSV. It retries without `attributes` if Brevo rejects the first-name attribute,
because accounts differ (`FIRSTNAME` vs `FNAME`, override with `BREVO_NAME_ATTRIBUTE`). A duplicate-email
sign-up is still pushed to Brevo, so addresses captured before Brevo was connected get there eventually.
`BREVO_API_KEY` is server-only and must never gain a `NEXT_PUBLIC_` prefix.

`settings.author_bio` holds the short "about me" beside each pattern. It ships as
[supabase/add-author-bio.sql](supabase/add-author-bio.sql) because it was added after the first deploy;
until that runs, `select("*")` simply returns no such field, the bio falls back to `""` and
[AuthorBio](components/AuthorBio.tsx) renders nothing. Emptying the field in /admin hides the box — that is
the intended switch, not a bug.

`settings.instagram_url` and `settings.facebook_url` work the same way: they ship as
[supabase/add-social-links.sql](supabase/add-social-links.sql), the code falls back to the real profiles until that
runs, and `saveSettings` retries without both columns on `PGRST204` so /admin keeps saving in the meantime. Both are
in the footer and in the Organization `sameAs`.

`subscribers` backs the email box at the bottom of every post
([SubscribeForm](components/SubscribeForm.tsx) → [newsletter/actions.ts](app/(site)/newsletter/actions.ts) →
`/admin/subscribers`). Its RLS deliberately gives anon **insert only and no select**, so the mailing list can
never be read back from the public site. `email` is unique and the action turns the resulting `23505` into a
friendly "you are already on the list" rather than an error. `source` records the post someone signed up from.
Because it was added after the first deploy, it also ships as a standalone
[supabase/add-subscribers.sql](supabase/add-subscribers.sql); until that is run, the API answers `PGRST205`
and both the form and the admin page say so in plain language instead of crashing.

`Post` shape is [lib/types.ts](lib/types.ts). Read queries for the public site are [lib/posts.ts](lib/posts.ts)
(every function returns an empty result rather than throwing). Settings, categories and static pages are each
read through a `react`-`cache`d getter with a **hardcoded fallback** used before `schema.sql` has been run:
[lib/site.ts](lib/site.ts), [lib/categories.ts](lib/categories.ts), [lib/pages.ts](lib/pages.ts). Those fallbacks
are duplicated in `schema.sql`'s seed block — change both together.

Draft/scheduled posts: RLS exposes a post only when `status = 'published' AND published_at <= now()`, so a future
date schedules it and it appears within the ISR window with no cron. Such a post is saved (`updated_at`) days
before its publish date, so every "last modified" date shown to readers or search engines (JSON-LD, Open Graph,
"Updated", sitemap) goes through `modifiedDate()` in [lib/utils.ts](lib/utils.ts), which never returns a date before
`published_at`. `seo:check` fails on a JSON-LD dateModified earlier than datePublished.

## Caching and revalidation

Public pages are ISR with `export const revalidate = 300` (5 min). `/admin` is `force-dynamic` and
`robots: noindex`. After any admin write, `refreshPublicPages()` in [app/admin/actions.ts](app/admin/actions.ts)
calls `revalidatePath("/", "layout")` **plus** `/sitemap.xml` and `/robots.txt` by name — metadata routes sit
outside the layout tree and would otherwise keep serving an unpublished post. New metadata routes need adding
there.

[app/feed.xml/route.ts](app/feed.xml/route.ts) (RSS, 50 newest posts) is `force-dynamic` for the same reason as
the sitemap below. Its job is Pinterest auto-publish, which pins each item's cover photo — keep the image in
both `media:content` and the description.

`app/sitemap.ts` is `force-dynamic`, not ISR. With `revalidate` it came back from the CDN as a plain
`x-vercel-cache: HIT` with none of the `x-nextjs-prerender` / `x-nextjs-stale-time` headers the page routes
carry, so it never regenerated — observed frozen for seven hours with new posts missing. A sitemap costs one
indexed query and crawlers fetch it rarely, so correctness beats caching here. This also covers posts added by
`npm run import:posts`, which runs outside the app and so cannot call `revalidatePath` at all.

`/shop` is ISR (5 minutes) like the posts and lists the whole Fourthwall catalog on one page: reading `?page=`
made it render on every request (about 1.4 s to first byte). If Fourthwall fails during a refresh the page throws,
so the last good copy stays online. `HIDDEN_PRODUCT_SLUGS` in [lib/fourthwall.ts](lib/fourthwall.ts) keeps
products the owner chose off the site while they stay on Fourthwall.

`SITE_URL` resolution order ([lib/site.ts](lib/site.ts)): `NEXT_PUBLIC_SITE_URL` → Vercel's
`VERCEL_PROJECT_PRODUCTION_URL` → localhost. It is build-time only, deliberately not a DB setting. Whatever the
source, the bare domain is then swapped for www ([lib/domain.ts](lib/domain.ts), dependency-free and shared with
the redirect in `next.config.ts`). `NEXT_PUBLIC_SITE_URL` is not set in Vercel, and Vercel's variable names the
*shortest* production domain, which became the bare one when it was connected for ads.txt. Production had never
served a correct canonical before this: first `http://localhost:3000`, then a bare-domain address that redirects.

## Images: everything goes through the optimizer

[lib/images.ts](lib/images.ts) is the single source of truth for image delivery, and it is deliberately
dependency-free because **next.config.ts imports it** for the Supabase remote-pattern host.

- Covers and cards use `<Image>` via [CoverImage](components/CoverImage.tsx), inside a parent that owns the
  aspect ratio, so there is no layout shift. Its `loadFirst="main"` (post cover, home hero) means
  `fetchPriority="high"` + eager; `"eager"` loads at once without jumping the queue. `PostGrid`'s `eager`
  (default 2) gives the first card "main" and the second "eager"; grids below the fold (home sections,
  related posts under an article) pass 0. Don't go back to `priority`/`preload`: it wrote a
  `<link rel="preload">` per image, so every post preloaded two related-post cards from the bottom of the page
  alongside its cover, and Next 16 deprecates it in favour of `fetchPriority`.
- Body photos are plain Markdown and cannot use `<Image>`, so the `image` renderer in
  [lib/markdown.ts](lib/markdown.ts) hand-builds the same `/_next/image?url=…&w=…&q=…` URLs plus a `srcset`.
  Before this, a step photo served its Supabase original — 3.2 MB of PNG on a phone.
- `IMAGE_WIDTHS` may only hold widths from Next's `imageSizes` + `deviceSizes`; anything else 400s. Qualities
  must be in `next.config.ts`'s `qualities` list (75 for photos, 85 for covers) or Next coerces them.
- `isOptimizable()` is the safety valve: SVGs, `data:` URIs and foreign hosts render as a plain `<img>`
  untouched, so no existing image can break.
- **Size hints.** Markdown image URLs carry `#w=1086&h=1448`, which becomes `width`/`height` on the `<img>` so
  the browser reserves the right box. A URL fragment is never sent to a server, so adding one cannot break an
  image. Both upload paths append it (body photos only — a cover's hint would end up inside the optimizer
  URL), and `scripts/backfill-image-sizes.mjs` fills it in for photos uploaded earlier by reading each file's
  header over HTTP. Anything without a hint still renders, just without the reserved box.
- `storagePath()` in the importer strips the hint before reporting an orphaned file.

Whenever you touch card or cover markup, keep the `sizes` attribute in step with the CSS breakpoints — a
stale `sizes` is invisible in the layout but makes phones download desktop-sized images.

## Markdown: rendered with dangerouslySetInnerHTML

Post bodies, pattern instructions and static pages are Markdown rendered to HTML and injected directly.
Sanitization is **entirely** `stripScripts()` in [lib/markdown.ts](lib/markdown.ts). Any new code path that
renders stored Markdown must go through `renderMarkdown()` or `renderArticleWithBreak()` — never call
`marked.parse` directly.

Also in that file: `slugify()` (the canonical slug rule, duplicated in `scripts/import-to-supabase.mjs` — keep
in sync), `getToc()` from `##` headings, and `renderArticleWithBreak()`, which splits the article in two so an
in-article ad lands mid-post. The split needs **≥4 paragraphs of prose**; image-only paragraphs do not count,
so an ad never lands between a photo and the text explaining it, and shorter posts get no mid-article ad.

The `paragraph` renderer is overridden for a structural reason: a `<figure>` is invalid inside a `<p>`, and the
browser would hoist it out and leave an empty paragraph behind. A paragraph holding only images therefore skips
the `<p>` wrapper. Don't remove that without also unwrapping figures.

## Post page structure

[app/(site)/blog/[slug]/page.tsx](app/(site)/blog/[slug]/page.tsx) emits JSON-LD that branches on content:
a post with non-empty `pattern` becomes a schema.org **HowTo** (materials → supply, hook → tool, paragraphs →
steps); an empty `pattern` becomes a **BlogPosting** and the printable [PatternCard](components/PatternCard.tsx)
is hidden entirely. `faq` adds a separate FAQPage block. `generateStaticParams` prebuilds the newest 100 posts.

[PrintButton.tsx](components/PrintButton.tsx) prints only the pattern card by cloning it into a hidden iframe
with the site stylesheets — ads and chrome never reach paper.

The free-pattern layout is the same for every post with a `pattern`. [PatternCard](components/PatternCard.tsx)
runs top to bottom:

- a cover thumbnail and the title;
- skill, time, size, yarn, hook and gauge;
- materials, then abbreviations;
- links to each part;
- the instructions, through `renderPattern()` in lib/markdown.ts.

`renderPattern()` gives each `### ` part an anchor and turns a trailing `*(36 sts)*` into a `.st-count` badge.
List rounds look the same as paragraph rounds. After the card come the ad, the FAQ, then the printable-PDF offer.

Paid previews keep the offer first. They also get [PdfAtAGlance](components/PdfAtAGlance.tsx) under the buy
buttons:

- the live Fourthwall price;
- the page count the article itself states (`pdfPageCount()`, null when it is absent or ambiguous);
- the post's fields.

A fact that is not known is left out, never guessed.

Reading-experience pieces: the table of contents is a compact row of wrapping pills rather than a tall boxed
list, and [Lightbox.tsx](components/Lightbox.tsx) lets a reader tap a step photo to see it full size. The
lightbox is mounted once per article and listens on the document, so there is nothing to re-bind per photo; the
markdown renderer wraps each photo in a `<button class="zoom-btn">` so the affordance is keyboard-reachable
without any inline script. It is an enhancement — with JavaScript off the photos are still readable inline.

## SEO

- Shared JSON-LD lives in [lib/schema.ts](lib/schema.ts): `organizationSchema()` (name, logo, Etsy/Pinterest
  `sameAs`, `@id` `/#organization`) is the publisher everywhere. Every post emits a `BlogPosting`; a post with
  a `pattern` *also* emits a `HowTo`. `timeRequired` must go through `toIsoDuration()` — Google rejects free text.
- The home `<title>` is `homeTitle()` in [lib/site.ts](lib/site.ts) and each category's title and H1 are
  `categoryHeading()` in [lib/categories.ts](lib/categories.ts): search phrases, while the menu keeps the short
  name from /admin. The home meta description is `settings.description`, edited at /admin/settings.
- The root layout sets `googleBot: max-image-preview:large` (Google Images/Discover matter for crochet).
  Child metadata **replaces** `robots` wholesale, so set it only when overriding, via a conditional spread —
  `robots: undefined` silently drops the site-wide value. `openGraph` and `alternates` are replaced the same way:
  every `openGraph` is built with `siteOpenGraph()` in [lib/site.ts](lib/site.ts) (site name, locale, default
  picture — the home page used to be shared with no image), and a page that sets a canonical repeats the RSS
  `types` if it should keep the feed link.
- A category with no posts is `noindex` and left out of the sitemap until its first post (thin-content guard).
  The sitemap lists each post's cover under `<image:loc>` and uses real `lastmod` dates, never "now".
- **Unpublishing a post that has Google traffic** turns its URL into a 404. Add it to
  [lib/retired-posts.json](lib/retired-posts.json) (old slug → closest live page). The post page consults that map
  only when no published post has the slug, so republishing restores the post with no code change. Don't move these
  into `next.config.ts` redirects: those win over a published post.
- **Visual guides.** The text-only tutorials got diagrams drawn from their own numbers
  ([scripts/visual-guides/make.mjs](scripts/visual-guides/make.mjs) → `content/visual-guides/*.png`), and the two
  round-ups got each project's cover; [scripts/add-visual-guides.mjs](scripts/add-visual-guides.mjs) places them from
  `docs/adsense/visual-guides.json` (dry run by default, `--apply` to write). Change a guide's numbers only together
  with the post text. Done for AdSense's "low value content" refusals (2026-11-12 and 2026-12-13).
- **Her own photos** come from Instagram @crochet_henouda ([scripts/add-instagram-photos.mjs](scripts/add-instagram-photos.mjs)).
  Check each post for Instagram's "AI content" label before calling a photo real: her 2023 posts are photos,
  several 2026 ones (pumpkin coasters, mesh hats) are labelled AI.
- **Popular crochet patterns** ([PopularPatterns.tsx](components/PopularPatterns.tsx)) is a hand-picked row of home page
  links to the posts Search Console shows people finding, labelled with the searched words. Review it against
  Search Console → Pages every few months (last: 2026-12-14, see docs/seo/SEO_WORKLOG.md).
- **Paid PDF previews** (an Etsy `/listing/` URL and an empty `pattern`) are listed on the home page by
  `getPdfPatternPosts()`.
- **Fourthwall product links.** `posts.shop_url` (added by [supabase/add-shop-url.sql](supabase/add-shop-url.sql),
  edited in /admin as "Fourthwall product link") holds the product page of a pattern's PDF. The post page then shows a
  "Buy the PDF · $price" button (live price from the catalog via `findFourthwallProduct()`), with Etsy demoted to
  "Also on Etsy". Only paid previews with one visible price emit **Product** JSON-LD; free patterns never do, since a
  price beside "free pattern" in Google would mislead. Shop cards link back to the post through
  `getShopPreviewLinks()`. When the field is empty (or before the SQL has run), the first Fourthwall product link
  written in the article is used instead (`shopLinksInContent()`); the home PDF section and the shop back-links read
  those in-article links too, so a post works as soon as its text links to the product. Before the SQL has run,
  `savePost` retries without the field and says so, and the CLI importer only sends `shop_url` when a row has one.
  The xlsx importer does not know the field.
- `npm run seo:check [-- --base http://localhost:3000]` crawls the sitemap: status, canonical, titles/descriptions
  (length and duplicates), H1, JSON-LD validity, alt attributes, broken internal links, orphans and the retired
  redirects. Run it after layout or metadata changes. SEO reports, the keyword map and the worklog live in
  [docs/seo/](docs/seo/); article drafts in `content/seo-drafts/` become an import file with
  `node scripts/build-seo-drafts.mjs` (always status draft). `scripts/apply-seo-metadata.mjs` and
  `scripts/add-internal-links.mjs` apply reviewed changes from `docs/seo/*.json` to live posts: dry run by default,
  `--apply` to write, and they skip any post edited in /admin since the change was written. They write straight to
  the database, so the pages refresh on the next ISR cycle (up to 5 minutes), not instantly.

## Ads

AdSense ids come from `settings` (DB), not env, and are threaded from server components down into
[AdSlot](components/AdSlot.tsx) as props. `adsEnabled` is an owner kill switch: callers pass
`site.adsEnabled ? site.adsenseClient : ""` and an empty client renders nothing (a dashed placeholder in dev).
[AdSenseScript](components/AdSenseScript.tsx) loads only in the public layout, never in `/admin`.
[app/ads.txt/route.ts](app/ads.txt/route.ts) derives `pub-…` from the stored `ca-pub-…`; on a database error
it throws so ISR keeps the last good file, because even five minutes of an empty ads.txt shows up in AdSense
as "Not found". The bare domain `crochethenouda.com` is connected to Production in Vercel (not a Vercel
domain redirect): `redirects()` in `next.config.ts` sends every path except `/ads.txt` to www, so AdSense
reads ads.txt on the registered domain without a redirect. Don't turn the Vercel redirect back on.

**Google Analytics** comes through Google Tag Manager ([GoogleTagManager.tsx](components/GoogleTagManager.tsx), in the
public layout only). The container id is `settings.gtm_id` (/admin → Settings; empty = off), added by
[supabase/add-gtm-id.sql](supabase/add-gtm-id.sql); until that runs, `lib/site.ts` falls back to `GTM-TRG4RBLV` and
`saveSettings` drops the column on `PGRST204` and says which file to run. The id is written into an inline script, so it
must match `GTM_ID_PATTERN`. Before gtm.js loads, Consent Mode defaults to "denied" in the EEA, the UK and Switzerland
(Analytics there runs without cookies); AdSense's Google-certified consent message updates those signals once it is
switched on. The privacy policy describes exactly this ([scripts/add-analytics-to-privacy.mjs](scripts/add-analytics-to-privacy.mjs));
change the two together. Don't add tags that set cookies outside GTM's consent checks: a Pinterest Tag was removed for that.

## Bulk import (`/admin/import`)

The largest and trickiest subsystem: [ImportForm.tsx](app/admin/(panel)/import/ImportForm.tsx) (~1.6k lines,
client) plus `importPosts()` in [actions.ts](app/admin/actions.ts). It generates its own `.xlsx` template,
including the "How to fill this in" sheet — **that sheet is the user-facing column documentation**, so column
changes mean editing `HEADER_KEYS`, `SAMPLE` and `COLUMN_NOTES` together.
[scripts/import-template.md](scripts/import-template.md) deliberately holds only the ChatGPT prompt, not column docs.

How it works:

- Caps: 200 rows, 5 MB workbook, sheet named `Posts`, 4 concurrent uploads, posts saved in chunks of 10.
- **Photos are matched by filename convention, never fuzzy**: `<slug>-cover.jpg` (or `<slug>.jpg`) for the cover,
  `<slug>-1.jpg`, `<slug>-2.jpg`… for body photos, in numeric order. Explicit `cover_photo` / `photos` cells
  override. A `cover_photo` cell starting with `http` is used as a URL and not uploaded.
- `[photo]` / `[photo:N]` tokens in the `content` cell are replaced by Markdown images
  (`applyPhotoTokens` in [lib/post-fields.ts](lib/post-fields.ts)); surplus photos are appended under
  `## Step-by-step photos`, and unmatched tokens are deleted so a literal `[photo]` can't ship.
- Two phases: upload **all** photos to Storage first, then insert rows. So a failed insert leaves orphaned
  images — the UI reports their storage paths for manual cleanup, and offers a download of the failed rows
  as a retry workbook.
- Validation is advisory-first: warnings are `blocked` / `warn` / `info`; only `blocked` (and the template's
  example row) prevents import. Duplicate slugs are either skipped or suffixed `-2`, per the user's choice.

[lib/post-fields.ts](lib/post-fields.ts) is the shared contract between the editor and the importer — `LIMITS`,
difficulty/status normalization, Excel serial-date parsing, tag and material parsing. It must stay free of
database and client imports.

## Styling

One stylesheet, [app/globals.css](app/globals.css), **mobile first**: the base rules are the phone layout and a
handful of `@media (min-width: …)` blocks add columns. Tokens live at the top: warm ivory/cream surfaces, a sage
`--accent` (dark enough for AA on ivory), six muted `--yarn-*` colors with matching `--tint-*`, fonts, and layout
widths (`--wrap` 1180px, `--read` 760px). The palette is fresh cotton colours: white surfaces, a red
`--accent` (`#d62839`, 4.9:1 on the background and 5:1 for white text on it, so it passes AA), a yellow
`--stitch`, and six bright `--yarn-*` colours with matching `--tint-*`. Check contrast before changing
`--accent`: it is the colour of every link and primary button. Each category carries a color name; `yarnVars(color)` in
[lib/categories.ts](lib/categories.ts) returns `{ "--c", "--t" }` as an inline style, and components style
themselves with `var(--c)`. That's the mechanism behind per-category theming — use it instead of adding color
classes. Fonts are self-hosted via `next/font` (Source Serif 4 body, Bricolage Grotesque headings).

**The stylesheet is inlined** (`experimental.inlineCss` in next.config.ts, production builds only): it arrives
inside the HTML instead of as a render-blocking download. Measured 2026-12-29: when that download was slow, the
async AdSense script ran against the unstyled page and Chrome recorded a layout shift of 0.6–0.7 on the home page
(CLS "poor"); blocking AdSense or inlining the CSS removed it. Phone first paint also came about 0.35 s earlier in
the lab. Cost: about 9 KB more brotli per HTML page (the CSS is also repeated in the RSC payload). Before turning it
off, reproduce with a delayed stylesheet and AdSense on.

Layout rules worth knowing before editing:

- `.post-grid` is 1 column under 360px, 2 up to 1023px, then 3. `CARD_SIZES` in
  [PostCard.tsx](components/PostCard.tsx) mirrors those breakpoints and must be changed with them.
- `.figure img` uses `width: auto; max-width: 100%; max-height: min(80svh, 820px)` so a tutorial photo is
  scaled to fit but **never cropped or stretched** — stitch detail has to stay readable. Print caps it at 11 cm (a third of a page) so a photo never fills a sheet.
- `.post-layout > .read` has `width: 100%`. With its auto margins a grid item sizes to its content, so a wide
  `.prose table` (cardigan sizes, US/UK terms) pushed the whole article past a 360 px screen; now the table
  scrolls inside itself.
- Hover effects are inside `@media (hover: hover)` so they never fire on a tap.
- Touch targets (nav, pills, pagination, TOC, FAQ summaries) are kept at 38–44px minimum; a link standing alone
  (author bio "More about me", "See the price on Etsy") gets `inline-block` + padding to reach 24 px.
  `node scripts/lab-vitals.mjs --pages all --layout-only` checks every page at 360/768/1280 px.

## Brand assets

`public/logo.png` (512px) is the header badge and `app/icon.png` (256px) is the favicon, which Next picks up
from the filename alone — there is no `<link rel="icon">` anywhere. Both were cut from the owner's circular
artwork, which arrived as an RGB PNG on a solid black square: the script in the scratchpad found the
non-black bounding box, cropped to it, and applied an antialiased circular alpha inset by 1.8% so the
artwork's own dark outer ring is trimmed and the badge sits on any background. If the logo is ever replaced,
keep the transparent circle — the header has no plate behind it. The header `<Image>` uses `alt=""` on
purpose, because the site name sits right next to it.

## Conventions

- Every file opens with a short comment saying what it's for and *why*, in plain English a non-developer could
  follow. Match that.
- User-facing error and warning strings are written for the non-technical owner, with the fix included
  ("iPhone photos in HEIC format cannot be shown on the web. On your iPhone open Settings > Camera > Formats…").
  Never surface a raw Postgres error; see `friendlyError()`.
- Server actions take `(prevState, formData)` and return `FormState` (`{ error?, ok? }`) for `useActionState`;
  they `redirect()` on success. Field reads go through the local `text(formData, key, max)` helper, which trims
  and caps.
- Strict TypeScript, `@/*` path alias. Supabase rows are cast via `as unknown as T` — there are no generated
  database types.
- Comments are English; the [README.md](README.md) is a French, owner-facing setup walkthrough (Supabase →
  Vercel → domain → AdSense). Its "where to change what" table is slightly stale: categories and legal pages
  now live in the database, edited at `/admin`.

## Sharp edges

- **A 6th category needs SQL.** `posts.category` has a hardcoded `CHECK` constraint on the five slugs, while
  categories are a table. The admin can rename/recolor/reorder only — `saveCategory()` has no insert or delete.
  Adding a category means altering the constraint, inserting the row, and updating the `fallbackCategories`
  array and the `--yarn-*` token if the color is new.
- **Two FAQ parsers with different rules.** The editor's `savePost` uses `parseFaq` in
  [lib/utils.ts](lib/utils.ts), which *requires* a blank line between `Q:`/`A:` pairs. The importer uses the
  more forgiving `parseFaqText` in [lib/post-fields.ts](lib/post-fields.ts) (blank line optional, accepts
  `Q: … | A: …`), because Excel's Alt+Enter gives only one newline. Prefer `parseFaqText` for anything new.
- **`REVALIDATE_SECONDS` in [lib/site.ts](lib/site.ts) is dead** — every listing and article page hardcodes
  `revalidate = 300`. Changing the ISR window means editing each one.
- **Listings paginate by path, not query string.** `/blog` + `/blog/page/[n]` (all posts, [blog/listing.tsx](app/(site)/blog/listing.tsx)) follow the same scheme;
  a post can therefore never use the slug `page`. `/category/[slug]` is page 1 and
  `/category/[slug]/page/[n]` is the rest, both sharing [listing.tsx](app/(site)/category/[slug]/listing.tsx).
  This exists because reading `searchParams` would opt the route into dynamic rendering and lose the static
  cache. Page 2+ is `noindex, follow` so the category root is the one URL that ranks. The homepage shows the
  newest `POSTS_PER_PAGE` and links onward rather than paginating.
- `savePost` also builds `materials` with a local `lines()` helper rather than `parseMaterials`, so item caps
  differ slightly between the editor and the importer.
- Covers are cropped 4:5 (portrait, ~1000×1250) for Pinterest; landscape covers get visibly cut off, which is
  why the importer warns about them.
- **`xlsx` is installed from SheetJS's own CDN** (`https://cdn.sheetjs.com/xlsx-0.20.3/…tgz`), not npm: npm stops at
  0.18.5, which has a high-severity advisory with no npm fix. Upgrade by changing that URL, never `npm i xlsx`.
- `next.config.ts` raises the server-action body limit to 8 MB for import batches and whitelists only the
  Supabase storage host for `next/image`. A different storage host needs adding there.
