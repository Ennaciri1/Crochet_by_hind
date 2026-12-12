// Updates the bunny blog preview and its Etsy link. Run with:
// node --env-file=.env.local scripts/publish-floppy-ear-bunny.mjs
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const slug = "floppy-ear-bunny-crochet-pattern";
const shopUrl = "https://www.etsy.com/listing/4626542985/crochet-bunny-pattern-pdf-floppy-ear";
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const photos = [
  ["bunnies-together.jpg", "Two floppy ear crochet bunnies in pink and sage dresses"],
  ["bunny-face.jpg", "Close-up of the bunny face and floppy ear"],
  ["bunny-dress.jpg", "Pink crochet dress with ruffled skirt in progress"],
];

let content = readFileSync(join(root, "import/floppy-ear-bunny.md"), "utf8").replace(/^# .+\n\n/, "");
for (const [name] of photos) {
  const storagePath = `posts/${slug}/${name}`;
  const bytes = readFileSync(join(root, "public/images/posts/floppy-ear-bunny", name));
  const { error } = await supabase.storage.from("images").upload(storagePath, bytes, {
    contentType: "image/jpeg", cacheControl: "31536000", upsert: true,
  });
  if (error) throw error;
  const url = supabase.storage.from("images").getPublicUrl(storagePath).data.publicUrl;
  content = content.replace(`(photo:${name})`, `(${url})`);
}

const { error } = await supabase.from("posts").update({
  content,
  pattern: "",
  etsy_url: shopUrl,
  excerpt: "Meet the floppy ear chenille bunny in a pink or sage dress. See the design, photos and project overview, then get the complete PDF pattern on Etsy.",
  seo_description: "See the floppy ear crochet bunny in pink and sage, with design photos and a project preview. Get the complete PDF amigurumi pattern on Etsy.",
  cover_alt: "Two floppy ear crochet bunnies in pink and sage dresses; visual guide from the pattern PDF",
}).eq("slug", slug);
if (error) throw error;
console.log(`Updated preview: /blog/${slug}`);
