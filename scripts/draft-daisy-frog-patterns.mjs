// Saves three paid-pattern previews as drafts, each with its weekly Tuesday date already filled in:
//   Pippa the Daisy Frog (19 January 2027), Daisy Stripe Baby Blanket (26 January), Pippa Frog Lovey (2 February).
// Source folders: source-photos/Pippa Frog Crochet, Baby Blanket Crochet, Frog Lovey Crochet (PDF + Etsy pictures).
//
// Why drafts: the Etsy listings could not be read from here (Etsy refuses automated visits), and the owner said she
// would add the links herself. In /admin she pastes the listing into "Etsy PDF link" and clicks Publish; the date is
// already set, so each post then waits for its Tuesday and appears by itself, with the "View the PDF" buttons.
//
// These patterns are sold, so the articles hold no instructions (no rounds, no stitch counts). The blanket and lovey
// PDFs say their pictures were made with AI assistance, and the articles say so too.
//
// Dry run (default) prepares the pictures in the temp folder and prints the plan:
//   node --env-file=.env.local scripts/draft-daisy-frog-patterns.mjs
// Upload the pictures and save the three drafts:
//   node --env-file=.env.local scripts/draft-daisy-frog-patterns.mjs --apply
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const apply = process.argv.includes("--apply");
const root = fileURLToPath(new URL("..", import.meta.url));
const outRoot = join(tmpdir(), "crochet-daisy-frog-patterns");
const shopUrl = "https://www.etsy.com/shop/CrochetByHenouda";

// A picture is either a file in the source folder or a photo inside the PDF. PDF photos are
// numbered the way `pdfimages -j` numbers them; the expected size guards against a different PDF.
const pdfPic = (num, w, h) => ({ pdf: num, w, h });

const posts = [
  {
    folder: "Pippa Frog Crochet",
    pdf: "Pippa-Daisy-Frog-Pattern-EN.pdf",
    article: "pippa-daisy-frog.md",
    imageDir: "pippa-daisy-frog",
    // Tuesday 19 January 2027, 8:00 in New York: the next free weekly slot after String of Hearts.
    publishAt: "2027-01-19T13:00:00.000Z",
    cover: pdfPic(5, 772, 966),
    images: {
      "pippa-close-up.webp": [pdfPic(56, 700, 503)],
      "step-photos.webp": { grid: 2, cell: [440, 550], from: [pdfPic(22, 407, 510), pdfPic(26, 411, 487), pdfPic(32, 420, 525), pdfPic(36, 449, 560)] },
      "hat-and-satchel.webp": { grid: 2, cell: [450, 560], from: [pdfPic(41, 462, 567), pdfPic(45, 357, 445)] },
      "materials.webp": [pdfPic(9, 399, 499)],
    },
    fields: {
      slug: "pippa-daisy-frog-crochet-pattern",
      title: "Pippa the Daisy Frog Crochet PDF Pattern: Amigurumi With a Hat and Satchel",
      excerpt: "Meet Pippa, a chubby crochet frog with a daisy hat and a strawberry satchel. Preview the 13-page PDF pattern, with arms, feet and eyes joined as you go.",
      cover_alt: "Mint crochet frog amigurumi with a cream belly, a daisy sun hat and a red strawberry satchel, on a wooden table with yarn",
      category: "amigurumi",
      tags: ["crochet frog pattern", "frog amigurumi", "amigurumi frog pattern", "crochet frog with hat", "join as you go amigurumi", "cute crochet animals", "crochet gift"],
      difficulty: "easy",
      yarn: "Worsted / aran (#4): mint about 50 g, cream 15 g, red 8 g, yellow 6 g, scraps of dark green, pink and brown",
      hook: "3.5 mm (US E-4)",
      gauge: "18 sc × 22 rounds = 10 cm (4 in) in spiral sc",
      finished_size: "About 7–8 cm (3 in) tall without the hat, 7.5 cm (3 in) wide",
      time_estimate: "",
      materials: [
        "Worsted / aran (#4) yarn: mint about 50 g, cream about 15 g, red about 8 g, yellow about 6 g",
        "Scraps of dark green, pink and brown yarn",
        "3.5 mm (US E-4) crochet hook",
        "Two 14 mm black safety eyes",
        "Toy stuffing, about 30 g",
        "Stitch marker, yarn needle, scissors and pins",
      ],
      abbreviations: "MR – magic ring\nch – chain\nsl st – slip stitch\nsc – single crochet\nhdc – half double crochet\ndc – double crochet\ninc – 2 sc in the same stitch\ndec – invisible decrease\nsc2tog – single crochet 2 together\nFLO – front loops only\nBLO – back loops only",
      pattern: "",
      faq: [
        { q: "Is this a finished toy?", a: "No. This is a paid digital PDF crochet pattern for making Pippa yourself. No physical item is shipped." },
        { q: "What skill level do I need?", a: "The pattern is rated confident beginner. You should be comfortable with a magic ring, spiral rounds, increases and decreases. The join-as-you-go technique is explained step by step, with a drawing and a placement map." },
        { q: "How big is Pippa?", a: "At the pattern's gauge she is about 7–8 cm (3 in) tall to the top of her eye bumps without the hat, and about 7.5 cm (3 in) wide. Your yarn, tension and stuffing will change this a little." },
        { q: "Can a young child play with her?", a: "Not a child under 3: the safety eyes and stuffing make the finished toy unsuitable for children under 3. Embroidering the eyes instead does not by itself make it suitable for babies, so judge the finished toy for the person it is for." },
        { q: "Are the hat and the satchel removable?", a: "Yes. Both are separate pieces, so Pippa can wear the hat, the satchel, both or neither." },
        { q: "Can I sell the frogs I make?", a: "Yes. The PDF allows you to sell finished frogs you have made yourself from it, with credit to CrochetByHenouda. Please do not copy, share or resell the pattern itself." },
      ],
      seo_title: "Crochet Frog PDF Pattern: Pippa the Daisy Frog Amigurumi",
      seo_description: "Crochet Pippa, a 3 in frog with a daisy hat and strawberry satchel. 13-page PDF pattern, limbs joined as you go, worsted yarn, 3.5 mm hook, US terms.",
    },
  },
  {
    folder: "Baby Blanket Crochet ",
    pdf: "Easy-Crochet-Baby-Blanket-Pattern-EN.pdf",
    article: "daisy-stripe-baby-blanket.md",
    imageDir: "daisy-stripe-baby-blanket",
    publishAt: "2027-01-26T13:00:00.000Z",
    cover: pdfPic(7, 697, 871),
    images: {
      "flat-on-the-bed.webp": ["il_570xN.9112907650_jiam.avif"],
      "scalloped-edge-and-daisy.webp": ["il_570xN.9160716245_onhi.avif"],
      "stripes-close-up.webp": [pdfPic(56, 537, 671)],
      "over-a-chair.webp": ["il_570xN.9160716301_p9hv.webp"],
      "in-a-gift-box.webp": ["il_570xN.9112900986_6mn1.webp"],
    },
    fields: {
      slug: "daisy-stripe-baby-blanket-crochet-pattern",
      title: "Daisy Stripe Baby Blanket Crochet PDF Pattern: Easy Stripes in 3 Sizes",
      excerpt: "An easy striped baby blanket in mint, cream and soft yellow, with a scalloped edge and a daisy in each corner. Preview the 12-page PDF pattern in 3 sizes.",
      cover_alt: "Folded crochet baby blanket with mint, cream and yellow stripes, a scalloped cream edge and white daisies, on a sofa beside balls of yarn",
      category: "home-decor",
      tags: ["crochet baby blanket pattern", "easy crochet baby blanket", "striped baby blanket", "half double crochet blanket", "scalloped border", "crochet daisy", "baby shower gift"],
      difficulty: "easy",
      yarn: "Medium / worsted (#4) in mint, cream and soft yellow; a little white and golden yellow for the daisies",
      hook: "5 mm (US H-8)",
      gauge: "14 hdc × 10 rows = 10 cm (4 in)",
      finished_size: "With the border: Small 65 × 75 cm (26 × 30 in), Medium 85 × 95 cm (33 × 37 in), Large 105 × 115 cm (41 × 45 in)",
      time_estimate: "",
      materials: [
        "Medium / worsted (#4) yarn in mint, cream and soft yellow: 350 g (Small), 550 g (Medium) or 800 g (Large) in total",
        "About 15 g of white and 5 g of golden yellow for the four daisies",
        "5 mm (US H-8) crochet hook",
        "2 or more stitch markers",
        "Tape measure, scissors and a yarn needle",
      ],
      abbreviations: "ch – chain\nsl st – slip stitch\nsc – single crochet\nhdc – half double crochet\ndc – double crochet\nsc2tog – 2 sc worked together\nst(s) – stitch(es)\nrnd – round\nRS – right side",
      pattern: "",
      faq: [
        { q: "Is this a finished blanket?", a: "No. This is a paid digital PDF crochet pattern for making the blanket yourself. No physical item is shipped." },
        { q: "Is it beginner friendly?", a: "Yes. It is rated easy, and the body of the blanket uses one stitch, the half double crochet, which the PDF explains with step drawings. The border adds single crochet, double crochet and slip stitches, with exact counts for every side." },
        { q: "Which sizes are included?", a: "Three: Small, about 65 × 75 cm (26 × 30 in); Medium, about 85 × 95 cm (33 × 37 in); and Large, about 105 × 115 cm (41 × 45 in), all measured with the border." },
        { q: "How much yarn do I need?", a: "About 350 g in total for the Small, 550 g for the Medium and 800 g for the Large, split between mint, cream and soft yellow, plus a little white and golden yellow for the daisies. These are estimates, so buy an extra ball from the same dye lot if you can." },
        { q: "Do I have to add the daisies?", a: "No. They are optional and sewn on at the end. If the blanket will be used by a baby or a small child, the pattern suggests the simplest choice is to leave them off." },
        { q: "Are the pictures photos of a finished blanket?", a: "No. They were created with AI assistance from the original design and show how the blanket is meant to look. They are not photographs of a physically tested sample." },
      ],
      seo_title: "Easy Crochet Baby Blanket PDF Pattern: Daisy Stripe, 3 Sizes",
      seo_description: "Easy crochet baby blanket in one stitch: mint, cream and yellow stripes, a scalloped edge and corner daisies. 12-page PDF pattern, 3 sizes, US terms.",
    },
  },
  {
    folder: "Frog Lovey Crochet ",
    pdf: "Pippa-Frog-Lovey-Pattern-EN.pdf",
    article: "pippa-frog-lovey.md",
    imageDir: "pippa-frog-lovey",
    publishAt: "2027-02-02T13:00:00.000Z",
    cover: pdfPic(0, 900, 1125),
    images: {
      "lovey-face-and-daisy.webp": [pdfPic(5, 558, 697)],
      "crocheting-the-blanket.webp": [pdfPic(1, 900, 1125)],
      // The PDF's other step pictures show a granny-square blanket that is not this design, so only these four are used.
      "step-pictures.webp": { grid: 2, cell: [450, 562], from: [pdfPic(4, 558, 697), pdfPic(9, 559, 700), pdfPic(17, 560, 700), pdfPic(13, 558, 697)] },
    },
    fields: {
      slug: "pippa-frog-lovey-crochet-pattern",
      title: "Pippa Frog Lovey Crochet PDF Pattern: A Little Blanket With a Frog Friend",
      excerpt: "A mint crochet lovey with a stuffed frog head, little arms, embroidered eyes, a scalloped border and a daisy in every corner. Preview the 7-page PDF pattern.",
      cover_alt: "Crochet frog lovey: a mint blanket with a frog head, embroidered eyes, pink cheeks, little arms, a cream scalloped border and white daisies",
      category: "amigurumi",
      tags: ["crochet frog lovey", "crochet lovey pattern", "frog lovey pattern", "crochet security blanket", "crochet frog pattern", "amigurumi blanket buddy", "baby shower gift"],
      // The PDF states no skill level, so none is shown.
      difficulty: null,
      yarn: "Worsted (#4): mint about 120 g, cream about 40 g, scraps of yellow, pink and brown",
      hook: "4 mm (US G-6) for the blanket, 3.5 mm (US E-4) for the head",
      gauge: "16 hdc × 12 rows = 10 cm (4 in)",
      finished_size: "Blanket about 32 × 37 cm (12½ × 14½ in) before the border",
      time_estimate: "",
      materials: [
        "Worsted (#4) yarn: mint about 120 g, cream about 40 g",
        "Scraps of yellow, pink and brown yarn",
        "4 mm (US G-6) and 3.5 mm (US E-4) crochet hooks",
        "Toy stuffing, about 25 g",
        "Stitch marker, yarn needle and scissors",
      ],
      abbreviations: "ch – chain\nsl st – slip stitch\nsc – single crochet\nhdc – half double crochet\ndc – double crochet\nMR – magic ring\ninc – increase\ndec – decrease\nFLO – front loops only",
      pattern: "",
      faq: [
        { q: "Is this a finished lovey?", a: "No. This is a paid digital PDF crochet pattern for making the lovey yourself. No physical item is shipped." },
        { q: "Does it use safety eyes?", a: "No. The eyes, smile and blush are all embroidered with yarn." },
        { q: "How big is the lovey?", a: "At the pattern's gauge the blanket is about 32 × 37 cm (12½ × 14½ in) before the border. Measure your own work, because your tension changes the size." },
        { q: "Is it safe for a baby?", a: "The pattern makes no infant-sleep or baby-safety claim. Judge the finished lovey for the way it will be used, and follow safe-sleep advice: no blankets or soft toys in a baby's sleep space." },
        { q: "Does it match Pippa the Daisy Frog?", a: "Yes. The lovey is the matching blanket design to Pippa the Daisy Frog, in the same mint, cream and daisy colors." },
        { q: "Are the pictures photos of a finished lovey?", a: "No. They were created with AI assistance from the original design and are visual references, not photographs of a physically tested prototype." },
      ],
      seo_title: "Crochet Frog Lovey PDF Pattern: Pippa Blanket Buddy",
      seo_description: "Crochet the Pippa frog lovey: a mint blanket with a frog head, arms, embroidered eyes and daisy corners. 7-page PDF pattern, worsted yarn, US terms.",
    },
  },
];

/** Every photo of a PDF, by the number `pdfimages -j` gives it. */
function extractPdf(pdfFile, dir) {
  mkdirSync(dir, { recursive: true });
  execFileSync("pdfimages", ["-j", pdfFile, join(dir, "img")]);
  return (num) => join(dir, `img-${String(num).padStart(3, "0")}.jpg`);
}

async function load(spec, post, pdfFile) {
  if (typeof spec === "string") return sharp(join(root, "source-photos", post.folder, spec));
  const file = pdfFile(spec.pdf);
  const { width, height } = await sharp(file).metadata();
  if (width !== spec.w || height !== spec.h) {
    throw new Error(`${post.pdf} photo ${spec.pdf} is ${width}×${height}, expected ${spec.w}×${spec.h}: the PDF has changed.`);
  }
  return sharp(file);
}

/** Cover: cut to exactly 4:5 at its own size (never enlarged), like every other cover on the site. */
async function coverImage(img) {
  const { width, height } = await img.clone().metadata();
  const w = Math.min(width, Math.floor((height * 4) / 5 / 4) * 4);
  const h = (w * 5) / 4;
  const buffer = await img
    .extract({ left: Math.floor((width - w) / 2), top: Math.floor((height - h) / 2), width: w, height: h })
    .webp({ quality: 85 })
    .toBuffer();
  return { buffer, width: w, height: h };
}

/** Body photo: at most 1200 px wide, original shape kept. */
async function bodyImage(img) {
  const buffer = await img.rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  const { width, height } = await sharp(buffer).metadata();
  return { buffer, width, height };
}

/** Several step photos in one picture, each cropped to the same cell, with a thin white gap. */
async function collage(images, grid, [cw, ch]) {
  const gap = 12;
  const rows = Math.ceil(images.length / grid);
  const width = grid * cw + (grid + 1) * gap;
  const height = rows * ch + (rows + 1) * gap;
  const tiles = await Promise.all(
    images.map(async (img, i) => ({
      input: await img.resize({ width: cw, height: ch, fit: "cover" }).toBuffer(),
      left: gap + (i % grid) * (cw + gap),
      top: gap + Math.floor(i / grid) * (ch + gap),
    })),
  );
  const buffer = await sharp({ create: { width, height, channels: 3, background: "#ffffff" } })
    .composite(tiles)
    .webp({ quality: 80 })
    .toBuffer();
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
  const { data, error } = await supabase.from("posts").select("slug").in("slug", posts.map((p) => p.fields.slug));
  if (error) throw error;
  if (data.length) throw new Error(`Already in the database: ${data.map((p) => p.slug).join(", ")}`);
}

for (const post of posts) {
  const { slug } = post.fields;
  const outDir = join(outRoot, post.imageDir);
  mkdirSync(outDir, { recursive: true });
  const pdfFile = extractPdf(join(root, "source-photos", post.folder, post.pdf), join(outRoot, `${post.imageDir}-pdf`));

  let content = readFileSync(join(root, "content/paid-patterns", post.article), "utf8").trim();
  if (!content.includes(shopUrl)) throw new Error(`${post.article} must link to the Etsy shop.`);
  if (/etsy\.com\/listing\//.test(content)) throw new Error(`${post.article} names a listing: put it in the Etsy field instead.`);

  const coverPic = await coverImage(await load(post.cover, post, pdfFile));
  writeFileSync(join(outDir, "cover.webp"), coverPic.buffer);
  const coverUrl = apply ? await upload(`posts/${slug}/${post.imageDir}-cover.webp`, coverPic.buffer) : `(cover) ${coverPic.width}×${coverPic.height}`;

  for (const [name, spec] of Object.entries(post.images)) {
    const localUrl = `/images/${post.imageDir}/${name}`;
    if (!content.includes(`](${localUrl}`)) throw new Error(`${post.article} does not use ${name}`);
    const img = Array.isArray(spec)
      ? await bodyImage(await load(spec[0], post, pdfFile))
      : await collage(await Promise.all(spec.from.map((s) => load(s, post, pdfFile))), spec.grid, spec.cell);
    writeFileSync(join(outDir, name), img.buffer);
    const url = apply ? await upload(`posts/${slug}/${name}`, img.buffer) : localUrl;
    content = content.split(`](${localUrl}`).join(`](${url}#w=${img.width}&h=${img.height}`);
  }
  const leftover = content.match(/\]\(\/images\/[^)#\s]+(?=[)\s])/);
  if (leftover) throw new Error(`Picture without a file: ${leftover[0]}`);

  const payload = { ...post.fields, content, cover_url: coverUrl, etsy_url: "", status: "draft", published_at: post.publishAt };
  const words = content.replace(/!\[[^\]]*\]\([^)]*\)/g, "").split(/\s+/).filter(Boolean).length;
  if (!apply) {
    console.log(`plan  ${slug}  draft, date ${post.publishAt}  ${Object.keys(post.images).length + 1} pictures in ${outDir}`);
    console.log(`      ${words} words; title ${payload.title.length} / seo ${payload.seo_title.length} / desc ${payload.seo_description.length} / excerpt ${payload.excerpt.length} chars; cover ${coverUrl}`);
  } else {
    const { data, error } = await supabase.from("posts").insert(payload).select("slug,status,published_at").single();
    if (error) throw error;
    console.log(`saved /blog/${data.slug} as ${data.status}, date ${data.published_at}`);
  }
}
if (!apply) console.log("\nDry run only. Add --apply to upload the pictures and save the drafts.");
