#!/usr/bin/env node
/**
 * Puts pictures into the articles that had none: the visual guides drawn by
 * scripts/visual-guides/make.mjs (content/visual-guides/*.png), and, in the two
 * round-up articles, the cover photo of each project they recommend.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/add-visual-guides.mjs
 *   Apply:                     node --env-file=.env.local scripts/add-visual-guides.mjs --apply
 *
 * Why: AdSense refused the site twice for "low value content", and ten articles
 * had one picture or none. A crochet tutorial without a picture is thin for a
 * reader and looks thin to a reviewer.
 *
 * The list is docs/adsense/visual-guides.json. Each entry puts one picture
 * either just before a sentence or heading ("before") or just after a heading
 * ("after"). That text must appear exactly once in the post; if it has been
 * edited in /admin since, the entry is skipped rather than guessing. Running it
 * twice is safe: a picture already in the post is not added again. Each picture
 * gets a "#w=&h=" size hint so the page does not jump while it loads.
 * Needs SUPABASE_SERVICE_ROLE_KEY in .env.local, like the post importer.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const SITE = "https://www.crochethenouda.com";
const BUCKET = "images";
const entries = JSON.parse(readFileSync(new URL("../docs/adsense/visual-guides.json", import.meta.url), "utf8"));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be in .env.local.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

/** Pixel size from the first bytes of a PNG or JPEG (same rules as backfill-image-sizes.mjs). */
function imageSize(buf) {
  if (buf.length >= 24 && buf.readUInt32BE(0) === 0x89504e47) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) { i += 1; continue; }
      const m = buf[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return null;
}

const { data: posts, error } = await supabase.from("posts").select("slug, content, cover_url, cover_alt");
if (error) throw error;
const bySlug = new Map(posts.map((p) => [p.slug, p]));

/** Markdown for one entry, uploading the guide first when applying. */
async function pictureFor(entry, slug) {
  if (entry.file) {
    const bytes = readFileSync(new URL(`../content/visual-guides/${entry.file}`, import.meta.url));
    const { w, h } = imageSize(bytes);
    let src = `(upload:${entry.file})`;
    if (APPLY) {
      const path = `posts/${slug}/${Date.now()}-${entry.file}`;
      const { error: e } = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: "image/png", cacheControl: "31536000", upsert: false });
      if (e) throw new Error(`upload failed for ${entry.file}: ${e.message}`);
      src = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    }
    return { marker: entry.file, md: `![${entry.alt}](${src}#w=${w}&h=${h})` };
  }
  const project = bySlug.get(entry.coverOf);
  if (!project?.cover_url) throw new Error(`no cover for ${entry.coverOf}`);
  const full = project.cover_url.startsWith("/") ? SITE + project.cover_url : project.cover_url;
  const res = await fetch(full, { headers: { Range: "bytes=0-65535" } });
  const size = imageSize(Buffer.from(await res.arrayBuffer()));
  const hint = size ? `#w=${size.w}&h=${size.h}` : "";
  return { marker: project.cover_url, md: `![${project.cover_alt.replace(/[\[\]]/g, "")}](${project.cover_url}${hint})` };
}

const grouped = new Map();
for (const e of entries) grouped.set(e.slug, [...(grouped.get(e.slug) || []), e]);

let changedPosts = 0;
for (const [slug, list] of grouped) {
  const post = bySlug.get(slug);
  if (!post) { console.log(`✖ ${slug}: not found`); continue; }
  let content = post.content;
  let changed = 0;
  for (const e of list) {
    const anchor = e.before ?? e.after;
    const count = content.split(anchor).length - 1;
    if (count !== 1) { console.log(`– ${slug}: skipped, "${anchor.slice(0, 50)}" found ${count} times`); continue; }
    const marker = e.file ?? bySlug.get(e.coverOf)?.cover_url;
    // Already there: a guide's file name in the post, or the cover right under its heading.
    if (e.file ? content.includes(`-${e.file}`) : content.includes(`${anchor}\n\n![`) ) { console.log(`– ${slug}: already has ${marker.split("/").pop()}`); continue; }
    const { md } = await pictureFor(e, slug);
    content = e.before ? content.replace(anchor, `${md}\n\n${anchor}`) : content.replace(anchor, `${anchor}\n\n${md}`);
    changed++;
    console.log(`  ${slug}: ${e.file ? "guide " + e.file : "cover of " + e.coverOf}`);
  }
  if (!changed) continue;
  changedPosts++;
  if (APPLY) {
    const { error: e } = await supabase.from("posts").update({ content }).eq("slug", slug);
    if (e) { console.log(`✖ ${slug}: ${e.message}`); continue; }
  }
}
console.log(`\n${APPLY ? "Updated" : "Would update"} ${changedPosts} post(s).${APPLY ? " Pages refresh within 5 minutes." : " Add --apply to write."}`);
