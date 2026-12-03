// One-time editorial update for PDF preview articles. Run with:
//   node --env-file=.env.local scripts/improve-preview-content.mjs
//   node --env-file=.env.local scripts/improve-preview-content.mjs --apply
// The default is a dry run. The pre-edit rows are backed up in /tmp on apply.
import { writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const edits = {
  "hooded-duster-cardigan-crochet-pattern": {
    before: "## What Is Inside the Pattern",
    section: `## Check the fit before starting a long cardigan

This PDF uses a size Small sample and gives adjustment notes rather than a graded size chart. Before buying yarn, measure a cardigan you already like: the width across the chest, the sleeve length from shoulder to cuff, and the distance from shoulder to hem. Compare those numbers with your intended finished fit, not just your usual clothing size. A duster needs enough room to move over the clothes you plan to wear underneath.

Make a small swatch in your chosen yarn and wash it the way you will wash the cardigan. Measure it after it has dried. If the fabric grows or feels too open, changing the hook or yarn will affect both the finished width and the amount of yarn needed. Keep your measurements beside the instructions as you work the fronts, back and sleeves.`,
  },
  "mosaic-crochet-christmas-stocking-pattern": {
    before: "## What Is Inside the Pattern",
    section: `## A small colorwork check before the stocking

If mosaic crochet is new to you, try a small sample in the two yarns before starting the stocking. Work a few rounds with one color at a time and watch whether your stitches stay the same height as you change colors. Loose stitches can blur the diamond edges; very tight stitches can make the tube pull in. You can unravel the sample and reuse the yarn once you are happy with the fabric.

Keep a removable marker at the beginning of each round and mark the heel-opening round separately. The heel is added later, so that opening is easier to recognize when it is clearly marked before the leg grows. This small sample helps you test the yarn and tension before making a full-size stocking.`,
  },
  "crochet-motorcycle-keychain-pattern": {
    before: "## What Is Inside the Pattern",
    section: `## Lay out the bike before attaching the ring

Small parts are easier to correct while they are still loose. Place the two wheels on a flat surface and check that their centers line up. Arrange the fuel tank, seat and exhaust above them before sewing; view the layout from both sides so the silhouette reads as a motorcycle. If a wheel sits higher than the other, move it before tightening the joining stitches.

The key ring will take more pulling than a decorative seam. Attach it through a firm part of the assembled bike and give it a gentle tug before putting it on keys or a bag. Tuck in the yarn ends and check that the small pieces are secure. This is a decorative yarn keychain; it is not designed as a toy for very young children.`,
  },
  "crochet-gingerbread-man-amigurumi": {
    before: "## What Is Inside the Pattern",
    section: `## Plan the face and decorations

Before embroidering, place two removable pins or short contrasting yarn markers where you want the eyes. Look at the figure from the front, then turn it sideways: the smile and eyes can appear uneven when the stuffing changes the shape of the head. Adjust the markers until the face looks balanced, and only then stitch the expression in place. The same dry run helps with the bow tie and hat.

Use the yarn needle to bury each finishing end inside the stuffed body rather than leaving a short tail outside. If the gingerbread man will be handled often, check the hat, bow and other small decorations after sewing. For a child's decoration, keep every attached part secure and supervise use around small children.`,
  },
  "crochet-strawberry-plush-pattern": {
    before: "## What Is Inside the Pattern",
    section: `## Tips for working with chenille yarn

Chenille hides the top loops of a stitch more than smooth cotton does. Put a removable marker in the first stitch of every spiral round and count the stitches before moving the marker. If you lose your place, pause and trace the last complete round instead of guessing where the next increase or decrease belongs. Pulling hard on the yarn can strip its fuzzy surface, so leave a comfortable tail for closing and sewing.

Before adding the white seeds, mark a few guide lines down the stuffed strawberry with removable thread. Space the embroidered V shapes between those guides and stagger the next row, rather than lining every seed up directly below the last. Remove the guides when the spacing looks right.`,
  },
  "chunky-crochet-storage-basket-pattern": {
    before: "## What Is Inside the Pattern",
    section: `## Check the base and handles as you work

Set the round base on a table before beginning the walls. It should lie mostly flat. If it ripples, the fabric may have too much width for the current round; if it cups, it may be too tight. Check the round count and your tension against the PDF before continuing, because a wavy base is harder to correct once the walls are tall. A large stitch marker is especially useful with bulky yarn, where the start of a round can be hard to spot.

When you reach the top band, lay the basket flat and mark the two handle positions before crocheting the openings. Compare the distance from each handle to the nearest side so the basket lifts evenly. After finishing, put in a light load first and check the handles before using it for heavier yarn or towels.`,
  },
  "fir-tree-garland-crochet-pattern": {
    before: "## Color Ideas",
    section: `## Plan the length of your garland

Make one tree first and measure its width after it has been laid flat. Then decide how much space you want between trees. For example, eight trees that each measure 9 cm wide, with 6 cm between neighbors, need about 114 cm of display space: 8 × 9 cm for the trees plus 7 × 6 cm for the gaps. Add extra twine at both ends for tying or hanging. Measuring your own first tree matters more than relying on the sample dimensions, because yarn and tension change the result.

Lay the finished trees in their color order before threading the twine. Move the colors around until the repeats look balanced, then mark the gaps on the twine. If the garland will hang where people can touch it, check that each topper and hanging loop is secure.`,
  },
  "candy-cane-curly-wreath-crochet-ornament": {
    before: "## Get the Pattern",
    section: `## Check the shape before tying the bow

Lay the red and cream curls next to each other before joining them. If one strip is longer, adjust its position so the colors stay evenly spaced around the ring instead of bunching at one side. Twist them gently together, form a circle and hold the ends temporarily with a stitch marker. This lets you check the size and the stripe direction before securing the join.

Put the hanging loop at the join so the wreath hangs with its neatest side facing out. Test it on a hook before adding the ribbon; if it tilts, move the loop slightly rather than trying to hide the tilt with a bow. This finishing check also works with other color pairs.`,
  },
};

const apply = process.argv.includes("--apply");
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const slugs = Object.keys(edits);
const { data: posts, error } = await supabase.from("posts")
  .select("id, slug, status, content, pattern, excerpt, seo_description, updated_at")
  .in("slug", slugs);
if (error) throw error;
if (posts.length !== slugs.length) throw new Error(`Expected ${slugs.length} posts, found ${posts.length}`);

const updates = posts.map((post) => {
  if (post.status !== "published" || post.pattern?.trim()) throw new Error(`Unexpected post state: ${post.slug}`);
  const edit = edits[post.slug];
  const marker = edit.section.split("\n")[0];
  if (post.content.includes(marker)) return { post, content: post.content, skipped: true };
  const at = post.content.indexOf(edit.before);
  if (at < 0 || post.content.indexOf(edit.before, at + 1) >= 0) throw new Error(`Anchor not unique: ${post.slug}`);
  const newline = post.content.includes("\r\n") ? "\r\n" : "\n";
  const section = edit.section.replaceAll("\n", newline);
  const content = post.content.slice(0, at) + section + newline + newline + post.content.slice(at);
  return { post, content, skipped: false };
});

for (const { post, skipped, content } of updates) {
  console.log(`${skipped ? "Already updated" : apply ? "Updating" : "Would update"}: ${post.slug} (+${content.length - post.content.length} chars)`);
}
if (!apply) process.exit(0);

const backup = `/tmp/crochet-preview-content-before-${new Date().toISOString().replaceAll(":", "-")}.json`;
writeFileSync(backup, JSON.stringify(posts, null, 2), { mode: 0o600 });
console.log(`Backup: ${backup}`);

for (const { post, skipped, content } of updates) {
  if (skipped) continue;
  const { data: changed, error: updateError } = await supabase.from("posts")
    .update({ content, updated_at: new Date().toISOString() })
    .eq("id", post.id)
    .eq("updated_at", post.updated_at)
    .select("id");
  if (updateError) throw new Error(`${post.slug}: ${updateError.message}`);
  if (changed?.length !== 1) throw new Error(`${post.slug}: post changed during update; see backup`);
}
