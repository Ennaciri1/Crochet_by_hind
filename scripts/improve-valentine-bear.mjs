#!/usr/bin/env node
/**
 * Rewrites the Valentine teddy bear post from the facts in its PDF, 14 December 2026.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/improve-valentine-bear.mjs
 *   Apply:                     node --env-file=.env.local scripts/improve-valentine-bear.mjs --apply
 *
 * Why: at 353 words it was the thinnest page on the site, and AdSense refused the
 * site twice for "low value content". The owner sent the PDF
 * (source-photos/…/Valentine_Teddy_Bear_Medium_Updated.pdf), so the post now says
 * what is really in it: the parts, the yarn amounts, the gauge, the techniques.
 * The pattern is sold on Etsy, so no round-by-round instructions appear here, and
 * the picture of its seven pages (content/visual-guides/valentine-bear-pdf-pages.jpg)
 * has the inside pages blurred so the stitch counts cannot be read.
 *
 * The PDF still says "prototype v1.0, not physically tested" and its pictures
 * are AI illustrations, so the post keeps saying both. When a real bear has been
 * crocheted and photographed, replace the cover and drop that note.
 *
 * Skips the post if it was edited in /admin after 12 December. Safe to run twice.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be in .env.local.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

const SLUG = "valentine-teddy-bear-crochet-pattern";
const LAST_EDIT = "2026-12-12T17:40:27.59999+00:00";
const DONE = "## Stitches and techniques";
const ETSY = "https://www.etsy.com/listing/4632260861/valentine-teddy-bear-crochet-pattern-pdf";
const PUBLIC = `${url}/storage/v1/object/public/images`;
const SIDE = `${PUBLIC}/posts/${SLUG}/valentine-bear-side-5d5d843696ef.jpg#w=1448&h=1086`;
const PAGES_FILE = new URL("../content/visual-guides/valentine-bear-pdf-pages.jpg", import.meta.url);

const content = (pagesUrl) => `This seated crochet teddy holds a plump red heart between its paws. The cream muzzle, pink cheeks and embroidered heart paw pads give the bear its expression. Make it as a Valentine's Day gift, or change the heart color for an anniversary or a birthday.

**About this version.** The PDF is a prototype (version 1.0) that has not yet been crocheted as a test sample. The intended height is about 20–25 cm (8–10 in), and that size has yet to be verified. The pictures are AI-generated design illustrations, not photos of a finished bear.

## What's in the PDF

The paid pattern is a seven-page PDF in US Letter size, written in English with US crochet terms. Each part has its own round-by-round table with stitch counts, and most parts have an illustration beside the table:

- **Head and body**, worked as one piece from the top of the head down, so there is no neck seam to sew
- **Two legs** with rounded feet, and **two arms** flattened at the top for sewing
- **Two round ears**, shaped into shallow cups
- **A cream muzzle** and **two heart paw pads**, with the embroidery for the nose, smile and hearts
- **The big red heart**, made from two lobes joined into one round and tapered to a point
- **An assembly page** that says which rounds each part is pinned to

![The seven pages of the Valentine teddy bear crochet pattern PDF, shown small, with the inside pages blurred](${pagesUrl} "The seven pages of the PDF: the cover, a table and an illustration for each part, then the assembly page. The inside pages are blurred here.")

## Yarn and tools

- **Worsted / medium (#4) yarn:** about 100–150 g of beige, 25 g of cream and 30–50 g of red. These amounts are estimates from the prototype.
- **Embroidery:** pink and brown yarn for the cheeks, nose, smile and eyebrows, and a red ribbon for the bow.
- **Hook:** 3.5–4 mm (US E-4 to G-6). Choose the size that gives you a dense fabric, so the stuffing does not show through. The [crochet hook sizes chart](/blog/crochet-hook-sizes-chart) has the US and UK names.
- **Eyes:** 12 mm safety eyes, or brown yarn to embroider them.
- **Also:** polyester stuffing, a stitch marker, a tapestry needle, scissors and pins.

The suggested gauge is 16–18 single crochet and 20–24 rounds to 10 cm (4 in). Gauge matters less for a toy than for a sweater, but a looser fabric gives a bigger, softer bear, so crochet a small swatch with your yarn first.

## Stitches and techniques

The whole bear is single crochet with increases and decreases. If you can work single crochet in a spiral and have finished one small amigurumi, such as the [crochet gingerbread man](/blog/crochet-gingerbread-man-amigurumi), you can follow it.

- **Magic ring** to start each round piece without a hole in the middle.
- **Continuous spiral rounds**, with a stitch marker moved up at the start of every round.
- **Invisible decrease**, worked through the front loops only of two stitches. It keeps the fabric smooth, which shows most on the head.
- **Joining two pieces into one round** for the heart: the two lobes are worked side by side, then decreased together to a point.
- **Simple embroidery** for the nose, smile, eyebrows, cheeks and the heart outlines on the paw pads.

The tables use US terms, where a US single crochet is a UK double crochet; [US vs UK crochet terms](/blog/us-vs-uk-crochet-terms) has the full list. If a line like "(2 sc, inc) x 6" is new to you, [how to read a crochet pattern](/blog/how-to-read-a-crochet-pattern) explains it.

## Before you assemble the bear

Pin every part before you sew it. Check that the legs sit evenly, then pin the arms with the stuffed heart between them, so you can see whether both paws reach it and the bear still balances in a seated position. Look at the face from the front before you sew the muzzle on: level eyes and cheeks are what make the expression.

![Side-view illustration of a beige crochet teddy holding a red heart, with cream paw pads and a red bow](${SIDE} "Design illustration showing the seated pose and how the paws frame the heart.")

## Safety for small children

For a bear meant for a child under three, embroider the eyes instead of using safety eyes, and leave off the ribbon and any other small parts. Sew every piece on firmly and pull on each seam before you give the bear away.

## Make it your own

- **Change the heart.** Pink or white turns it into a birthday or new-baby bear; keep the paw pad hearts in the same color.
- **Change the bow.** Match the ribbon to the heart, or leave it off for a simpler, safer bear.
- **Add an initial.** Embroider a small letter on the heart in cream yarn before you stuff it.

Looking for something quicker to give? My list of [small crochet gifts](/blog/small-crochet-gifts) has projects you can finish in an evening.

## Get the Valentine Teddy Bear pattern

The purchase is for the digital crochet instructions only; no finished bear is shipped. See the current price and download details on Etsy. [View the paid PDF on Etsy](${ETSY}).

New to PDF patterns? [How crochet PDF patterns work](/blog/how-crochet-pdf-patterns-work) explains the download and printing.`;

const faq = [
  {
    q: "What am I buying on Etsy?",
    a: "A seven-page digital crochet pattern in English using US terms. It covers the head and body, legs, arms, ears, muzzle, heart paw pads, the stuffed heart, and assembly. No finished bear is shipped.",
  },
  {
    q: "How tall is the finished bear?",
    a: "The pattern targets 20–25 cm (8–10 in). That measurement has yet to be verified on a crocheted sample, and yarn and tension can affect the result.",
  },
  {
    q: "How much yarn do I need?",
    a: "About 100–150 g of beige, 25 g of cream and 30–50 g of red worsted-weight (#4) yarn, plus pink and brown yarn for the embroidery. These amounts are estimates from the prototype.",
  },
  {
    q: "Has the pattern been tested?",
    a: "Not yet. It is version 1.0 and has not been crocheted as a test sample, so the size and yarn amounts are estimates.",
  },
];

const { data: post, error } = await supabase.from("posts").select("id, content, updated_at").eq("slug", SLUG).single();
if (error) throw error;
if (post.content.includes(DONE)) {
  console.log("– already done");
  process.exit(0);
}
if (new Date(post.updated_at).getTime() !== new Date(LAST_EDIT).getTime()) {
  console.log(`– skipped: the post was edited in /admin on ${post.updated_at}, after this change was written`);
  process.exit(0);
}

const bytes = readFileSync(PAGES_FILE);
const path = `posts/${SLUG}/${Date.now()}-valentine-bear-pdf-pages.jpg`;
const words = content("").replace(/!\[[^\]]*\]\([^)]*\)/g, "").split(/\s+/).filter(Boolean).length;
console.log(`  ${SLUG}: ${words} words (was 353), + picture of the PDF pages, ${faq.length} FAQ answers`);
if (APPLY) {
  const up = await supabase.storage
    .from("images")
    .upload(path, bytes, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false });
  if (up.error) throw up.error;
  const pagesUrl = `${PUBLIC}/${path}#w=1210&h=818`;
  const { error: e } = await supabase
    .from("posts")
    .update({ content: content(pagesUrl), faq, updated_at: new Date().toISOString() })
    .eq("id", post.id);
  if (e) throw e;
}
console.log(`\n${APPLY ? "Applied. The page refreshes within 5 minutes." : "Preview only. Add --apply to write."}`);
