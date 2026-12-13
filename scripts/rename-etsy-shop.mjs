#!/usr/bin/env node
/**
 * The Etsy shop was renamed from CrochetByHind to CrochetByHenouda (seen on
 * 13 December 2026: the old address now redirects to the new one). This points
 * every shop link on the site at the new address.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/rename-etsy-shop.mjs
 *   Apply:                     node --env-file=.env.local scripts/rename-etsy-shop.mjs --apply
 *
 * Why: the old links still work through Etsy's redirect, but the shop link in
 * the site settings is also what Google reads as the brand's official Etsy
 * profile, and it should be the real address. Only the shop address changes;
 * listing links (etsy.com/listing/…) stay as they are. Safe to run twice.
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

const OLD = /etsy\.com\/shop\/CrochetByHind\b/g;
const NEW = "etsy.com/shop/CrochetByHenouda";
const swap = (v) => (typeof v === "string" ? v.replace(OLD, NEW) : v);

let changes = 0;
const { data: posts, error } = await supabase.from("posts").select("id, slug, content, pattern, excerpt, etsy_url, faq");
if (error) throw error;
for (const post of posts) {
  const patch = {};
  for (const field of ["content", "pattern", "excerpt", "etsy_url"]) {
    if (swap(post[field]) !== post[field]) patch[field] = swap(post[field]);
  }
  const faq = JSON.parse(JSON.stringify(post.faq ?? []).replace(OLD, NEW));
  if (JSON.stringify(faq) !== JSON.stringify(post.faq ?? [])) patch.faq = faq;
  if (!Object.keys(patch).length) continue;
  changes++;
  console.log(`  post ${post.slug}: ${Object.keys(patch).join(", ")}`);
  if (APPLY) {
    const { error: e } = await supabase.from("posts").update(patch).eq("id", post.id);
    if (e) throw e;
  }
}

const { data: pages, error: pagesError } = await supabase.from("pages").select("slug, content");
if (pagesError) throw pagesError;
for (const page of pages) {
  if (swap(page.content) === page.content) continue;
  changes++;
  console.log(`  page ${page.slug}`);
  if (APPLY) {
    const { error: e } = await supabase.from("pages").update({ content: swap(page.content), updated_at: new Date().toISOString() }).eq("slug", page.slug);
    if (e) throw e;
  }
}

const { data: settings, error: settingsError } = await supabase.from("settings").select("etsy_url").eq("id", 1).single();
if (settingsError) throw settingsError;
if (OLD.test(settings.etsy_url)) {
  OLD.lastIndex = 0;
  changes++;
  console.log(`  settings: ${settings.etsy_url} → https://www.${NEW}`);
  if (APPLY) {
    const { error: e } = await supabase.from("settings").update({ etsy_url: `https://www.${NEW}` }).eq("id", 1);
    if (e) throw e;
  }
}

console.log(`\n${APPLY ? "Changed" : "Would change"} ${changes} row(s).${APPLY ? " Pages refresh within 5 minutes." : " Add --apply to write."}`);
