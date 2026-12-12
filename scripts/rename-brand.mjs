#!/usr/bin/env node
/**
 * One-time brand rename, 12 December 2026: the site is now "Crochet by Henouda".
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/rename-brand.mjs
 *   Apply:                     node --env-file=.env.local scripts/rename-brand.mjs --apply
 *
 * Before this the same site appeared as "Crochet Henouda" (site name, pages,
 * post text) and "Crochet by Hind" (three SEO titles), which splits the brand
 * in Google's eyes. This rewrites the brand NAME only. Links and accounts keep
 * their real names on purpose: the Etsy shop URL (etsy.com/shop/CrochetByHind)
 * and the contact email are real addresses, and changing their text would break
 * them. The site name itself is changed in /admin → Settings, which also
 * refreshes every page at once.
 *
 * Safe to run twice: text already renamed is left alone.
 */
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const BRAND = "Crochet by Henouda";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be in .env.local.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

/** "Crochet Henouda" → brand (never touching "Crochet by Henouda"); "| Crochet by Hind" title suffix → brand. */
const rename = (text) =>
  typeof text === "string" ? text.replace(/(?<!by )Crochet Henouda/g, BRAND).replace(/\| Crochet by Hind\b/g, `| ${BRAND}`) : text;

let changes = 0;

const { data: posts, error } = await supabase.from("posts").select("id, slug, content, pattern, seo_title, seo_description, excerpt, cover_alt, faq");
if (error) throw error;
for (const post of posts) {
  const patch = {};
  for (const field of ["content", "pattern", "seo_title", "seo_description", "excerpt", "cover_alt"]) {
    const next = rename(post[field]);
    if (next !== post[field]) patch[field] = next;
  }
  // Compare text, not JSON: stored items may list "a" before "q", which is not a change.
  const faq = (post.faq || []).map((f) => ({ ...f, q: rename(f.q), a: rename(f.a) }));
  if (faq.some((f, i) => f.q !== post.faq[i].q || f.a !== post.faq[i].a)) patch.faq = faq;
  if (!Object.keys(patch).length) continue;
  console.log(`  post ${post.slug}: ${Object.keys(patch).join(", ")}`);
  if (patch.seo_title) console.log(`    title → ${patch.seo_title}`);
  if (APPLY) {
    const { error: e } = await supabase.from("posts").update(patch).eq("id", post.id);
    if (e) console.log(`✖ ${post.slug}: ${e.message}`);
  }
  changes++;
}

const { data: pages, error: pe } = await supabase.from("pages").select("slug, content");
if (pe) throw pe;
for (const page of pages) {
  const content = rename(page.content);
  if (content === page.content) continue;
  console.log(`  page ${page.slug}`);
  if (APPLY) {
    const { error: e } = await supabase.from("pages").update({ content }).eq("slug", page.slug);
    if (e) console.log(`✖ page ${page.slug}: ${e.message}`);
  }
  changes++;
}

console.log(`\n${changes} row(s) ${APPLY ? "updated" : "would change — add --apply to save"}. Then set the site name in /admin → Settings.`);
