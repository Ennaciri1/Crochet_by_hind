#!/usr/bin/env node
/**
 * Turns the article drafts in content/seo-drafts/*.md into an import file,
 * so they can be added to /admin as DRAFTS (never published) in one step:
 *
 *   node scripts/build-seo-drafts.mjs                        # writes import/seo-drafts.json
 *   npm run import:posts -- --file import/seo-drafts.json    # preview, writes nothing
 *   npm run import:posts -- --file import/seo-drafts.json --apply
 *
 * Each .md file starts with a ---json … --- block holding the post fields
 * (slug, title, seo_title, faq, …) followed by the article in Markdown. The
 * drafts are kept as Markdown in the repository so they can be read and
 * reviewed like any document before anything reaches the database.
 *
 * It also checks the things the editor cannot: title and description length,
 * internal links that point at posts which do not exist yet, and a duplicate
 * slug or title among the drafts.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const DIR = join(ROOT, "content", "seo-drafts");
const OUT = join(ROOT, "import", "seo-drafts.json");

const posts = [];
const problems = [];
for (const file of readdirSync(DIR).filter((f) => f.endsWith(".md")).sort()) {
  const raw = readFileSync(join(DIR, file), "utf8");
  const m = raw.match(/^---json\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) {
    problems.push(`${file}: missing the ---json header`);
    continue;
  }
  const meta = JSON.parse(m[1]);
  const post = { ...meta, content: m[2].trim(), status: "draft" };
  if (post.seo_title.length > 60) problems.push(`${file}: SEO title is ${post.seo_title.length} characters (max 60)`);
  if (post.seo_description.length > 160 || post.seo_description.length < 120)
    problems.push(`${file}: SEO description is ${post.seo_description.length} characters (aim for 120–160)`);
  posts.push(post);
}

for (const key of ["slug", "title", "seo_title"]) {
  const seen = new Set();
  for (const p of posts) {
    if (seen.has(p[key])) problems.push(`duplicate ${key}: ${p[key]}`);
    seen.add(p[key]);
  }
}

// Internal links must point at a live post or at another draft in this batch.
const base = process.env.SITE_URL || "https://www.crochethenouda.com";
const sitemap = await fetch(`${base}/sitemap.xml`).then((r) => r.text()).catch(() => "");
const live = new Set([...sitemap.matchAll(/<loc>[^<]*?(\/blog\/[^<#]+)<\/loc>/g)].map((x) => x[1]));
const drafts = new Set(posts.map((p) => `/blog/${p.slug}`));
for (const p of posts)
  for (const [, href] of p.content.matchAll(/\]\((\/blog\/[^)#\s]+)/g))
    if (!live.has(href) && !drafts.has(href)) problems.push(`${p.slug}: links to ${href}, which is not a published post`);

writeFileSync(OUT, JSON.stringify(posts, null, 2) + "\n");
console.log(`Wrote ${posts.length} drafts to import/seo-drafts.json`);
for (const p of posts) console.log(`  - /blog/${p.slug} (${p.content.split(/\s+/).length} words, ${p.category})`);
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  for (const x of problems) console.log(`  - ${x}`);
  if (!sitemap) console.log("  (the live sitemap could not be read, so every link was reported)");
  process.exit(1);
}
