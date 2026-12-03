// Publish the maker-tested bunny pattern after its versioned images and PDF
// have been deployed. Run: node --env-file=.env.local scripts/publish-free-floppy-ear-bunny.mjs
import { createClient } from "@supabase/supabase-js";
import { readFileSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const slug = "floppy-ear-bunny-crochet-pattern";
const assets = [
  "/images/free-floppy-ear-bunny/pink-sage-bunnies.jpeg",
  "/images/free-floppy-ear-bunny/pink-bunny-closeup.jpeg",
  "/images/free-floppy-ear-bunny/bunny-pieces.jpeg",
  "/images/free-floppy-ear-bunny/bunny-colorways.jpeg",
  "/downloads/floppy-ear-bunny-crochet-pattern.pdf",
];
const content = readFileSync(join(root, "content/free-patterns/floppy-ear-bunny-article.md"), "utf8").trim();
const pattern = readFileSync(join(root, "content/free-patterns/floppy-ear-bunny-pattern.md"), "utf8").trim();

if (!content.includes(assets[4]) || !pattern.includes("### Put your bunny together")) {
  throw new Error("Bunny content is incomplete; publication stopped.");
}
for (const path of assets) {
  const response = await fetch(`https://www.crochethenouda.com${path}`, { method: "HEAD", cache: "no-store" });
  if (!response.ok) throw new Error(`Asset is not live yet: ${path} (${response.status})`);
}

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const { data: existing, error: readError } = await supabase.from("posts").select("*").eq("slug", slug).single();
if (readError || !existing) throw readError ?? new Error(`Missing draft: ${slug}`);

const backupDir = mkdtempSync(join(tmpdir(), "crochet-bunny-backup-"));
writeFileSync(join(backupDir, `${slug}.json`), JSON.stringify(existing, null, 2), { mode: 0o600 });

const now = new Date().toISOString();
const payload = {
  category: "free-patterns",
  status: "published",
  published_at: now,
  updated_at: now,
  title: "Floppy Ear Bunny Crochet Pattern: Pink or Sage Dress",
  excerpt: "Make a soft floppy ear bunny with a removable ruffled dress. Get every stitch count, assembly step and the printable PDF free.",
  content,
  pattern,
  cover_url: assets[0],
  cover_alt: "Two cream floppy ear crochet bunnies wearing pink and sage dresses",
  difficulty: "easy",
  yarn: "Super bulky chenille in cream, plus pink or sage for the dress and bows",
  hook: "4 mm",
  gauge: "12 sc × 14 rounds per 10 cm (4 in)",
  finished_size: "Approximately 22–25 cm (8.5–10 in); varies with yarn and tension",
  time_estimate: "",
  materials: [
    "Cream chenille, approximately 80–120 g",
    "Pink or sage chenille, approximately 25–40 g",
    "4 mm crochet hook",
    "Polyester stuffing",
    "Stitch marker, scissors and yarn needle",
    "10–12 mm safety eyes or yarn to embroider eyes",
    "Brown yarn for the nose and mouth",
    "Smooth matching yarn for sewing",
  ],
  abbreviations: [
    "MR – magic ring",
    "ch – chain",
    "sc – single crochet",
    "dc – double crochet",
    "inc – 2 sc in the same stitch",
    "inv dec – single-crochet 2 stitches together through front loops",
    "sl st – slip stitch",
    "st(s) – stitch(es)",
    "rnd – round",
  ].join("\n"),
  faq: [
    {
      q: "Is the complete Floppy Ear Bunny pattern free?",
      a: "Yes. All stitch counts and assembly steps are on this page, and the printable PDF can be downloaded free without signing up.",
    },
    {
      q: "Can I use a different yarn?",
      a: "Yes, but the bunny's size and the dress fit will change. Check that your fabric is firm enough to hold the stuffing and adjust the hook size if needed.",
    },
    {
      q: "Is this bunny suitable for a child under three?",
      a: "Embroider the eyes instead of using plastic safety eyes, and omit hard buttons or other small details for a bunny intended for a child under three.",
    },
  ],
  tags: [
    "free crochet bunny pattern",
    "floppy ear bunny",
    "amigurumi bunny",
    "chenille bunny",
    "crochet bunny dress",
  ],
  etsy_url: "",
  seo_title: "Free Floppy Ear Bunny Crochet Pattern + PDF | Crochet by Hind",
  seo_description: "Crochet a floppy ear bunny in a pink or sage dress. Full free amigurumi pattern, stitch counts, assembly photos and printable PDF. US terms.",
};

const { data: updated, error: writeError } = await supabase
  .from("posts")
  .update(payload)
  .eq("id", existing.id)
  .select("slug,status,category,published_at")
  .single();
if (writeError) throw writeError;
console.log(`Published /blog/${updated.slug} as ${updated.category} at ${updated.published_at}`);
console.log(`Previous row saved to ${backupDir}`);
