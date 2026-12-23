// Schedules the four free tutorials written for the AdSense "low value content" refusal of December 2026:
// yarn weight chart, blocking granny squares, common crochet mistakes and amigurumi for beginners.
// They go out one a week on Fridays (8:00 New York), between the Tuesday PDF previews, so the site keeps a
// steady rhythm and most new posts are free and useful rather than sales pages.
//
// Each draft lives in content/seo-drafts/<slug>.md (a ---json header, then the Markdown). Its pictures come
// from content/visual-guides/ (drawn by scripts/visual-guides/make-free-tutorials.mjs). The post is saved as
// "published" with a future date, so it stays hidden until that Friday, then appears by itself.
//
// Dry run (default) checks lengths, pictures and links and prints the plan:
//   node --env-file=.env.local scripts/schedule-free-tutorials.mjs
// Upload the pictures and create the scheduled posts:
//   node --env-file=.env.local scripts/schedule-free-tutorials.mjs --apply
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const apply = process.argv.includes("--apply");
const root = fileURLToPath(new URL("..", import.meta.url));
const SLUGS = ["yarn-weight-chart", "how-to-block-granny-squares", "common-crochet-mistakes", "amigurumi-for-beginners"];
const guides = join(root, "content/visual-guides");

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

// Every post that exists (live or scheduled), with its date, so a link is only allowed to a post that will be
// public by the time the linking post goes out.
const { data: existing, error: readError } = await supabase.from("posts").select("slug,status,published_at");
if (readError) throw readError;
const publicAt = new Map(existing.filter((p) => p.status === "published").map((p) => [p.slug, p.published_at]));

const drafts = SLUGS.map((slug) => {
  const raw = readFileSync(join(root, "content/seo-drafts", `${slug}.md`), "utf8");
  const m = raw.match(/^---json\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${slug}.md: missing the ---json header`);
  return { meta: JSON.parse(m[1]), content: m[2].trim() };
});
for (const d of drafts) publicAt.set(d.meta.slug, publicAt.get(d.meta.slug) ?? d.meta.publish_at);

const problems = [];
for (const { meta, content } of drafts) {
  if (meta.seo_title.length < 30 || meta.seo_title.length > 65) problems.push(`${meta.slug}: SEO title ${meta.seo_title.length} chars`);
  if (meta.seo_description.length < 70 || meta.seo_description.length > 160) problems.push(`${meta.slug}: description ${meta.seo_description.length} chars`);
  if (new Date(meta.publish_at) <= new Date()) problems.push(`${meta.slug}: publish date is not in the future`);
  for (const [, target] of content.matchAll(/\]\(\/blog\/([a-z0-9-]+)\)/g)) {
    const when = publicAt.get(target);
    if (!when) problems.push(`${meta.slug}: links to /blog/${target}, which does not exist`);
    else if (new Date(when) > new Date(meta.publish_at)) problems.push(`${meta.slug}: links to /blog/${target}, which is only public from ${when}`);
  }
}
if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join("\n"));
  process.exit(1);
}

async function upload(path, file) {
  const bytes = readFileSync(file);
  const { width, height } = await sharp(bytes).metadata();
  if (!apply) return { url: `(upload) ${path}`, width, height };
  const { error } = await supabase.storage.from("images").upload(path, bytes, {
    contentType: "image/png", cacheControl: "31536000", upsert: false,
  });
  if (error && !/already exists|duplicate/i.test(error.message)) throw error;
  return { url: supabase.storage.from("images").getPublicUrl(path).data.publicUrl, width, height };
}

for (const { meta, content: body } of drafts) {
  const { slug, cover, publish_at: publishAt, ...fields } = meta;
  if (existing.some((p) => p.slug === slug)) { console.log(`skip  ${slug}: already exists`); continue; }

  let content = body;
  const pictures = [...content.matchAll(/\]\(\/images\/visual-guides\/([a-z0-9-]+\.png)\)/g)].map((m) => m[1]);
  for (const name of pictures) {
    const img = await upload(`posts/${slug}/${name}`, join(guides, name));
    content = content.replace(`](/images/visual-guides/${name})`, `](${img.url}#w=${img.width}&h=${img.height})`);
  }
  const leftover = content.match(/\]\(\/images\/[^)]+\)/);
  if (leftover) throw new Error(`${slug}: picture without a file: ${leftover[0]}`);
  const coverImg = await upload(`posts/${slug}/${cover}`, join(guides, cover));

  const payload = {
    slug, ...fields, content, cover_url: coverImg.url, pattern: "", etsy_url: "",
    status: "published", published_at: publishAt,
  };
  if (!apply) {
    const words = content.replace(/!\[[^\]]*\]\([^)]*\)/g, "").split(/\s+/).filter(Boolean).length;
    console.log(`plan  ${slug.padEnd(30)} ${publishAt}  ${words} words, ${pictures.length + 1} pictures, ${fields.faq.length} FAQ`);
    continue;
  }
  const { data, error } = await supabase.from("posts").insert(payload).select("slug,published_at").single();
  if (error) throw error;
  console.log(`scheduled /blog/${data.slug} for ${data.published_at}`);
}
if (!apply) console.log("\nDry run only. Add --apply to upload the pictures and schedule the posts.");
