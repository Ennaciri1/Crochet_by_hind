#!/usr/bin/env node
/**
 * One-time update of the Terms and Disclaimer pages, 13 December 2026.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/update-legal-pages-shop.mjs
 *   Apply:                     node --env-file=.env.local scripts/update-legal-pages-shop.mjs --apply
 *
 * Why: both pages said PDF patterns are sold only on Etsy, but most of them are
 * now sold in the site's own pattern shop (/shop, checkout run by Fourthwall).
 * Legal pages that contradict the rest of the site are one of the things an
 * AdSense reviewer reads. The same text is in the fallback of lib/pages.ts.
 *
 * Each change replaces one exact sentence. If the page was edited in /admin
 * since and the sentence is gone, that change is skipped. Safe to run twice.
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

const ETSY = "https://www.etsy.com/shop/CrochetByHenouda";
const changes = [
  {
    slug: "terms",
    find: `PDF patterns are sold through [Etsy](${ETSY}). Etsy's terms and refund policies apply to those purchases.`,
    replace: `PDF patterns are sold in [our pattern shop](/shop), where checkout is handled by Fourthwall, and on [Etsy](${ETSY}). The terms and refund policy of the store you buy from apply to that purchase.`,
  },
  {
    slug: "disclaimer",
    find: `Some links point to our own [Etsy shop](${ETSY}), where we sell ad-free PDF versions of our patterns.`,
    replace: `Some links point to our own [pattern shop](/shop) and [Etsy shop](${ETSY}), where we sell ad-free PDF versions of our patterns.`,
  },
];

let changed = 0;
for (const c of changes) {
  const { data: page, error } = await supabase.from("pages").select("content").eq("slug", c.slug).maybeSingle();
  if (error || !page) throw error ?? new Error(`${c.slug} page not found`);
  if (page.content.includes(c.replace)) { console.log(`– already done: ${c.slug}`); continue; }
  if (page.content.split(c.find).length - 1 !== 1) { console.log(`– skipped, text not found once: ${c.slug}`); continue; }
  changed++;
  console.log(`  ${c.slug}: names the pattern shop next to Etsy`);
  if (APPLY) {
    const { error: e } = await supabase
      .from("pages")
      .update({ content: page.content.replace(c.find, c.replace), updated_at: new Date().toISOString() })
      .eq("slug", c.slug);
    if (e) throw e;
  }
}
console.log(`\n${APPLY ? "Applied" : "Would apply"} ${changed} change(s).${APPLY ? " Pages refresh within 5 minutes." : " Add --apply to write."}`);
