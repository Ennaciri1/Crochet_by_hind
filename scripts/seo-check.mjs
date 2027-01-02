#!/usr/bin/env node
/**
 * SEO health check: crawls the site the way Google does and lists what needs fixing.
 *
 *   npm run seo:check                                  # the live site
 *   npm run seo:check -- --base http://localhost:3000  # a local `npm run dev` / `npm start`
 *   npm run seo:check -- --json report.json            # also save the full results
 *
 * It reads /sitemap.xml, opens every page in it and checks, for each one:
 *   - it answers 200 and its canonical link points at itself
 *   - one <h1>, a title of 30–65 characters and a description of 70–160
 *   - every structured-data block (JSON-LD) is valid JSON, with dateModified never before datePublished
 *   - every <img> has an alt attribute
 *   - every internal link works (links outside the sitemap are fetched once)
 * and across the whole site:
 *   - no two pages share a title or a description (they would compete in Google)
 *   - no page in the sitemap is an orphan that nothing else links to
 *   - a post that says "free" in its title actually contains a free pattern
 *   - every retired post address in lib/retired-posts.json redirects to a live page
 *
 * Errors are things Google penalises or visitors hit (404s, broken redirects,
 * duplicate titles); warnings are worth fixing when you next edit that page.
 * It only reads public pages, needs no keys, and changes nothing. Exit code 1
 * when there is at least one error, so it can gate a deploy.
 */
import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const BASE = flag("base", "https://www.crochethenouda.com").replace(/\/$/, "");
const JSON_OUT = flag("json", "");
const CONCURRENCY = 4;
const TIMEOUT_MS = 20000;

const issues = []; // { level: "error" | "warn", page, message }
const add = (level, page, message) => issues.push({ level, page, message });

async function get(path, redirect = "follow") {
  const url = path.startsWith("http") ? path : BASE + path;
  try {
    const res = await fetch(url, { redirect, signal: AbortSignal.timeout(TIMEOUT_MS), headers: { "user-agent": "seo-check (site owner)" } });
    const text = redirect === "manual" ? "" : await res.text();
    return { status: res.status, location: res.headers.get("location"), text };
  } catch (e) {
    return { status: 0, location: null, text: "", error: e.message };
  }
}

async function pool(items, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const first = (re, s) => decode((s.match(re) || [])[1] || "").trim();
const toPath = (url) => {
  const u = new URL(url, BASE);
  return u.pathname.replace(/\/$/, "") || "/";
};

function inspect(path, html) {
  const title = first(/<title>([^<]*)<\/title>/, html);
  const description = first(/<meta name="description" content="([^"]*)"/, html);
  const canonical = first(/<link rel="canonical" href="([^"]*)"/, html);
  const robots = first(/<meta name="robots" content="([^"]*)"/, html);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const imgsNoAlt = [...html.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\balt="/.test(m[0])).length;
  const links = new Set(
    [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)]
      .map((m) => decode(m[1]))
      .filter((h) => h.startsWith("/") && !h.startsWith("//"))
      .map((h) => toPath(h.split("#")[0].split("?")[0] || "/")),
  );
  const hasFreePattern = /id="pattern"/.test(html);

  if (!title) add("error", path, "no <title>");
  else if (title.length < 30 || title.length > 65) add("warn", path, `title is ${title.length} characters (aim for 30–65): "${title}"`);
  if (!description) add("error", path, "no meta description");
  else if (description.length < 70 || description.length > 160)
    add("warn", path, `description is ${description.length} characters (aim for 70–160)`);
  if (!canonical) add("error", path, "no canonical link");
  else if (toPath(canonical) !== path) add("error", path, `canonical points elsewhere: ${canonical}`);
  if (/noindex/.test(robots)) add("error", path, "listed in the sitemap but marked noindex");
  if (h1 !== 1) add("warn", path, `${h1} <h1> headings (expected 1)`);
  // A dateModified earlier than datePublished is a contradiction Google reports
  // (it happened to every post scheduled ahead). Nested items are checked too.
  const datesInOrder = (node) => {
    if (!node || typeof node !== "object") return true;
    if (node.datePublished && node.dateModified && Date.parse(node.dateModified) < Date.parse(node.datePublished)) return false;
    return Object.values(node).every(datesInOrder);
  };
  for (const block of ld) {
    try {
      if (!datesInOrder(JSON.parse(block))) add("error", path, "JSON-LD dateModified is earlier than datePublished");
    } catch {
      add("error", path, "invalid JSON-LD block");
    }
  }
  if (imgsNoAlt) add("warn", path, `${imgsNoAlt} image(s) without an alt attribute`);
  if (path.startsWith("/blog/") && /\bfree\b.*\bpattern\b/i.test(title) && !hasFreePattern && !/\bpatterns\b/i.test(title))
    add("warn", path, `title says "free" but the page has no free pattern section — check it is not a paid PDF`);

  return { path, title, description, links };
}

// ---------- 1. Sitemap ----------
const sitemap = await get("/sitemap.xml");
if (sitemap.status !== 200) {
  console.error(`Could not read ${BASE}/sitemap.xml (status ${sitemap.status} ${sitemap.error ?? ""})`);
  process.exit(1);
}
const pages = [...new Set([...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => !/\.(jpe?g|png|webp|gif|avif)(#|$)/i.test(u)).map(toPath))];
console.log(`Checking ${pages.length} pages from ${BASE}/sitemap.xml …`);

// ---------- 2. Every page ----------
const results = (
  await pool(pages, async (path) => {
    const res = await get(path);
    if (res.status !== 200) {
      add("error", path, `in the sitemap but answers ${res.status || res.error}`);
      return null;
    }
    return inspect(path, res.text);
  })
).filter(Boolean);

// ---------- 3. Duplicates ----------
for (const field of ["title", "description"]) {
  const seen = new Map();
  for (const r of results) if (r[field]) seen.set(r[field], [...(seen.get(r[field]) || []), r.path]);
  for (const [value, paths] of seen)
    if (paths.length > 1) add("error", paths.join(" + "), `same ${field} on ${paths.length} pages: "${value.slice(0, 80)}"`);
}

// ---------- 4. Internal links: broken + orphans ----------
const known = new Set(pages);
const inbound = new Map(pages.map((p) => [p, 0]));
const external = new Map(); // path → pages linking to it
for (const r of results)
  for (const link of r.links) {
    if (link === r.path) continue;
    if (inbound.has(link)) inbound.set(link, inbound.get(link) + 1);
    else if (!known.has(link)) external.set(link, [...(external.get(link) || []), r.path]);
  }
const skip = (p) => /^\/(admin|api|_next|search|feed\.xml|blog\/page\/|category\/[^/]+\/page\/)/.test(p);
await pool(
  [...external.keys()].filter((p) => !skip(p)),
  async (link) => {
    const res = await get(link, "manual");
    const from = external.get(link);
    if (res.status >= 400 || res.status === 0)
      add("error", from.slice(0, 3).join(", "), `broken internal link ${link} (${res.status || res.error})`);
    else if (res.status >= 300) add("warn", from.slice(0, 3).join(", "), `internal link ${link} redirects to ${res.location} — link to the final address`);
  },
);
for (const [path, count] of inbound) if (count === 0 && path !== "/") add("warn", path, "orphan: no other page links here");

// ---------- 5. Retired post addresses ----------
const retired = JSON.parse(readFileSync(new URL("../lib/retired-posts.json", import.meta.url), "utf8"));
await pool(Object.entries(retired), async ([slug, target]) => {
  const path = `/blog/${slug}`;
  const res = await get(path, "manual");
  if (res.status === 200) return; // published again: the redirect stays dormant, which is intended
  if (![301, 307, 308].includes(res.status)) return add("error", path, `retired post answers ${res.status || res.error} instead of redirecting to ${target}`);
  const dest = await get(target);
  if (dest.status !== 200) add("error", path, `redirect target ${target} answers ${dest.status}`);
});

// ---------- Report ----------
const errors = issues.filter((i) => i.level === "error");
const warns = issues.filter((i) => i.level === "warn");
const print = (list, label) => {
  if (!list.length) return;
  console.log(`\n${label} (${list.length})`);
  for (const i of list) console.log(`  - ${i.page}: ${i.message}`);
};
print(errors, "ERRORS");
print(warns, "Warnings");
console.log(`\n${results.length}/${pages.length} pages read · ${external.size} links outside the sitemap checked · ${errors.length} errors · ${warns.length} warnings`);
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify({ base: BASE, checkedAt: new Date().toISOString(), pages: results.map(({ links, ...r }) => ({ ...r, links: links.size })), issues }, null, 2));
process.exit(errors.length ? 1 : 0);
