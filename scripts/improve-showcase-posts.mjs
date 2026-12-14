#!/usr/bin/env node
/**
 * Rewrites two paid-pattern posts from the facts in their PDFs, 14 December 2026:
 * the Christmas gnome door hanger and the pocket garden dragon.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/improve-showcase-posts.mjs
 *   Apply:                     node --env-file=.env.local scripts/improve-showcase-posts.mjs --apply
 *
 * Why: at 376 and 403 words they were the thinnest pages left on the site, and
 * AdSense refused it twice for "low value content". The owner sent both PDFs
 * (source-photos/Christmas_Curly_Beard_Gnome_Crochet_Pattern_Premium.pdf and
 * source-photos/Pocket_Garden_Dragon_Pinterest/Pocket_Garden_Dragon.pdf), so each
 * post now says what is really in it: the parts, the yarn per color, the gauge,
 * the techniques. Both patterns are sold, so no row or round instructions appear
 * here, and the pictures of their pages (content/visual-guides/*-pdf-pages.jpg)
 * have every page after the cover blurred. Same approach as
 * scripts/improve-valentine-bear.mjs.
 *
 * The photos already in each post are kept as they are (they are labelled design
 * illustrations). A post edited in /admin after 12 December is skipped. Safe to
 * run twice.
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

const gnome = {
  slug: "christmas-gnome-door-hanger-crochet-pattern",
  lastEdit: "2026-12-12T18:18:06.639274+00:00",
  done: "## Skill Level and Techniques",
  file: "gnome-door-hanger-pdf-pages.jpg",
  size: "#w=1210&h=884",
  photos: 1,
  build: (pages, [photo]) => `A crochet gnome on the front door is a warm welcome all through December. This **Christmas gnome door hanger** has a red and cream striped hat, a long beard of corkscrew curls and a round beige nose, and at about **50 cm (20 in) tall**, not counting the hanging loop, it makes a real statement on a door.

It is a **paid digital PDF pattern** from Crochet by Henouda, sold on Fourthwall. The images are styled design illustrations of the finished gnome.

## What Is in the PDF

Seven A4 pages in US crochet terms, with 18 numbered steps:

- **Materials, gauge and abbreviations** on the first page, with the amount of yarn for each color
- **The striped hat:** two flat panels that narrow to a point, with a table of decrease rows and a stripe schedule
- **A reinforced hanging loop**, anchored through a small patch inside the back panel so it can take the weight
- **A ribbed brim**, worked in back loops and sewn around the base of the hat
- **The curly beard:** a flat backing and 34 corkscrew curls in three lengths, with a chart of where each curl is sewn
- **The trims:** a stuffed nose, two red baubles with gold caps, a three-tier mini tree, a gold star, holly leaves and berries, and a cream pompom
- **Final assembly and care**

![The seven pages of the Christmas gnome door hanger crochet pattern PDF, shown small, with the inside pages blurred](${pages} "The seven pages of the PDF: materials first, then the hat, the beard, the small trims and the final assembly. The inside pages are blurred here.")

## Yarn and Tools

The gnome uses worsted-weight (#4) yarn in six colors. Most of the cream goes into the beard.

| Color | Used for | Amount |
| --- | --- | --- |
| Red | hat stripes, hanging loop, baubles, berries | 100 g |
| Cream | hat stripes, brim, beard, pompom | 350 g |
| Beige | nose | 25 g |
| Green | mini tree, holly leaves | 25 g |
| Gold | star, bauble caps | 15 g |
| Brown | tree trunk | 5 g |

- **Hooks:** 4 mm (US G-6) for the hat, brim and beard, and 3.5 mm (US E-4) for the nose and the small trims. The [crochet hook sizes chart](/blog/crochet-hook-sizes-chart) has the UK sizes.
- **Also needed:** 30–50 g of stuffing, a yarn needle, scissors, stitch markers, a measuring tape, strong sewing thread, and a 5 cm (2 in) pompom maker or two cardboard rings. Seven small pearl beads for the tree are optional.

The gauge is 18 single crochet and 20 rows to 10 cm (4 in). It is worth checking: each hat panel comes out about 20 × 27 cm (8 × 10.6 in), and a looser fabric makes a longer gnome that weighs more on its loop.

${photo}

## Skill Level and Techniques

The pattern is rated **advanced beginner**. Most of it is single crochet in flat rows, and each new skill comes in a small piece:

- **Color changes in rows** for the hat stripes, made on the last yarn over of the row before
- **Back loop only rows** for the stretchy ribbed brim
- **Corkscrew curls:** working two single crochet into every chain makes the strip twist into a spiral by itself
- **Picots** on the holly leaves, and a few half double and double crochet stitches for the points of the star
- **Magic ring rounds** for the nose, baubles and berries
- **Whipstitch seams** and plenty of sewing: the beard alone means attaching 34 curls

If you have crocheted flat rows and one small stuffed shape, you can make it. New to notation like "(3 sc, inc) × 6"? [How to read a crochet pattern](/blog/how-to-read-a-crochet-pattern) explains it.

## Where to Hang It

- **On the front door**, where it greets visitors all season.
- **On an inside door or a wall**, away from damp and direct weather.
- **Beside the tree or above the mantel**, as part of a handmade Christmas corner.

It is a decorative item, not a toy, so hang it out of reach of very small children.

## Keeping It Nice for Next Christmas

- **Store it flat** in a box with tissue paper, so the beard curls keep their shape.
- **Keep it dry.** Damp storage is what spoils yarn decorations, so avoid basements and garages.
- **Clean it gently.** Spot-clean with cool water, blot, and let it dry flat. Do not machine wash or iron it.

## More Handmade Christmas Decor

For a matching set, add a [candy cane curly wreath](/blog/candy-cane-curly-wreath-crochet-ornament), a [fir tree garland](/blog/fir-tree-garland-crochet-pattern) or a [mosaic Christmas stocking](/blog/mosaic-crochet-christmas-stocking-pattern). Prefer something free? Try the [gingerbread ornament collection](/blog/free-christmas-crochet-patterns) or the [Christmas tree ornament](/blog/free-crochet-christmas-tree-ornament-pattern).

## Get the Gnome Door Hanger Pattern

This is an instant digital download; no finished item is shipped.

[Get the Christmas Gnome Door Hanger Pattern on Fourthwall](https://crochet-by-hind-shop.fourthwall.com/products/christmas-gnome-door-hanger-crochet-pattern)

New to PDF patterns? [How crochet PDF patterns work](/blog/how-crochet-pdf-patterns-work) explains the download and printing.`,
  faq: {
    q: "How much yarn do I need?",
    a: "Worsted-weight (#4) yarn in six colors: about 100 g red, 350 g cream, 25 g beige, 25 g green, 15 g gold and 5 g brown. Most of the cream goes into the curly beard.",
  },
};

const dragon = {
  slug: "pocket-dragon-crochet-pattern",
  lastEdit: "2026-12-12T18:18:53.674093+00:00",
  done: "## Skill Level and Techniques",
  file: "pocket-dragon-pdf-pages.jpg",
  size: "#w=1206&h=540",
  photos: 2,
  build: (pages, [side, front]) => `Meet the **Pocket Garden Dragon**: a small sage-green amigurumi with moss-green leaf wings, two golden buds sprouting from its head and a curved tail that curls beside its feet. A few embroidery stitches give it a sleepy expression and trace the veins on each leaf.

This is a **paid digital PDF pattern** from Crochet by Henouda, sold on Fourthwall. Here is everything you need to know before you buy. The images are design illustrations of the finished dragon.

## What Is in the PDF

Ten square pages in English, using US crochet terms:

- **Yarn and stitch notes**, with a scale guide for checking your fabric
- **Head and muzzle**, worked from the top of the head down, and a separate **body** worked up from the seated base, where the widest rounds make the belly
- **Two arms and two legs**
- **The tail** and two **bud horns**, each a main bud with a smaller side bud
- **Two leaf wings**, worked flat in rows from tip to base, with the vein embroidery
- **Three assembly pages:** the face, the seated pose, and a back-view diagram showing where the wings are sewn

![The ten pages of the pocket garden dragon crochet pattern PDF, shown small, with the inside pages blurred](${pages} "The ten pages of the PDF: yarn notes, a page for each part, then the face, the pose and the wing placement. The inside pages are blurred here.")

## Size, Yarn and Tools

- **Finished size:** about 4½–5 in (11.5–13 cm) tall when seated, measured to the horn tips. Yarn and tension affect the final size.
- **Yarn:** smooth sport-weight (#2) cotton in three colors: about 25 g of sage for the head, body, arms, legs and tail, 10 g of moss green for the wings, and 5 g of ochre for the horns.
- **Hook:** 2.5 mm, between US B-1 and C-2. The [crochet hook sizes chart](/blog/crochet-hook-sizes-chart) lists the sizes around it.
- **Other supplies:** dark brown embroidery floss, polyester stuffing, a stitch marker, a yarn needle, pins and scissors.

The PDF's scale guide is about 6 single crochet across and 7 rounds high per inch (2.5 cm). Work tightly: if the stuffing shows between the stitches, go down a hook size.

${side}

## Skill Level and Techniques

This is an **intermediate** project. If you have finished a simpler amigurumi, such as the [crochet gingerbread man](/blog/crochet-gingerbread-man-amigurumi), the dragon is a good next step. You will use:

- **Magic ring and continuous spiral rounds** for every rounded piece, with a marker moved up each round
- **Flat rows** for the wings, increasing and then decreasing at the edges to make the leaf shape
- **Backstitch embroidery** in sage for the veins on each moss-green wing
- **An embroidered face:** two upside-down V shapes for the sleepy closed eyes, and two short stitches for the nostrils
- **Joining the head to the body stitch by stitch**, one stitch of each rim at a time, which keeps the neck firm
- **Careful placement:** pins first, then the legs, arms, tail and wings, with the back-view diagram for the wings

The arms, legs and tail are small pieces, so good light and a stitch marker make them much easier. If notation like "(2 sc, inc) × 6" is new to you, [how to read a crochet pattern](/blog/how-to-read-a-crochet-pattern) explains it.

${front}

## Color and Gift Ideas

The garden palette is what makes this dragon: a soft sage body, darker leaf wings and warm ochre buds. Keep the wings a shade darker than the body so the leaf shapes stand out.

The same three-shade idea works in other colors: a pale blue body with deeper blue wings for a winter dragon, or a soft pink body with the same green leaves. Keep the body light, the wings darker and the horns a warm contrast.

At palm size, it is a sweet desk companion or a gift for anyone who loves dragons, plants or both. More small makes are in my list of [small crochet gifts](/blog/small-crochet-gifts), and the [crochet game controller](/blog/crochet-game-controller-pattern) is another playful amigurumi.

## Get the Pocket Dragon Pattern

Your purchase includes the downloadable pattern only. Please do not copy, share or resell the PDF.

[Get the Pocket Dragon Crochet Pattern on Fourthwall](https://crochet-by-hind-shop.fourthwall.com/products/pocket-dragon-crochet-pattern-pdf)

New to PDF patterns? [How crochet PDF patterns work](/blog/how-crochet-pdf-patterns-work) explains the download and printing.`,
  faq: {
    q: "What skill level is it?",
    a: "Intermediate. You work in continuous rounds, shape the wings in flat rows, embroider the face and the leaf veins, and sew the pieces together.",
  },
};

const words = (md) => md.replace(/!\[[^\]]*\]\([^)]*\)/g, "").split(/\s+/).filter(Boolean).length;

for (const p of [gnome, dragon]) {
  const { data: post, error } = await supabase.from("posts").select("id, content, faq, updated_at").eq("slug", p.slug).single();
  if (error) throw error;
  if (post.content.includes(p.done)) { console.log(`– ${p.slug}: already done`); continue; }
  if (new Date(post.updated_at).getTime() !== new Date(p.lastEdit).getTime()) {
    console.log(`– ${p.slug}: skipped, edited in /admin on ${post.updated_at} after this change was written`);
    continue;
  }
  // The photos already in the post, kept with their alt text and size hints.
  const photos = post.content.split("\n").filter((l) => /^!\[[^\]]*\]\([^)]+\)$/.test(l.trim()));
  if (photos.length !== p.photos) {
    console.log(`– ${p.slug}: skipped, expected ${p.photos} photo(s) in the post and found ${photos.length}`);
    continue;
  }
  const faq = [...(post.faq ?? [])];
  if (!faq.some((f) => f.q === p.faq.q)) faq.push(p.faq);
  console.log(`  ${p.slug}: ${words(p.build("", photos))} words (was ${words(post.content)}), + picture of the PDF pages, ${faq.length} FAQ answers`);
  if (!APPLY) continue;
  const path = `posts/${p.slug}/${Date.now()}-${p.file}`;
  const up = await supabase.storage.from("images").upload(path, readFileSync(new URL(`../content/visual-guides/${p.file}`, import.meta.url)), {
    contentType: "image/jpeg",
    cacheControl: "31536000",
    upsert: false,
  });
  if (up.error) throw up.error;
  const { error: e } = await supabase
    .from("posts")
    .update({ content: p.build(`${PUBLIC}/${path}${p.size}`, photos), faq, updated_at: new Date().toISOString() })
    .eq("id", post.id);
  if (e) throw e;
}
console.log(`\n${APPLY ? "Applied. Pages refresh within 5 minutes." : "Preview only. Add --apply to write."}`);
