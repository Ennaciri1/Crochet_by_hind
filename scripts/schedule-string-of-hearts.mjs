// Schedules the paid String of Hearts hanging plant preview (source-photos/Henouda-String-of-Hearts-3-Pinterest-Pins).
// It is a showcase that sells the Etsy PDF: no instructions on the blog. The post is saved as "published" with a
// future date, so it stays hidden until that Tuesday and then appears by itself within the ISR window.
//
// Dry run (default) prepares the pictures in the temp folder and prints the plan:
//   node --env-file=.env.local scripts/schedule-string-of-hearts.mjs
// Upload the pictures and create the post:
//   node --env-file=.env.local scripts/schedule-string-of-hearts.mjs --apply
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const apply = process.argv.includes("--apply");
const root = fileURLToPath(new URL("..", import.meta.url));
const source = join(root, "source-photos/Henouda-String-of-Hearts-3-Pinterest-Pins");
const outDir = join(tmpdir(), "crochet-string-of-hearts");
const slug = "string-of-hearts-crochet-pattern";
const imageDir = "string-of-hearts";
// Tuesday 12 January 2027, 8:00 in New York (14:00 in Morocco): the next free weekly slot.
const publishAt = "2027-01-12T13:00:00.000Z";
const etsyUrl = "https://www.etsy.com/listing/4645787429/string-of-hearts-hanging-plant-crochet";

// The 2:3 window picture is cut to the 4:5 Pinterest cover. The plant hangs from the top edge, so the cut
// takes 180 px of cord at the top and 76 px of empty wall at the bottom; every leaf stays in the frame.
const cover = { from: "Hanging crochet string of hearts.png", name: "string-of-hearts-cover.webp", top: 180 };
const images = [
  ["String_of_Hearts1.png", "heart-leaves-around-the-pot.webp"],
  ["String_of_Hearts9.png", "embroidered-heart-leaf-close-up.webp"],
  ["String_of_Hearts5.png", "plant-laid-flat-on-linen.webp"],
  ["String_of_Hearts2.png", "hanging-on-the-wall.webp"],
  ["String_of_Hearts3.png", "on-a-desk-with-yarn.webp"],
];

const fields = {
  slug,
  title: "String of Hearts Crochet Pattern: A Hanging Plant With Heart Leaves",
  excerpt: "Crochet a String of Hearts hanging plant: a cream cotton pot, five trailing vines and 23 heart leaves in three colorways. Preview the 20-page PDF pattern.",
  cover_alt: "Illustration of a crochet string of hearts hanging plant with pink and green heart leaves by a sunny window",
  category: "home-decor",
  tags: ["string of hearts crochet pattern", "crochet hanging plant", "crochet plant pattern", "heart leaf crochet", "crochet home decor", "crochet gift for plant lovers"],
  difficulty: "intermediate",
  yarn: "Cotton: medium #4 in cream and brown (pot, soil, cords), fine #2 for the vines, super fine #1 in four leaf shades",
  hook: "3.5 mm (US E/4), 2.75 mm (US C/2) and 2.25 mm (US B/1)",
  gauge: "20 sc × 22 rows = 10 cm (3.9 in) in #4 cotton",
  finished_size: "About 48 cm (18.9 in) from ring to lowest leaf; pot 9.5 cm (3.7 in) across × 6.8 cm (2.7 in) high",
  time_estimate: "",
  materials: [
    "Firmly spun cotton: medium #4 in cream and brown, fine #2 for the vines, super fine #1 in four leaf shades",
    "3.5 mm, 2.75 mm and 2.25 mm crochet hooks",
    "Blunt yarn needle and fine embroidery needle",
    "Cream embroidery floss for the optional leaf veins",
    "A smooth closed ring, about 2.5 cm (1 in) across",
    "Locking stitch markers, scrap yarn, scissors and a tape measure",
    "Optional: a felt circle and a little polyester filling",
  ],
  abbreviations: "ch – chain\nsl st – slip stitch\nsc – single crochet\ndc – double crochet\ntr – treble crochet\ninc – increase (2 sc in one stitch)\nMR – magic ring",
  pattern: "",
  faq: [
    { q: "Is this a finished plant?", a: "No. This is a paid digital PDF crochet pattern for making the String of Hearts hanging plant yourself. No physical item is shipped." },
    { q: "What skill level do I need?", a: "The pattern is rated intermediate. You should be comfortable crocheting in joined rounds, working small pieces with fine cotton and a small hook, and sewing pieces together neatly. Every step has its stitch counts and a diagram in the PDF." },
    { q: "How big is the finished plant?", a: "At the pattern's gauge, the pot is about 9.5 cm (3.7 in) across and the whole plant is about 48 cm (18.9 in) long from the ring to the lowest leaf. The PDF shows how to lengthen or shorten the vines." },
    { q: "Are the pictures photos of a finished plant?", a: "No. The pictures are illustrations of the finished design in the Blush & Sage colorway, not photographs of a tested sample." },
  ],
  etsy_url: etsyUrl,
  seo_title: "String of Hearts Crochet Plant Pattern PDF | Crochet by Henouda",
  seo_description: "Crochet a String of Hearts hanging plant with a cream pot, trailing vines and 23 heart leaves. 20-page PDF pattern, 3 colorways, US terms.",
  status: "published",
  published_at: publishAt,
};

async function coverImage(file, top) {
  const { width } = await sharp(file).metadata();
  const height = Math.round((width * 5) / 4);
  const buffer = await sharp(file)
    .extract({ left: 0, top, width, height })
    .resize({ width: 1000, height: 1250 })
    .webp({ quality: 82 })
    .toBuffer();
  return { buffer, width: 1000, height: 1250 };
}

/** Body photo: at most 1200 px wide, original shape kept. */
async function bodyImage(file) {
  const buffer = await sharp(file).rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  const { width, height } = await sharp(buffer).metadata();
  return { buffer, width, height };
}

const supabase = apply
  ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
  : null;

async function upload(path, buffer) {
  const { error } = await supabase.storage.from("images").upload(path, buffer, {
    contentType: "image/webp", cacheControl: "31536000", upsert: false,
  });
  if (error && !/already exists|duplicate/i.test(error.message)) throw error;
  return supabase.storage.from("images").getPublicUrl(path).data.publicUrl;
}

if (apply) {
  const { data: existing, error } = await supabase.from("posts").select("id").eq("slug", slug).maybeSingle();
  if (error) throw error;
  if (existing) throw new Error(`Post already exists: ${slug}`);
}

mkdirSync(outDir, { recursive: true });
let content = readFileSync(join(root, "content/paid-patterns/string-of-hearts-hanging-plant.md"), "utf8").trim();
if (!content.includes(etsyUrl)) throw new Error("The article must link to the Etsy listing.");

const coverPic = await coverImage(join(source, cover.from), cover.top);
writeFileSync(join(outDir, cover.name), coverPic.buffer);
const coverUrl = apply ? await upload(`posts/${slug}/${cover.name}`, coverPic.buffer) : `(cover) ${cover.name}`;

for (const [from, name] of images) {
  const localUrl = `/images/${imageDir}/${name}`;
  if (!content.includes(`](${localUrl})`)) throw new Error(`The article does not use ${name}`);
  const img = await bodyImage(join(source, from));
  writeFileSync(join(outDir, name), img.buffer);
  const url = apply ? await upload(`posts/${slug}/${name}`, img.buffer) : localUrl;
  content = content.replace(`](${localUrl})`, `](${url}#w=${img.width}&h=${img.height})`);
}
const leftover = content.match(/\]\(\/images\/[^)#]+\)/);
if (leftover) throw new Error(`Picture without a file: ${leftover[0]}`);

const payload = { ...fields, content, cover_url: coverUrl };
if (!apply) {
  console.log(`plan  ${slug}  scheduled ${publishAt}  ${images.length + 1} pictures in ${outDir}`);
  console.log(`      title ${payload.title.length} / seo ${payload.seo_title.length} / desc ${payload.seo_description.length} / excerpt ${payload.excerpt.length} chars`);
  console.log("\nDry run only. Add --apply to upload the pictures and schedule the post.");
} else {
  const { data, error } = await supabase.from("posts").insert(payload).select("slug,status,published_at").single();
  if (error) throw error;
  console.log(`scheduled /blog/${data.slug} for ${data.published_at}`);
}
