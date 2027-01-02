// Creates the three paid-pattern previews from source-photos/Crochet_Listings_Organized as DRAFTS,
// each with its planned publish date already filled in. The owner adds the shop links in /admin
// (they replace PASTE-FOURTHWALL-LINK-HERE / PASTE-ETSY-LINK-HERE in the article) and presses
// "Schedule": the post then goes live by itself on that date. Nothing is public until she does.
//
// Dry run (default) prepares the images and prints the plan:
//   node --env-file=.env.local scripts/create-pattern-drafts.mjs
// Write the drafts:
//   node --env-file=.env.local scripts/create-pattern-drafts.mjs --apply
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const apply = process.argv.includes("--apply");
const root = fileURLToPath(new URL("..", import.meta.url));
const source = join(root, "source-photos/Crochet_Listings_Organized");
const outDir = join(tmpdir(), "crochet-pattern-drafts");

const POSTS = [
  {
    slug: "matching-heart-keychains-crochet-pattern",
    dir: "heart-keychains",
    md: "matching-heart-keychains.md",
    // Tuesday 22 December 2026, 8:00 in New York (14:00 in Morocco).
    publishAt: "2026-12-22T13:00:00.000Z",
    folder: "02_Check_Before_Listing/Matching_Heart_Keychains",
    cover: { from: "03_More_Images_Review/03-Puff.png", name: "heart-keychains-cover.webp" },
    images: [
      ["02_Selected_Images/02-Panels.png", "two-heart-keychains-side-by-side.webp"],
      ["03_More_Images_Review/04-InHand.png", "heart-keychains-in-hand.webp"],
      ["03_More_Images_Review/05-Keys.png", "red-heart-keychain-with-keys.webp"],
      ["03_More_Images_Review/06-Bag.png", "pink-heart-keychain-on-bag.webp"],
      ["03_More_Images_Review/07-Gift.png", "heart-keychains-gift-box.webp"],
      ["03_More_Images_Review/10-Sewing.png", "finishing-a-heart-keychain.webp"],
    ],
    fields: {
      title: "Matching Heart Keychains Crochet Pattern: Two Styles for a Pair",
      excerpt: "Crochet a matching pair of heart keychains in pink and red. Preview the two styles, flat cover hearts and plump puff hearts, then get the 9-page PDF pattern.",
      cover_alt: "Generated illustration of a red and a pink crochet heart keychain on gold key rings",
      category: "amigurumi",
      tags: ["heart keychain crochet pattern", "crochet heart keychain", "matching keychains", "valentine crochet", "crochet keychain pattern", "crochet gift idea"],
      difficulty: "easy",
      yarn: "Smooth DK cotton in light pink and cherry red",
      hook: "2.5 mm",
      gauge: "",
      finished_size: "Not given in the PDF; depends on your yarn and tension",
      time_estimate: "",
      materials: ["Smooth DK cotton in light pink and cherry red", "2.5 mm crochet hook", "2 gold-tone split rings with a short chain", "Tapestry needle, scissors and stitch markers", "A little polyester stuffing"],
      abbreviations: "ch – chain\nsl st – slip stitch\nsc – single crochet\nhdc – half double crochet\ndc – double crochet\ntr – treble crochet\ndec – invisible decrease",
      faq: [
        { q: "Is this a pair of finished keychains?", a: "No. This is a paid digital PDF crochet pattern for making two heart keychains. No physical item is shipped." },
        { q: "Which heart style should I choose?", a: "Both are written for advanced beginners. Style A is made from two flat panels joined at the edge; Style B is worked in joined rounds and tapered to the point. Pick the flat or the plump look you prefer." },
        { q: "Are the pictures photos of finished hearts?", a: "No. The images are generated design illustrations. The PDF does not give a finished size, so yours will depend on your yarn and tension." },
      ],
      seo_title: "Matching Heart Keychains Crochet Pattern PDF | Crochet by Henouda",
      seo_description: "Crochet a matching pair of heart keychains in pink and red. Two styles, cover hearts and puff hearts, in a 9-page PDF pattern with US terms.",
    },
  },
  {
    slug: "twist-headband-crochet-pattern",
    dir: "twist-headband",
    md: "twist-headband.md",
    // Tuesday 29 December 2026, 8:00 in New York (14:00 in Morocco).
    publishAt: "2026-12-29T13:00:00.000Z",
    folder: "01_Matched_Products/Oatmeal_Twist_Headband",
    cover: { from: "02_Selected_Images/Finished ivory twisted crochet ear warmer-11.png", name: "twist-headband-cover.webp" },
    images: [
      ["03_More_Images_Review/Ribbed ear warmer in progress-6.png", "ribbed-band-in-progress.webp"],
      ["03_More_Images_Review/Unsewn Crochet Ear Warmer Fit Check-5.png", "checking-the-fit.webp"],
      ["03_More_Images_Review/Folding crochet ear warmer ends-8.png", "folding-the-ends.webp"],
      ["03_More_Images_Review/Sewing a folded ear warmer seam-12.png", "sewing-the-twist.webp"],
    ],
    fields: {
      title: "Oatmeal Twist Headband Crochet Pattern for Beginners",
      excerpt: "A cozy twisted ear warmer for beginners: one ribbed strip, a clever fold and a fit you can adjust. Preview the 10-step illustrated PDF crochet pattern.",
      cover_alt: "Generated illustration of a finished ivory twisted crochet headband in flecked yarn",
      category: "wearables",
      tags: ["twist headband crochet pattern", "crochet ear warmer pattern", "twisted headband", "beginner crochet pattern", "crochet headband pdf"],
      difficulty: "beginner",
      yarn: "Medium (#4) worsted acrylic",
      hook: "5 mm (US H-8)",
      gauge: "",
      finished_size: "Adjustable; the example starts with an 18½ in (47 cm) chain and 11 rows",
      time_estimate: "",
      materials: ["Medium (#4) worsted acrylic yarn", "5 mm (US H-8) crochet hook", "Tapestry needle and scissors", "Tape measure", "2 stitch markers"],
      abbreviations: "ch – chain\nhdc – half double crochet\nBLO – back loop only",
      faq: [
        { q: "Is this headband pattern good for a first project?", a: "Yes. The PDF is written for beginners and uses only chains and half double crochet worked in the back loop, with each fold of the twist shown in its own illustrated step." },
        { q: "Can I make it bigger or smaller?", a: "Yes. Change the length of the starting chain to fit around your head, and add or remove rows for more or less ear coverage. The pattern has you check the fit before you fasten off." },
        { q: "Is this a finished headband?", a: "No. This is a paid digital PDF crochet pattern; no physical item is shipped. The pictures are generated design illustrations." },
      ],
      seo_title: "Crochet Twist Headband Pattern for Beginners | Crochet by Henouda",
      seo_description: "A beginner twist headband crochet pattern in 10 illustrated steps: ribbed half double crochet, a folded twist and an adjustable fit. PDF, US terms.",
    },
  },
  {
    slug: "little-mochi-bunny-crochet-pattern",
    dir: "little-mochi-bunny",
    md: "little-mochi-bunny.md",
    // Tuesday 5 January 2027, 8:00 in New York (14:00 in Morocco).
    publishAt: "2027-01-05T13:00:00.000Z",
    folder: "01_Matched_Products/Little_Mochi_Bunny",
    cover: { from: "03_More_Images_Review/Crocheted Bunny in a Casual Palm-1.png", name: "little-mochi-bunny-cover.webp" },
    images: [
      ["03_More_Images_Review/Crocheted Rabbit in a Wicker Basket-9.png", "bunny-in-a-basket.webp"],
      ["03_More_Images_Review/Crocheted rabbit beside worn books-7.png", "bunny-by-the-books.webp"],
      ["03_More_Images_Review/Handmade bunny on a wooden table-5.png", "bunny-with-yarn-and-hook.webp"],
      ["03_More_Images_Review/Tiny crocheted bunny on a sage sofa-2.png", "bunny-on-the-sofa.webp"],
      ["03_More_Images_Review/Handmade bunny by the window-4.png", "bunny-by-the-window.webp"],
    ],
    fields: {
      title: "Little Mochi Bunny: Mini Amigurumi Bunny Crochet Pattern",
      excerpt: "Meet Little Mochi, a mini amigurumi bunny with upright ears, a tiny tooth and a dusty pink bandana. Preview the 6-page PDF crochet pattern in US terms.",
      cover_alt: "Generated illustration of a small white crochet bunny with a pink bandana held in a hand",
      category: "amigurumi",
      tags: ["bunny amigurumi pattern", "mini amigurumi bunny", "crochet bunny pattern", "kawaii amigurumi", "easter crochet bunny"],
      difficulty: "easy",
      yarn: "DK cotton in warm white and dusty pink",
      hook: "2.5 mm",
      gauge: "",
      finished_size: "Not measured yet",
      time_estimate: "",
      materials: ["DK cotton yarn in warm white and dusty pink", "Black embroidery thread or fine black yarn", "2.5 mm crochet hook", "Polyester stuffing", "Yarn and embroidery needles, scissors, a stitch marker and pins"],
      abbreviations: "MR – magic ring\nsc – single crochet\ninc – increase (2 sc in one stitch)\ndec – invisible decrease\nBLO – back loop only\nch – chain\nsl st – slip stitch",
      faq: [
        { q: "How big is the Little Mochi Bunny?", a: "The finished size has not been measured yet. It is a mini amigurumi made with DK cotton and a 2.5 mm hook, so the size depends on your yarn, hook and tension." },
        { q: "Is this pattern good for beginners?", a: "It suits an advanced beginner who can crochet in spiral rounds, increase and decrease, and do simple embroidery. Every round has its stitch total in the PDF." },
        { q: "Is this a finished toy?", a: "No. This is a paid digital PDF crochet pattern; no physical bunny is shipped. The pictures are generated visual references, and the pattern has not been sample-crocheted yet." },
      ],
      seo_title: "Mini Amigurumi Bunny Crochet Pattern PDF | Crochet by Henouda",
      seo_description: "Meet Little Mochi, a mini amigurumi bunny with upright ears, a tiny tooth and a pink bandana. Preview the 6-page PDF crochet pattern in US terms.",
    },
  },
];

const PORTRAIT = 4 / 5;

/** Body photo: at most 1200 px wide, original shape kept. */
async function bodyImage(file) {
  const buffer = await sharp(file).rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  const { width, height } = await sharp(buffer).metadata();
  return { buffer, width, height };
}

/** Cover: always 4:5 portrait for Pinterest. A wider picture is placed whole on a blurred,
 *  enlarged copy of itself instead of being cropped, so nothing of the design is cut off. */
async function coverImage(file) {
  const meta = await sharp(file).metadata();
  if (Math.abs(meta.width / meta.height - PORTRAIT) < 0.01) {
    const buffer = await sharp(file).resize({ width: 1000, height: 1250, fit: "cover" }).webp({ quality: 82 }).toBuffer();
    return { buffer, width: 1000, height: 1250 };
  }
  const W = 1000, H = 1250;
  const background = await sharp(file).resize(W, H, { fit: "cover" }).blur(40).modulate({ brightness: 1.02 }).toBuffer();
  const front = await sharp(file).resize({ width: W, height: H, fit: "inside" }).toBuffer();
  const { height: fh } = await sharp(front).metadata();
  const buffer = await sharp(background)
    .composite([{ input: front, top: Math.round((H - fh) / 2), left: 0 }])
    .webp({ quality: 82 })
    .toBuffer();
  return { buffer, width: W, height: H };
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

for (const post of POSTS) {
  const dir = join(outDir, post.dir);
  mkdirSync(dir, { recursive: true });
  let content = readFileSync(join(root, "content/paid-patterns", post.md), "utf8").trim();

  if (apply) {
    const { data: existing, error } = await supabase.from("posts").select("id").eq("slug", post.slug).maybeSingle();
    if (error) throw error;
    if (existing) { console.log(`skip  ${post.slug}: already exists`); continue; }
  }

  const cover = await coverImage(join(source, post.folder, post.cover.from));
  writeFileSync(join(dir, post.cover.name), cover.buffer);
  const coverUrl = apply ? await upload(`posts/${post.slug}/${post.cover.name}`, cover.buffer) : `(cover) ${post.cover.name}`;

  for (const [from, name] of post.images) {
    const localUrl = `/images/${post.dir}/${name}`;
    if (!content.includes(localUrl)) throw new Error(`${post.md} does not use ${name}`);
    const img = await bodyImage(join(source, post.folder, from));
    writeFileSync(join(dir, name), img.buffer);
    const url = apply ? await upload(`posts/${post.slug}/${name}`, img.buffer) : localUrl;
    content = content.replace(`](${localUrl})`, `](${url}#w=${img.width}&h=${img.height})`);
  }
  const leftover = content.match(/\]\(\/images\/[^)#]+\)/);
  if (leftover) throw new Error(`${post.md}: picture without a file: ${leftover[0]}`);

  const payload = {
    slug: post.slug,
    ...post.fields,
    content,
    cover_url: coverUrl,
    pattern: "",
    etsy_url: "",
    status: "draft",
    published_at: post.publishAt,
  };

  if (!apply) {
    console.log(`plan  ${post.slug}  draft, planned ${post.publishAt}  ${post.images.length + 1} pictures in ${dir}`);
    console.log(`      title ${payload.title.length} / seo ${payload.seo_title.length} / desc ${payload.seo_description.length} chars`);
    continue;
  }
  const { data, error } = await supabase.from("posts").insert(payload).select("slug,status,published_at").single();
  if (error) throw error;
  console.log(`draft ${data.slug}  planned ${data.published_at}`);
}
if (!apply) console.log("\nDry run only. Add --apply to create the drafts.");
