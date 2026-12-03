// Publish the curated Christmas guide after its three images are live.
// Run: node --env-file=.env.local scripts/publish-christmas-crochet-roundup.mjs
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const slug = "free-christmas-crochet-patterns-ornaments-gifts";
const images = [
  "/images/christmas-crochet-roundup/holiday-ornament-collection-v2.jpg",
  "/images/christmas-crochet-roundup/yarn-and-tools.jpg",
  "/images/christmas-crochet-roundup/crochet-gift-toppers.jpg",
];
const content = readFileSync(join(root, "content/roundups/free-christmas-crochet-patterns.md"), "utf8").trim();
if (!images.slice(1).every((image) => content.includes(image))) {
  throw new Error("A generated image is missing from the article.");
}
if (!content.includes("generated styling illustrations") || !content.includes("original designer")) {
  throw new Error("Image disclosure or designer attribution is missing.");
}
for (const image of images) {
  const response = await fetch(`https://www.crochethenouda.com${image}`, { method: "HEAD", cache: "no-store" });
  if (!response.ok) throw new Error(`Image not live: ${image} (${response.status})`);
}

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const { data: existing, error: readError } = await supabase.from("posts").select("id").eq("slug", slug).maybeSingle();
if (readError) throw readError;
if (existing) throw new Error(`A post already uses /blog/${slug}; refusing to overwrite it.`);

const now = new Date().toISOString();
const { data: published, error: writeError } = await supabase.from("posts").insert({
  slug,
  title: "6 Free Christmas Crochet Patterns for Ornaments and Small Gifts",
  excerpt: "Choose from six free Christmas crochet patterns: two trees, a star, snowflake, mini stocking and baby reindeer, with practical project notes and credited links.",
  content,
  cover_url: images[0],
  cover_alt: "Generated illustration of crochet trees, a snowflake, stocking and reindeer on a Christmas craft table",
  category: "tutorials",
  tags: [
    "free christmas crochet patterns",
    "christmas crochet ornaments",
    "crochet tree ornament",
    "crochet snowflake",
    "mini stocking crochet",
    "christmas crochet gifts",
  ],
  difficulty: null,
  yarn: "Varies by linked pattern",
  hook: "Varies by linked pattern",
  gauge: "Follow the individual pattern",
  finished_size: "Varies by project",
  time_estimate: "",
  materials: [],
  abbreviations: "",
  pattern: "",
  faq: [
    {
      q: "Are all six Christmas crochet patterns free?",
      a: "Yes. Each linked designer provides the complete pattern free on the web. Some offer a separate optional paid printable PDF.",
    },
    {
      q: "Which project should a beginner make first?",
      a: "The flat granny stitch tree is a good first ornament if you know chains and double crochet. It has the complete free instructions and 16 photo steps on Crochet by Hind.",
    },
    {
      q: "Do the generated images show the exact linked patterns?",
      a: "No. The new seasonal images are styling illustrations. Open each designer's linked pattern page for photos of the actual project and its full instructions.",
    },
  ],
  etsy_url: "",
  seo_title: "6 Free Christmas Crochet Patterns for Ornaments & Gifts",
  seo_description: "Find six free Christmas crochet patterns: tree ornaments, a star, snowflake, mini stocking and reindeer. Compare materials and open the full credited instructions.",
  status: "published",
  published_at: now,
}).select("slug,status,category,published_at").single();
if (writeError) throw writeError;
console.log(`Published /blog/${published.slug} as ${published.category} at ${published.published_at}`);
