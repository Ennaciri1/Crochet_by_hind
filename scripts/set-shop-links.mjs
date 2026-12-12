#!/usr/bin/env node
/**
 * Sets the Fourthwall product link ("shop_url") on the posts listed in
 * docs/seo/fourthwall-links.json, so each post shows a "Buy the PDF" button.
 * The same field is editable per post in /admin → Posts → "Fourthwall product link".
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/set-shop-links.mjs
 *   Apply:                     node --env-file=.env.local scripts/set-shop-links.mjs --apply
 *
 * Needs supabase/add-shop-url.sql to have run once. A post that already has a
 * different link (set by hand in /admin) is left alone.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const links = JSON.parse(readFileSync(new URL("../docs/seo/fourthwall-links.json", import.meta.url), "utf8"));
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

let changed = 0;
for (const { slug, shop_url } of links) {
  const { data: post, error } = await supabase.from("posts").select("slug, status, shop_url").eq("slug", slug).maybeSingle();
  if (error) {
    if (/shop_url/.test(error.message)) {
      console.error("The posts table has no shop_url column yet: run supabase/add-shop-url.sql in Supabase → SQL Editor first.");
      process.exit(1);
    }
    console.log(`✖ ${slug}: ${error.message}`);
    continue;
  }
  if (!post) {
    console.log(`✖ ${slug}: not found`);
    continue;
  }
  if (post.shop_url === shop_url) {
    console.log(`– ${slug}: already linked`);
    continue;
  }
  if (post.shop_url) {
    console.log(`– ${slug}: skipped, already has another link (${post.shop_url})`);
    continue;
  }
  console.log(`  ${slug} [${post.status}] → ${shop_url}`);
  if (APPLY) {
    const { error: e } = await supabase.from("posts").update({ shop_url }).eq("slug", slug);
    if (e) {
      console.log(`✖ ${slug}: ${e.message}`);
      continue;
    }
  }
  changed++;
}
console.log(`\n${changed} post(s) ${APPLY ? "updated" : "would change — add --apply to save"}.`);
