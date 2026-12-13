#!/usr/bin/env node
/**
 * One-time update of the About page, 13 December 2026.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/update-about-page.mjs
 *   Apply:                     node --env-file=.env.local scripts/update-about-page.mjs --apply
 *
 * Why: AdSense asks whether a site has "a consistent presence on the web". The
 * About page said nothing about Henouda's history, although her Instagram has
 * shown her own crochet since 2023 (bags, summer tops, mesh hats, jewelry, home
 * decor, made to order through messages). It also sent PDF buyers to Etsy only,
 * though most patterns are now in the site's own shop.
 *
 * Each change replaces one exact piece of text. If the page was edited in
 * /admin since and the text is gone, that change is skipped. Safe to run twice.
 */
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be in .env.local.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

const changes = [
  {
    why: "her crochet history",
    done: "## My crochet so far", // photos were added under it later (add-instagram-photos.mjs)
    find: "in clear **US crochet terms**.\n\n## Free patterns and PDF patterns",
    replace:
      "in clear **US crochet terms**.\n\n## My crochet so far\n\nI have shared my crochet on Instagram since 2023: bags, summer tops, mesh hats, jewelry and home decor, many of them made to order for people who message me there. This blog started in October 2026, so the patterns behind those pieces finally have a proper home, written out round by round.\n\n## Free patterns and PDF patterns",
  },
  {
    why: "the site's own pattern shop",
    find: "Some designs are sold as printable PDF patterns in my [Etsy shop](https://www.etsy.com/shop/CrochetByHind).",
    replace:
      "Some designs are sold as printable PDF patterns in [my pattern shop](/shop) and on [Etsy](https://www.etsy.com/shop/CrochetByHenouda).",
  },
  {
    why: "the new charts and diagrams",
    find: "- Beginner-friendly tutorials, from hook sizes to reading a pattern\n",
    replace:
      "- Beginner-friendly tutorials, from hook sizes to reading a pattern\n- Charts and diagrams: hook sizes, US and UK stitch names, granny square cardigan layouts\n",
  },
  {
    why: "the Facebook page",
    find: "share your finished projects on [Pinterest](https://www.pinterest.com/crochetbyhenouda/), or send me",
    replace:
      "share your finished projects on [Pinterest](https://www.pinterest.com/crochetbyhenouda/), follow along on [Facebook](https://www.facebook.com/crochetbyhenouda/), or send me",
  },
];

const { data: page, error } = await supabase.from("pages").select("slug, content").eq("slug", "about").maybeSingle();
if (error || !page) throw error ?? new Error("About page not found");
let content = page.content;
let changed = 0;
for (const c of changes) {
  if (content.includes(c.done ?? c.replace)) { console.log(`– already done: ${c.why}`); continue; }
  if (content.split(c.find).length - 1 !== 1) { console.log(`– skipped, text not found once: ${c.why}`); continue; }
  content = content.replace(c.find, c.replace);
  changed++;
  console.log(`  ${c.why}`);
}
if (changed && APPLY) {
  const { error: e } = await supabase.from("pages").update({ content, updated_at: new Date().toISOString() }).eq("slug", "about");
  if (e) throw e;
}
console.log(`\n${APPLY ? "Applied" : "Would apply"} ${changed} change(s).${APPLY ? "" : " Add --apply to write."}`);
