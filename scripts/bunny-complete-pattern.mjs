#!/usr/bin/env node
/**
 * Completes the free Floppy Ear Bunny pattern on its page, from the free PDF.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/bunny-complete-pattern.mjs
 *   Apply:                     node --env-file=.env.local scripts/bunny-complete-pattern.mjs --apply
 *
 * Why: the post says the full pattern is free, but its pattern card stopped after the ears and ended with
 * "Want to Finish Your Crochet Bunny?", sending readers to a paid Fourthwall product for the dress, bows and
 * assembly. The free PDF linked from the same post (public/downloads/floppy-ear-bunny-crochet-pattern.pdf,
 * pages 3–5) contains all three. This script:
 * - removes that section and its Fourthwall link;
 * - adds the PDF's Dress, Little bows, Back ties and "Put your bunny together" sections, in the PDF's own
 *   wording. The only changes are layout: each row on its own line with "Row N:" (the PDF says these are
 *   turned rows), its count in the page's "(24 sts)" style, a capital letter on a leading word and a full stop;
 * - repairs the first FAQ question, which was missing words ("Is the complete Floppy Ear Bunny pattern?").
 *
 * Nothing is invented: every row, count and step below can be read in the PDF. The old pattern and FAQ are
 * saved to backups/posts/ (kept out of git) before writing, and the write only happens if nobody saved the
 * post in the meantime. Running it twice is safe.
 */
import { createClient } from "@supabase/supabase-js";
import { mkdirSync, writeFileSync } from "node:fs";

const APPLY = process.argv.includes("--apply");
const SLUG = "floppy-ear-bunny-crochet-pattern";
const CUT_AT = "### Want to Finish Your Crochet Bunny?";
const OLD_QUESTION = "Is the complete Floppy Ear Bunny pattern?";
const NEW_QUESTION = "Is the complete Floppy Ear Bunny pattern on this page?";

// PDF page 3, "06 Dress · make 1 / ch 25", and page 4, "07 Little bows", "08 Back ties", "Put your bunny together".
const ADDED = `### Dress — pink or sage, make 1

Ch 25.

- **Row 1:** Sc in 2nd ch and across. *(24 sts)*
- **Row 2:** 24 sc. *(24 sts)*
- **Row 3:** 3 sc, ch 5, skip 5, 8 sc, ch 5, skip 5, 3 sc. *(24 sts)*
- **Row 4:** (3 sc, inc) × 6; work into each chain. *(30 sts)*
- **Row 5:** 30 sc. *(30 sts)*
- **Row 6:** (14 sc, inc) × 2. *(32 sts)*
- **Row 7:** 32 sc. *(32 sts)*
- **Row 8:** (dc, 2 dc in next st) × 16. *(48 sts)*
- **Row 9:** (dc in next 2 sts, 2 dc in next st) × 16. *(64 sts)*

Ch 1 and turn after Rows 1–6; ch 2 and turn after Rows 7–8. Keep back open. Row 3 total includes the 10 armhole chains. Fasten off after Row 9.

### Little bows — pink or sage, make 2

Ch 5.

- **Row 1:** Sc in 2nd ch and across; ch 1, turn. *(4 sts)*
- **Row 2:** 4 sc. Fasten off with a long tail.

Pinch center, wrap yarn 4–5 times and secure.

### Back ties — make 4

Ch 12 each. Sew one to each back edge at Rows 1 and 7.

### Put your bunny together

1. Sew open leg rims under body, near Rnds 2–5.
2. Sew arms to body sides near Rnds 10–12.
3. Match 18 neck stitches; sew head to body.
4. Sew ears near Head Rnds 4–6, behind the eyes.
5. Sew one bow over each ear base.
6. Slip arms through dress holes; tie back and shape skirt.
7. Secure seams and weave in all ends.`;

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const { data: post, error } = await supabase.from("posts").select("id, pattern, faq, updated_at").eq("slug", SLUG).single();
if (error) throw error;

if (post.pattern.includes("### Put your bunny together")) {
  console.log("Already complete; nothing to do.");
  process.exit(0);
}
if (post.pattern.split(CUT_AT).length !== 2) {
  console.log(`Skipped: "${CUT_AT}" is missing or repeated (the post was edited since).`);
  process.exit(1);
}

// Same line endings as the rest of the pattern (it was saved from Windows, with CRLF).
const eol = post.pattern.includes("\r\n") ? "\r\n" : "\n";
const kept = post.pattern.slice(0, post.pattern.indexOf(CUT_AT)).replace(/\s+$/, "");
const removed = post.pattern.slice(post.pattern.indexOf(CUT_AT));
const pattern = `${kept}${eol}${eol}${ADDED.replace(/\n/g, eol)}`;
const faq = post.faq.map((f) => (f.q === OLD_QUESTION ? { ...f, q: NEW_QUESTION } : f));
const faqChanged = faq.some((f, i) => f.q !== post.faq[i].q);

const show = (sign, text) => text.replace(/\r/g, "").split("\n").map((l) => `${sign} ${l}`).join("\n");
console.log(`${SLUG}: pattern card\n\nREMOVED (end of the pattern):\n${show("-", removed)}\n`);
console.log(`ADDED (after "Do not stuff. Flatten each ear…"):\n${show("+", ADDED)}\n`);
console.log(faqChanged ? `FAQ question 1:\n- ${OLD_QUESTION}\n+ ${NEW_QUESTION}\n` : "FAQ: unchanged (question already edited).\n");
if (!APPLY) {
  console.log("Dry run. Add --apply to write it.");
  process.exit(0);
}

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
mkdirSync("backups/posts", { recursive: true });
const backup = `backups/posts/${SLUG}-${stamp}.json`;
writeFileSync(backup, JSON.stringify({ slug: SLUG, id: post.id, updated_at: post.updated_at, pattern: post.pattern, faq: post.faq }, null, 2));
console.log(`Backup of the old pattern and FAQ: ${backup}`);

const { data: saved, error: writeError } = await supabase
  .from("posts")
  .update({ pattern, faq })
  .eq("id", post.id)
  .eq("updated_at", post.updated_at)
  .select("slug");
if (writeError) throw writeError;
console.log(saved.length ? "Saved. The post refreshes within 5 minutes." : "Skipped: the post changed while this ran.");
