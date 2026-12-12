#!/usr/bin/env node
/**
 * Applies the reviewed SEO title / description / tag changes in
 * docs/seo/metadata-updates.json to published posts.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/apply-seo-metadata.mjs
 *   Apply:                     node --env-file=.env.local scripts/apply-seo-metadata.mjs --apply
 *
 * Each entry says what the post should look like now ("expect") and what to
 * set. If the owner has already edited that post in /admin, "expect" no longer
 * matches and the entry is skipped rather than overwriting that edit. Running
 * it twice is safe: entries already applied are reported and skipped.
 *
 * Needs SUPABASE_SERVICE_ROLE_KEY in .env.local, like the post importer. The
 * same edits can be made by hand in /admin → Posts → SEO instead.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const FIELDS = ["seo_title", "seo_description", "tags"];
const updates = JSON.parse(readFileSync(new URL("../docs/seo/metadata-updates.json", import.meta.url), "utf8"));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be in .env.local.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

let changed = 0;
for (const u of updates) {
  const { data: post, error } = await supabase.from("posts").select(["slug", ...FIELDS].join(",")).eq("slug", u.slug).maybeSingle();
  if (error || !post) {
    console.log(`✖ ${u.slug}: not found`);
    continue;
  }
  const patch = Object.fromEntries(Object.entries(u.set).filter(([k]) => FIELDS.includes(k)));
  if (Object.entries(patch).every(([k, v]) => same(post[k], v))) {
    console.log(`– ${u.slug}: already up to date`);
    continue;
  }
  const drift = Object.entries(u.expect ?? {}).filter(([k, v]) => !same(post[k], v));
  if (drift.length) {
    console.log(`– ${u.slug}: skipped, edited since the proposal (${drift.map(([k]) => k).join(", ")})`);
    continue;
  }
  for (const [k, v] of Object.entries(patch)) console.log(`  ${u.slug}.${k}\n    was: ${JSON.stringify(post[k])}\n    now: ${JSON.stringify(v)}`);
  if (APPLY) {
    const { error: e } = await supabase.from("posts").update(patch).eq("slug", u.slug);
    if (e) {
      console.log(`✖ ${u.slug}: ${e.message}`);
      continue;
    }
  }
  changed++;
}
console.log(`\n${changed} post(s) ${APPLY ? "updated" : "would change — add --apply to save"}.`);
