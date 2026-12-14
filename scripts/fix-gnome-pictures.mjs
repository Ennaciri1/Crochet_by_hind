#!/usr/bin/env node
/**
 * Makes the gnome door hanger post show the gnome its PDF actually makes, 14 December 2026.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/fix-gnome-pictures.mjs
 *   Apply:                     node --env-file=.env.local scripts/fix-gnome-pictures.mjs --apply
 *
 * Why: the pattern sold on Fourthwall (Christmas_Curly_Beard_Gnome_Crochet_Pattern_Premium.pdf,
 * and the product text: "a red striped hat and a curly beard") makes a gnome with a red
 * and cream striped hat, a pompom, holly, a gold star, baubles and a mini tree. The post's
 * cover and its one photo showed a different gnome: a plain red hat with snowflakes and
 * pine cones, with "Crochet Gnome Wall Hanging" written over it. A buyer would expect
 * the wrong thing. The new pictures come from the PDF's own illustrations:
 *   content/visual-guides/gnome-door-hanger-cover.jpg   the finished gnome, cropped 4:5
 *   content/visual-guides/gnome-door-hanger-parts.jpg   hat panels, curls, trims, finished gnome
 * The old files stay in storage, unused. Skips the post if the old pictures are gone
 * (edited in /admin since). Safe to run twice.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be in .env.local.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });
const PUBLIC = `${url}/storage/v1/object/public/images`;

const SLUG = "christmas-gnome-door-hanger-crochet-pattern";
const OLD_COVER = "christmas-gnome-door-hanger-crochet-pattern-cover.jpg";
const OLD_PHOTO = "christmas-gnome-door-hanger-crochet-pattern-1.jpg";
const COVER_ALT =
  "Illustration of the crochet Christmas gnome door hanger: a red and cream striped hat with a pompom, holly, a gold star, two red baubles, a mini tree and a curly cream beard";
const PARTS_ALT =
  "Illustrations from the Christmas gnome pattern: two striped hat panels, corkscrew curls being sewn to the beard backing, the baubles, tree, star, holly and pompom, and the finished gnome";
const PARTS_CAPTION =
  "Illustrations from the PDF: the two hat panels, the corkscrew curls, the small trims and the finished gnome.";

const file = (name) => readFileSync(new URL(`../content/visual-guides/${name}`, import.meta.url));

const { data: post, error } = await supabase.from("posts").select("id, content, cover_url").eq("slug", SLUG).single();
if (error) throw error;
if (post.content.includes("gnome-door-hanger-parts.jpg")) {
  console.log("– already done");
  process.exit(0);
}
const lines = post.content.split("\n");
const at = lines.findIndex((l) => l.includes(OLD_PHOTO));
if (!post.cover_url.endsWith(OLD_COVER) || at === -1 || lines.filter((l) => l.includes(OLD_PHOTO)).length !== 1) {
  console.log("– skipped: the post's pictures were changed in /admin since this was written");
  process.exit(0);
}
console.log(`  ${SLUG}: new cover (striped-hat gnome), snowflake-gnome photo replaced by the PDF's illustrations`);
if (APPLY) {
  const stamp = Date.now();
  const coverPath = `posts/${SLUG}/${stamp}-gnome-door-hanger-cover.jpg`;
  const partsPath = `posts/${SLUG}/${stamp}-gnome-door-hanger-parts.jpg`;
  for (const [path, name] of [[coverPath, "gnome-door-hanger-cover.jpg"], [partsPath, "gnome-door-hanger-parts.jpg"]]) {
    const up = await supabase.storage
      .from("images")
      .upload(path, file(name), { contentType: "image/jpeg", cacheControl: "31536000", upsert: false });
    if (up.error) throw up.error;
  }
  // A cover gets no size hint: it would end up inside the optimizer URL (see lib/images.ts).
  lines[at] = `![${PARTS_ALT}](${PUBLIC}/${partsPath}#w=1048&h=1048 "${PARTS_CAPTION}")`;
  const { error: e } = await supabase
    .from("posts")
    .update({ content: lines.join("\n"), cover_url: `${PUBLIC}/${coverPath}`, cover_alt: COVER_ALT, updated_at: new Date().toISOString() })
    .eq("id", post.id);
  if (e) throw e;
}
console.log(`\n${APPLY ? "Applied. The page refreshes within 5 minutes." : "Preview only. Add --apply to write."}`);
