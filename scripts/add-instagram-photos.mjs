#!/usr/bin/env node
/**
 * Puts Henouda's own photos from Instagram (@crochet_henouda) into the blog,
 * 13 December 2026.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/add-instagram-photos.mjs
 *   Apply:                     node --env-file=.env.local scripts/add-instagram-photos.mjs --apply
 *
 * Why: AdSense refused the site for "low value content", and most pictures on
 * the blog are illustrations. Only photos from her 2023 Instagram posts were
 * taken: several of her 2026 posts carry Instagram's own "AI content" label
 * (the pumpkin coasters, the mesh hats), so they are not used as real photos.
 *
 * The photos were copied into the site's storage (images bucket) beforehand:
 *   - jack-o'-lantern top, two photos from her 15 Oct 2023 post (made with candles_by_zogha)
 *   - sunflower granny square bag, her 2023 "Sunflower granny square bag" post
 *   - a 2×2 collage for the About page: the top, the sunflower bag, a square bag and a striped top
 *
 * Each change replaces one exact piece of text; if it was edited in /admin since,
 * that change is skipped. Safe to run twice.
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
const S = `${url}/storage/v1/object/public/images`;

const TOP = `${S}/posts/jack-o-lantern-crochet-crop-top/1797182367278-henouda-jack-o-lantern-top-2023.jpg`;
const TOP_CLOSE = `${S}/posts/jack-o-lantern-crochet-crop-top/1797182367278-henouda-jack-o-lantern-top-stitches.jpg`;
const SUN_BAG = `${S}/posts/sunflower-granny-square-crochet-cardigan/1797182367278-henouda-sunflower-granny-square-bag-2023.jpg`;
const PIECES = `${S}/pages/about/1797182367278-henouda-pieces-2023.jpg`;

const posts = [
  {
    slug: "jack-o-lantern-crochet-crop-top",
    cover: {
      url: TOP,
      alt: "Henouda's own jack-o'-lantern crochet top, orange and cream cups with a black face, on a mirror tray between crochet pumpkins and candles",
    },
    changes: [
      {
        // The cover is already the full photo of her top, so the article shows the close-up.
        why: "close-up of her 2023 top under the intro",
        find: "is in my [Etsy shop](https://www.etsy.com/listing/4604539933/jack-o-lantern-crochet-crop-top-pattern).\n\n",
        replace: `is in my [Etsy shop](https://www.etsy.com/listing/4604539933/jack-o-lantern-crochet-crop-top-pattern).\n\n![Close-up of Henouda's own jack-o'-lantern crochet top: rows of single crochet in orange and cream cotton with the black eyes sewn on](${TOP_CLOSE}#w=1440&h=1800 "The original top I crocheted in 2023, up close: firm rows of single crochet, with the face sewn on afterwards")\n\n`,
      },
    ],
  },
  {
    slug: "sunflower-granny-square-crochet-cardigan",
    changes: [
      {
        why: "her 2023 sunflower square bag",
        find: "\n\n## What You Need\n",
        replace: `\n\n![Henouda's sunflower granny square crochet bag in white, yellow and black with long yellow straps, on a wooden floor](${SUN_BAG}#w=1440&h=1800 "A sunflower granny square bag I crocheted in 2023, with a similar puff-petal sunflower square")\n\n## What You Need\n`,
      },
    ],
  },
];

const aboutChanges = [
  {
    why: "photos of her pieces",
    find: "written out round by round.\n\n",
    replace: `written out round by round.\n\n![Four crochet pieces by Henouda from 2023: a jack-o'-lantern top, a sunflower granny square bag, a black and yellow square bag and a striped halter top](${PIECES}#w=1200&h=1500 "A few of my pieces from 2023, as they appeared on Instagram")\n\n`,
  },
];

function applyChanges(label, content, changes) {
  let changed = 0;
  for (const c of changes) {
    if (content.includes(c.replace)) { console.log(`– ${label}: already done, ${c.why}`); continue; }
    if (content.split(c.find).length - 1 !== 1) { console.log(`– ${label}: skipped, text not found once, ${c.why}`); continue; }
    content = content.replace(c.find, c.replace);
    changed++;
    console.log(`  ${label}: ${c.why}`);
  }
  return { content, changed };
}

for (const p of posts) {
  const { data: post, error } = await supabase.from("posts").select("content, cover_url").eq("slug", p.slug).single();
  if (error) throw error;
  const { content, changed } = applyChanges(p.slug, post.content, p.changes);
  const patch = changed ? { content } : {};
  if (p.cover && post.cover_url !== p.cover.url) {
    Object.assign(patch, { cover_url: p.cover.url, cover_alt: p.cover.alt });
    console.log(`  ${p.slug}: cover → her own photo`);
  }
  if (APPLY && Object.keys(patch).length) {
    const { error: e } = await supabase.from("posts").update(patch).eq("slug", p.slug);
    if (e) throw e;
  }
}

const { data: about, error } = await supabase.from("pages").select("content").eq("slug", "about").single();
if (error) throw error;
const { content, changed } = applyChanges("about", about.content, aboutChanges);
if (APPLY && changed) {
  const { error: e } = await supabase.from("pages").update({ content, updated_at: new Date().toISOString() }).eq("slug", "about");
  if (e) throw e;
}
console.log(APPLY ? "\nApplied. Pages refresh within 5 minutes." : "\nPreview only. Add --apply to write.");
