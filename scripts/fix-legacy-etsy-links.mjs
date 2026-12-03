// One-time correction of legacy Etsy shop links in published articles.
// Dry run: node --env-file=.env.local scripts/fix-legacy-etsy-links.mjs
// Apply:   node --env-file=.env.local scripts/fix-legacy-etsy-links.mjs --apply
import { writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const oldShop = "https://www.etsy.com/shop/CrochetByHenouda";
const shop = "https://www.etsy.com/shop/CrochetByHind";
const firSeoTitle = "Fir Tree Garland Crochet Project Preview";
const firExcerpt = "A project preview for textured crochet fir trees on jute twine: materials, photos and a garland-length planner. Full stitch instructions are not on this page.";
const slugs = [
  "crochet-bucket-hat-ideas",
  "spiral-christmas-tree-ornament-free-crochet-pattern",
  "fir-tree-garland-crochet-pattern",
];

function replaceOnce(value, before, after, slug) {
  const index = value.indexOf(before);
  if (index < 0 || value.indexOf(before, index + before.length) >= 0) {
    throw new Error(`Expected one copy of editorial text in ${slug}`);
  }
  return value.slice(0, index) + after + value.slice(index + before.length);
}

const apply = process.argv.includes("--apply");
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const { data: posts, error } = await supabase.from("posts")
  .select("id, slug, status, content, etsy_url, excerpt, seo_title, seo_description, updated_at")
  .in("slug", slugs);
if (error) throw error;
if (posts.length !== slugs.length) throw new Error(`Expected ${slugs.length} posts, found ${posts.length}`);

const updates = posts.map((post) => {
  if (post.status !== "published") throw new Error(`Unexpected post state: ${post.slug}`);
  const linksFixed = post.etsy_url === shop && !post.content.includes(oldShop);
  const firMetadataFixed = post.slug !== "fir-tree-garland-crochet-pattern" ||
    (post.seo_title === firSeoTitle && post.excerpt === firExcerpt);
  if (linksFixed && firMetadataFixed) return { post, skipped: true };
  if (!linksFixed && (post.etsy_url !== oldShop || !post.content.includes(oldShop))) {
    throw new Error(`Unexpected old shop link state: ${post.slug}`);
  }
  let content = linksFixed ? post.content : post.content.replaceAll(oldShop, shop);
  let seo_description = post.seo_description;
  if (post.slug === "fir-tree-garland-crochet-pattern") {
    if (!linksFixed) {
      content = replaceOnce(
        content,
        `The Fir Tree Garland pattern is available as a printable PDF in my [Etsy shop](${shop}).`,
        `This is a project preview: the row-by-row tree instructions are not included on this page. [Browse my Etsy shop](${shop}) for printable patterns and current availability of this design.`,
        post.slug,
      );
      content = replaceOnce(
        content,
        `The [PDF pattern](${shop}) walks you through every stage with a photo`,
        "The printable PDF walks you through every stage with a photo",
        post.slug,
      );
      content = replaceOnce(content, "## Get the Pattern", "## Check the printable pattern", post.slug);
      content = replaceOnce(
        content,
        `👉 [Get the Fir Tree Garland pattern on Etsy](${shop})`,
        `👉 [Check the Etsy shop for current availability](${shop})`,
        post.slug,
      );
    }
    seo_description = "Project preview for textured crochet fir trees with cream stars on jute twine. Materials, garland planning and design photos; full stitch instructions are not on this page.";
  }
  return { post, skipped: false, content, seo_description,
    seo_title: post.slug === "fir-tree-garland-crochet-pattern" ? firSeoTitle : post.seo_title,
    excerpt: post.slug === "fir-tree-garland-crochet-pattern" ? firExcerpt : post.excerpt };
});

for (const { post, skipped } of updates) console.log(`${skipped ? "Already fixed" : apply ? "Fixing" : "Would fix"}: ${post.slug}`);
if (!apply) process.exit(0);

const backup = `/tmp/crochet-etsy-links-before-${new Date().toISOString().replaceAll(":", "-")}.json`;
writeFileSync(backup, JSON.stringify(posts, null, 2), { mode: 0o600 });
console.log(`Backup: ${backup}`);

for (const { post, skipped, content, seo_description, seo_title, excerpt } of updates) {
  if (skipped) continue;
  const { data: changed, error: updateError } = await supabase.from("posts")
    .update({ content, etsy_url: shop, excerpt, seo_title, seo_description, updated_at: new Date().toISOString() })
    .eq("id", post.id)
    .eq("updated_at", post.updated_at)
    .select("id");
  if (updateError) throw new Error(`${post.slug}: ${updateError.message}`);
  if (changed?.length !== 1) throw new Error(`${post.slug}: post changed during update; see backup`);
}
