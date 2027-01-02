#!/usr/bin/env node
/**
 * Phase 2 (search intent) for the posts that preview a paid PDF: say "PDF pattern" in the H1 and in the
 * Google title, and fill the facts shown in the new "PDF pattern at a glance" box near the top.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/phase2-paid-previews.mjs
 *   Apply all but some:        node --env-file=.env.local scripts/phase2-paid-previews.mjs --apply --skip slug,slug
 *
 * Why: these posts rank for "<thing> crochet pattern" searches, where most people expect a free pattern.
 * Saying "PDF pattern" up front tells them before the click, and the box answers price, pages, skill, size,
 * yarn and hook before they scroll.
 *
 * - title is the H1 (and the title Google shows when seo_title is empty); seo_title is the <title>.
 * - Field values are copied from each post's own article text, never written fresh. Facts the article does not
 *   state (the Valentine bear's skill level, the strawberry's size…) stay empty, and the box leaves them out.
 * - Price and page count are not stored: the box reads the live Fourthwall price and the page count the article
 *   already states.
 * - "wait" marks a title Search Console is still measuring (changed on 12-12/12-14, re-check mid-January) or
 *   the page with the most clicks. Those rows are listed for the decision, and --skip leaves them out.
 *
 * A post edited in /admin since this was written is skipped (its current title no longer matches). The old
 * values are saved to backups/posts/ (kept out of git) before writing.
 */
import { createClient } from "@supabase/supabase-js";
import { mkdirSync, writeFileSync } from "node:fs";

const APPLY = process.argv.includes("--apply");
const skipArg = process.argv[process.argv.indexOf("--skip") + 1];
const SKIP = new Set(process.argv.includes("--skip") && skipArg ? skipArg.split(",") : []);

const P = [
  { slug: "matching-heart-keychains-crochet-pattern",
    from: "Matching Heart Keychains Crochet Pattern: Two Styles for a Pair",
    title: "Matching Heart Keychains Crochet PDF Pattern: Two Styles",
    seo_title: "Matching Heart Keychains Crochet PDF Pattern | Crochet by Henouda" },
  { slug: "three-flat-cat-bookmarks-crochet-pattern",
    from: "Three Flat Cat Bookmarks Crochet Pattern: Tuxedo, Tabby & Calico",
    title: "Flat Cat Bookmarks Crochet PDF Pattern: Tuxedo, Tabby & Calico",
    seo_title: "Cat Bookmark Crochet PDF Pattern: Tuxedo, Tabby & Calico" },
  { slug: "daisy-baby-booties-crochet-pattern",
    from: "Daisy Crochet Baby Booties Pattern With a Fold-Over Sage Cuff",
    title: "Daisy Baby Booties Crochet PDF Pattern With a Fold-Over Cuff",
    seo_title: "Crochet Baby Booties PDF Pattern: Daisy Booties in 2 Sizes",
    fields: {
      finished_size: "Two sizes: 0–3 months (sole about 9.5 × 4.3 cm / 3¾ × 1¾ in) and 3–6 months (about 10.5 × 4.8 cm / 4⅛ × 1⅞ in)",
      yarn: "Smooth DK (#3) yarn in cream and sage, plus short lengths of ivory and gold for the daisies",
      hook: "3.5 mm (US E-4)",
    } },
  { slug: "pocket-dragon-crochet-pattern",
    from: "Pocket Garden Dragon Crochet Pattern: A Leaf-Winged Amigurumi",
    title: "Pocket Garden Dragon Crochet PDF Pattern: Leaf-Winged Amigurumi",
    seo_title: "Pocket Dragon Crochet PDF Pattern: Leaf-Wing Amigurumi",
    fields: {
      finished_size: "About 4½–5 in (11.5–13 cm) tall when seated, measured to the horn tips",
      yarn: "Sport-weight (#2) cotton: about 25 g sage, 10 g moss green and 5 g ochre",
      hook: "2.5 mm (between US B-1 and C-2)",
    } },
  { slug: "crochet-bookmark-patterns",
    from: "7 Crochet Bookmark Patterns: Roses, Hearts, Daisies and a Bow",
    title: "7 Crochet Bookmark PDF Patterns: Roses, Hearts, Daisies and a Bow",
    seo_title: "7 Crochet Bookmark PDF Patterns: Flowers, Hearts and a Bow",
    fields: {
      yarn: "Small amounts: DK cotton for most designs, worsted-weight cotton for the Bloom & Leaf",
      hook: "2 mm to 5.5 mm, depending on the design",
    } },
  { slug: "crochet-book-sleeve-pattern", wait: "title changed 12-12/13, measured until mid-January",
    from: "Crochet Book Sleeve Pattern: Envelope Flap or Retro Daisy (PDF)",
    title: "Crochet Book Sleeve PDF Pattern: Envelope Flap or Retro Daisy",
    seo_title: "Crochet Book Sleeve PDF Pattern with a Daisy Pocket",
    fields: {
      finished_size: "Envelope: 5 × 8, 5½ × 8½ or 6 × 9 in books; retro daisy: a book about 6 × 9 in",
      yarn: "Worsted cotton (envelope) or worsted acrylic (retro daisy)",
      hook: "4.5 mm (envelope); 3.5 mm and 3 mm (retro daisy)",
    } },
  { slug: "christmas-gnome-door-hanger-crochet-pattern", wait: "SEO title changed 12-14 for the Scandinavian gnome redirect",
    from: "Christmas Gnome Door Hanger Crochet Pattern With a Curly Beard",
    title: "Christmas Gnome Door Hanger Crochet PDF Pattern With a Curly Beard",
    seo_title: "Christmas Gnome Crochet PDF Pattern: Scandinavian Door Hanger",
    fields: {
      yarn: "Worsted-weight (#4) yarn in six colors",
      hook: "4 mm (US G-6) and 3.5 mm (US E-4)",
    } },
  { slug: "valentine-teddy-bear-crochet-pattern",
    from: "Valentine Teddy Bear Crochet Pattern (PDF)",
    title: "Valentine Teddy Bear Crochet PDF Pattern",
    seo_title: "Valentine Teddy Bear Crochet PDF Pattern | Crochet by Henouda" },
  { slug: "crochet-game-controller-pattern", wait: "most-clicked page on the site (19 of 55 clicks in 28 days)",
    from: "Crochet Game Controller Pattern: A Smiling Gamer Plushie",
    title: "Crochet Game Controller PDF Pattern: A Smiling Gamer Plushie",
    seo_title: "Crochet Game Controller PDF Pattern | Crochet by Henouda" },
  { slug: "hooded-duster-cardigan-crochet-pattern",
    from: "Hooded Duster Cardigan Crochet Pattern with Pockets",
    title: "Hooded Duster Cardigan Crochet PDF Pattern with Pockets",
    // Its searches are "hooded duster cardigan" (93 impressions, position 17.8): the title now starts with them.
    seo_title: "Hooded Duster Cardigan Crochet PDF Pattern with Pockets",
    fields: {
      finished_size: "Sample size Small, with notes on adjusting the fit (no graded size chart)",
      hook: "6 mm",
    } },
  { slug: "mosaic-crochet-christmas-stocking-pattern",
    from: "Modern Mosaic Crochet Christmas Stocking Pattern",
    title: "Modern Mosaic Crochet Christmas Stocking PDF Pattern",
    seo_title: "Mosaic Crochet Christmas Stocking PDF Pattern (US Terms)",
    fields: { hook: "5 mm (US H/8)" } },
  { slug: "crochet-motorcycle-keychain-pattern",
    from: "Crochet Motorcycle Keychain: A Mini Bike Gift for Him",
    title: "Crochet Motorcycle Keychain PDF Pattern: A Mini Bike Gift",
    seo_title: "Crochet Motorcycle Keychain PDF Pattern (Mini Bike Gift)" },
  { slug: "crochet-gingerbread-man-amigurumi",
    from: "Crochet a Gingerbread Man: Easy Christmas Amigurumi",
    title: "Crochet Gingerbread Man PDF Pattern: Easy Christmas Amigurumi",
    seo_title: "Crochet Gingerbread Man PDF Pattern (Easy Amigurumi)" },
  { slug: "crochet-strawberry-plush-pattern", wait: "title changed 12-12/13, measured until mid-January; 145 impressions",
    from: "My Sweet Strawberry: Giant Crochet Strawberry Plush",
    title: "Giant Crochet Strawberry Plush PDF Pattern",
    seo_title: "Giant Crochet Strawberry Plush PDF Pattern (Easy Amigurumi)" },
  { slug: "chunky-crochet-storage-basket-pattern",
    from: "Crochet Basket With Handles: Chunky Storage Basket",
    title: "Crochet Basket With Handles PDF Pattern: Chunky Storage Basket",
    seo_title: "Crochet Basket With Handles: Easy Chunky PDF Pattern" },
  { slug: "candy-cane-curly-wreath-crochet-ornament",
    from: "Candy Cane Curly Wreath: Easy Crochet Christmas Ornament",
    title: "Candy Cane Curly Wreath Crochet Ornament PDF Pattern",
    seo_title: "Candy Cane Curly Wreath Crochet Ornament PDF Pattern" },
  { slug: "fir-tree-garland-crochet-pattern", wait: "links only to the Etsy shop home, not to a listing: needs the listing link first",
    from: "Fir Tree Garland: Textured Crochet Christmas Trees",
    title: "Fir Tree Garland Crochet PDF Pattern: Textured Christmas Trees",
    seo_title: "Fir Tree Garland Crochet PDF Pattern" },
];

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const { data: rows, error } = await supabase
  .from("posts")
  .select("id, slug, title, seo_title, finished_size, yarn, hook, updated_at")
  .in("slug", P.map((p) => p.slug));
if (error) throw error;
const bySlug = Object.fromEntries(rows.map((r) => [r.slug, r]));

const len = (s) => `(${s.length})`;
const plan = [];
for (const p of P) {
  const r = bySlug[p.slug];
  console.log(`\n## ${p.slug}${p.wait ? `   [wait: ${p.wait}]` : ""}${SKIP.has(p.slug) ? "   [skipped]" : ""}`);
  if (!r) { console.log("   not found"); continue; }
  if (r.title !== p.from && r.title !== p.title) { console.log("   skipped: the title was edited in /admin since this was written"); continue; }
  const update = {};
  if (r.title !== p.title) update.title = p.title;
  if (r.seo_title !== p.seo_title) update.seo_title = p.seo_title;
  for (const [k, v] of Object.entries(p.fields ?? {})) if (!r[k]?.trim()) update[k] = v;
  console.log(`   H1     ${len(r.title)} ${r.title}\n       → ${len(p.title)} ${p.title}`);
  console.log(`   <title>${len(r.seo_title)} ${r.seo_title}\n       → ${len(p.seo_title)} ${p.seo_title}`);
  for (const k of ["finished_size", "yarn", "hook"]) if (update[k]) console.log(`   ${k}: (empty) → ${update[k]}`);
  if (p.seo_title.length > 65 || p.seo_title.length < 30) console.log("   ! <title> outside 30–65 characters");
  if (Object.keys(update).length && !SKIP.has(p.slug)) plan.push({ r, update });
}

console.log(`\n${plan.length} posts would change.`);
if (!APPLY) {
  console.log("Dry run. Add --apply (and --skip slug,slug) to write.");
  process.exit(0);
}

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
mkdirSync("backups/posts", { recursive: true });
writeFileSync(`backups/posts/phase2-paid-previews-${stamp}.json`, JSON.stringify(plan.map(({ r }) => r), null, 2));
for (const { r, update } of plan) {
  const { data, error: e } = await supabase.from("posts").update(update).eq("id", r.id).eq("updated_at", r.updated_at).select("slug");
  if (e) throw e;
  console.log(`${r.slug}: ${data.length ? "saved" : "skipped (changed while this ran)"}`);
}
console.log("Backup: backups/posts/phase2-paid-previews-" + stamp + ".json. Pages refresh within 5 minutes.");
