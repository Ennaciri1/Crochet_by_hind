#!/usr/bin/env node
/**
 * Adds the reviewed internal links in docs/seo/internal-links.json to the
 * article text of published posts, so older posts point readers (and Google)
 * at newer, related articles.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/add-internal-links.mjs
 *   Apply:                     node --env-file=.env.local scripts/add-internal-links.mjs --apply
 *
 * Each entry replaces one exact sentence with the same sentence plus a link.
 * The sentence must appear exactly once in the post; if it has been edited in
 * /admin since, the entry is skipped rather than guessing. Running it again is
 * safe: an entry whose new text is already there is reported and skipped.
 * Needs SUPABASE_SERVICE_ROLE_KEY in .env.local, like the post importer.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
// Another list: node --env-file=.env.local scripts/add-internal-links.mjs docs/seo/fourthwall-content-links.json
const listFile = process.argv.slice(2).find((a) => a.endsWith(".json")) ?? "docs/seo/internal-links.json";
const entries = JSON.parse(readFileSync(new URL(`../${listFile}`, import.meta.url), "utf8"));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be in .env.local.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

// Group by post so each post is read and written once.
const bySlug = new Map();
for (const e of entries) bySlug.set(e.slug, [...(bySlug.get(e.slug) || []), e]);

let changedPosts = 0;
for (const [slug, list] of bySlug) {
  const { data: post, error } = await supabase.from("posts").select("slug, status, content").eq("slug", slug).maybeSingle();
  if (error || !post) {
    console.log(`✖ ${slug}: not found`);
    continue;
  }
  let content = post.content;
  let changed = 0;
  for (const e of list) {
    if (content.includes(e.replace)) {
      console.log(`– ${slug}: already linked (${e.why})`);
      continue;
    }
    const count = content.split(e.find).length - 1;
    if (count !== 1) {
      console.log(`– ${slug}: skipped, sentence found ${count} times (${e.why})`);
      continue;
    }
    content = content.replace(e.find, e.replace);
    changed++;
    console.log(`  ${slug}: ${e.why}`);
  }
  if (!changed) continue;
  if (APPLY) {
    const { error: e } = await supabase.from("posts").update({ content }).eq("slug", slug);
    if (e) {
      console.log(`✖ ${slug}: ${e.message}`);
      continue;
    }
  }
  changedPosts++;
}
console.log(`\n${changedPosts} post(s) ${APPLY ? "updated" : "would change — add --apply to save"}.`);
