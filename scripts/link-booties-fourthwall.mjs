#!/usr/bin/env node
/**
 * Puts the Fourthwall product link into the Daisy Baby Booties post.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/link-booties-fourthwall.mjs
 *   Apply:                     node --env-file=.env.local scripts/link-booties-fourthwall.mjs --apply
 *
 * Why: the booties PDF is now on Fourthwall ($3.95), but the post only linked to Etsy. The site connects a
 * post and a product through the product link written in the article (the /admin "Fourthwall product link"
 * field cannot save until supabase/add-shop-url.sql has run). With the link in place:
 * - the /shop card gets "See the pattern on the blog", pointing at this post;
 * - the post's main button becomes "Buy the PDF · $3.95", with Etsy as "Also on Etsy";
 * - the post gets Product structured data with that real price.
 *
 * It adds one line under "## Get the Daisy Baby Booties Pattern", the same wording as the book sleeve post.
 * The anchor sentence must appear exactly once, so a post edited in /admin since is skipped rather than
 * guessed at. Running it twice is safe. Before writing, the old content is saved to
 * backups/posts/ (kept out of git), so the change can be undone by pasting it back.
 */
import { createClient } from "@supabase/supabase-js";
import { mkdirSync, writeFileSync } from "node:fs";

const APPLY = process.argv.includes("--apply");
const SLUG = "daisy-baby-booties-crochet-pattern";
const PRODUCT = "https://crochet-by-hind-shop.fourthwall.com/products/daisy-crochet-baby-booties-pattern-with-a-fold-over-sage-cuff";
const ANCHOR = "This is a digital download, not finished booties. Finished results vary with your yarn, hook size and tension.";
const LINE = `[Get the Daisy Baby Booties PDF on Fourthwall](${PRODUCT})`;

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const { data: post, error } = await supabase.from("posts").select("id, content, updated_at").eq("slug", SLUG).single();
if (error) throw error;

if (post.content.includes(PRODUCT)) {
  console.log("Already linked; nothing to do.");
  process.exit(0);
}
if (post.content.split(ANCHOR).length !== 2) {
  console.log("Skipped: the anchor sentence is missing or repeated (the post was edited since). Add the link by hand in /admin.");
  process.exit(1);
}

// Same line endings as the rest of the post (it was saved from Windows, with CRLF).
const eol = post.content.includes("\r\n") ? "\r\n" : "\n";
const content = post.content.replace(ANCHOR, `${ANCHOR}${eol}${eol}${LINE}`);
console.log(`${SLUG}: add under "Get the Daisy Baby Booties Pattern":\n  ${LINE}`);
if (!APPLY) {
  console.log("\nDry run. Add --apply to write it.");
  process.exit(0);
}

// Keep the content as it was, so the change can be undone.
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
mkdirSync("backups/posts", { recursive: true });
const backup = `backups/posts/${SLUG}-${stamp}.json`;
writeFileSync(backup, JSON.stringify({ slug: SLUG, id: post.id, updated_at: post.updated_at, content: post.content }, null, 2));
console.log(`Backup of the old content: ${backup}`);

// Only if nobody saved the post in the meantime.
const { data: saved, error: writeError } = await supabase
  .from("posts")
  .update({ content })
  .eq("id", post.id)
  .eq("updated_at", post.updated_at)
  .select("slug");
if (writeError) throw writeError;
console.log(saved.length ? "Saved. The post and /shop refresh within 5 minutes." : "Skipped: the post changed while this ran.");
