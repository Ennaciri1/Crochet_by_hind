// Publish the paid PDF preview. Run with:
// node --env-file=.env.local scripts/publish-three-flat-cat-bookmarks.mjs
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const slug = "three-flat-cat-bookmarks-crochet-pattern";
const imageDir = "three-flat-cat-bookmarks";
const images = [
  "three-finished-cat-bookmarks.webp",
  "materials-and-three-cats.webp",
  "heads-in-progress.webp",
  "flat-cat-heads.webp",
  "bookmarks-in-progress.webp",
];
const shopUrl = "https://crochet-by-hind-shop.fourthwall.com/products/crochet-bookmark-pattern-pdf";
const etsyUrl = "https://www.etsy.com/listing/4641383821/crochet-bookmark-pattern-pdf-3-flat-cat";
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const { data: existing, error: readError } = await supabase.from("posts").select("id").eq("slug", slug).maybeSingle();
if (readError) throw readError;
if (existing) throw new Error(`Post already exists: ${slug}`);

let content = readFileSync(join(root, "content/paid-patterns/three-flat-cat-bookmarks.md"), "utf8").trim();
if (!content.includes(shopUrl) || !content.includes(etsyUrl)) throw new Error("Both purchase links are required.");
for (const name of images) {
  const localUrl = `/images/${imageDir}/${name}`;
  if (!content.includes(localUrl)) throw new Error(`Article does not reference ${name}`);
  const bytes = readFileSync(join(root, "public/images", imageDir, name));
  const storagePath = `posts/${slug}/${name}`;
  const { error } = await supabase.storage.from("images").upload(storagePath, bytes, {
    contentType: "image/webp", cacheControl: "31536000", upsert: false,
  });
  if (error && !/already exists|duplicate/i.test(error.message)) throw error;
  const url = supabase.storage.from("images").getPublicUrl(storagePath).data.publicUrl;
  content = content.replace(localUrl, `${url}#w=1122&h=1402`);
}

const now = new Date().toISOString();
const payload = {
  slug,
  title: "Three Flat Cat Bookmarks Crochet Pattern: Tuxedo, Tabby & Calico",
  excerpt: "Meet three flat cat crochet bookmarks with pointed ears and embroidered faces. Preview the tuxedo, ginger tabby, and calico designs, then get the paid PDF pattern.",
  content,
  cover_url: supabase.storage.from("images").getPublicUrl(`posts/${slug}/${images[0]}`).data.publicUrl,
  cover_alt: "Generated illustration of three flat crochet cat bookmarks: tuxedo, ginger tabby and calico",
  category: "home-decor",
  tags: ["cat crochet bookmark pattern", "crochet cat bookmark", "flat crochet cat", "crochet bookmark pdf", "gift for book lovers"],
  difficulty: "easy",
  yarn: "Fine or sport-weight cotton (category 2), estimated 15–20 g per cat; quantity unverified",
  hook: "2.5 mm or size needed for gauge",
  gauge: "28 sc × 32 rows = 10 cm (4 in) after blocking; unverified",
  finished_size: "Estimated length: 19.1 cm standard or 17.2 cm short, at stated gauge",
  time_estimate: "",
  materials: ["Fine or sport-weight cotton in black, cream, orange and rust", "2.5 mm crochet hook", "Tapestry needle, scissors, markers and ruler", "Blocking mat and rustproof pins", "Pink and contrasting embroidery thread"],
  abbreviations: "ch – chain\nsc – single crochet\nsl st – slip stitch\ninc – 2 sc in one stitch\nsc2tog – single crochet 2 stitches together\nRS / WS – right side / wrong side\nFO – fasten off",
  pattern: "",
  faq: [
    { q: "Is this a finished set of bookmarks?", a: "No. This is a paid digital PDF crochet pattern for making three flat cat bookmarks. No physical bookmarks are shipped." },
    { q: "What is included in the PDF?", a: "The 10-page PDF has one shared construction, finishing instructions, and separate written color guides for tuxedo, ginger tabby, and calico cats. It uses US crochet terms." },
    { q: "Have the bookmarks been physically tested?", a: "No. The images are generated design illustrations, and the stated gauge, yarn quantity, and finished lengths have not been verified on physical samples." },
  ],
  etsy_url: etsyUrl,
  shop_url: shopUrl,
  seo_title: "Three Flat Cat Bookmarks Crochet Pattern PDF | Crochet by Henouda",
  seo_description: "Preview three flat cat crochet bookmarks: tuxedo, ginger tabby and calico. Get the 10-page paid PDF with US terms and written color guides.",
  status: "published",
  published_at: now,
};
let { data: published, error: writeError } = await supabase.from("posts").insert(payload).select("slug,status,published_at").single();
if (writeError?.code === "PGRST204" && writeError.message.includes("shop_url")) {
  const { shop_url: _shopUrl, ...compatiblePayload } = payload;
  ({ data: published, error: writeError } = await supabase.from("posts").insert(compatiblePayload).select("slug,status,published_at").single());
}
if (writeError) throw writeError;
console.log(`Published /blog/${published.slug} at ${published.published_at}`);
