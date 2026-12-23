#!/usr/bin/env node
/**
 * On-page SEO pass of 23 December 2026, from Search Console (90 days) and an internal-link count.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/seo-pass-2026-12-23.mjs
 *   Apply:                     node --env-file=.env.local scripts/seo-pass-2026-12-23.mjs --apply
 *
 * Why each change, in plain words:
 * - Cardigan layout: people search "how many granny squares for a size 8 kids cardigan" (position 5) and
 *   "how many granny squares for a cardigan" (10–11). The post explained the method but gave no numbers
 *   by size. It now has a width chart for children's and women's sizes and a worked size 8 example.
 * - Floppy ear bunny: searchers type "free floppy bunny crochet pattern pdf" (position 8); the title never
 *   said "free" or "PDF", although both are true.
 * - Joining squares: "how to join crochet squares" shows the post at position 8 with no clicks; the post
 *   only ever said "granny squares".
 * - Game controller (our most-clicked page): its top query is "crochet game controller pattern free". The
 *   pattern is paid, so an honest FAQ answer says so and points to a free amigurumi instead.
 * - Internal links: seven posts had no link from any other post. Links are added where a reader would
 *   naturally want the next project.
 *
 * Every text change replaces one exact sentence that must appear exactly once, so a post edited in /admin
 * since is skipped rather than guessed at. Running it twice is safe.
 */
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

// ---------- 1. Granny square cardigan layout: size chart + kids' size 8 example ----------
const LAYOUT_ANCHOR = "## Assembling the Panels";
const LAYOUT_SECTION = `## How Many Squares Across: a Size Chart

The width is where most people get stuck, so here are starting points for common sizes. The chest measurements are the Craft Yarn Council's standard body sizes. The back width adds **4 in (10 cm)** of ease for children and **6 in (15 cm)** for women, then halves it, as in step 3 above. Each count is rounded to the nearest whole square, with the back width it gives in brackets.

| Size | Chest | Back width to aim for | 4-in (10 cm) squares | 5-in (12.5 cm) squares | 6-in (15 cm) squares |
|---|---|---|---|---|---|
| Child 2 | 21 in (53 cm) | 12½ in | 3 (12 in) | 3 (15 in) | 2 (12 in) |
| Child 4 | 23 in (58.5 cm) | 13½ in | 3 (12 in) | 3 (15 in) | 2 (12 in) |
| Child 6 | 25 in (63.5 cm) | 14½ in | 4 (16 in) | 3 (15 in) | 2 (12 in) |
| Child 8 | 26½ in (67 cm) | 15¼ in | 4 (16 in) | 3 (15 in) | 3 (18 in) |
| Child 10 | 28 in (71 cm) | 16 in | 4 (16 in) | 3 (15 in) | 3 (18 in) |
| Women XS | 28–30 in | 17½ in | 4 (16 in) | 4 (20 in) | 3 (18 in) |
| Women S | 32–34 in | 19½ in | 5 (20 in) | 4 (20 in) | 3 (18 in) |
| Women M | 36–38 in | 21½ in | 5 (20 in) | 4 (20 in) | 4 (24 in) |
| Women L | 40–42 in | 23½ in | 6 (24 in) | 5 (25 in) | 4 (24 in) |
| Women 1X | 44–46 in | 25½ in | 6 (24 in) | 5 (25 in) | 4 (24 in) |

Each front is then about half the back, rounded down (step 4). When the back comes out at an odd number, the fronts get narrow: a 3-square back has 1-square fronts. If that happens, a smaller square, a wider front band or one more square on the back gives a better fit than forcing it. The chart is for width only; count the length and sleeves from the wearer's own measurements.

## Example: a Kids' Size 8 Granny Square Cardigan

A size 8 child has a 26½ in (67 cm) chest. With 4 in of ease the cardigan measures about 30½ in around, so the back should be about 15¼ in wide. With **4-inch blocked squares**:

- **Back:** 15¼ ÷ 4 ≈ **4 squares wide** (16 in).
- **Fronts:** **2 squares wide** each, so the body measures 16 + 8 + 8 = 32 in around before the front band.
- **Length:** for a body of 16 in without ribbing, **4 rows** of squares: 16 on the back and 8 on each front.
- **Sleeves:** for 12 in around the upper arm with room to move, **3 squares across**; for about 12 in from shoulder to cuff, **3 squares down**, so 9 per sleeve.

That comes to 16 + 8 + 8 + 9 + 9 = **50 squares**. The length and sleeve numbers are examples: children of the same size differ a lot in height and arm length, so measure the child, or a cardigan that fits them now, before you count rows. To make it last more than one winter, add a row of squares to the body and sleeves and fold the cuffs back at first.

With 5-inch squares the numbers fall awkwardly for this size: a 3-square back gives 15 in, but 1-square fronts leave the body too narrow. That is a good reason to choose the square size after you know the measurements.

`;
const LAYOUT_FAQ_OLD = "Can I use this layout for a child's cardigan?";
const LAYOUT_FAQ = [
  {
    q: "Can I use this layout for a child's cardigan?",
    a: "Yes. The five panels are the same at every size. Use the size chart in this post for the width, then count the length and sleeves from the child's own measurements. Smaller squares, made with thinner yarn or fewer rounds, make the numbers easier to fit.",
  },
  {
    q: "How many granny squares for a size 8 kids cardigan?",
    a: "With 4-inch blocked squares, about 50: a back 4 squares wide and 4 tall, two fronts of 2 by 4, and two sleeves of 3 by 3. That assumes a 16-inch body and 12-inch sleeves, so measure the child and adjust the rows.",
  },
];

// ---------- internal links: one exact sentence → the same sentence plus a link ----------
const LINKS = [
  ["crochet-gingerbread-man-amigurumi",
    "For stocking stuffers and last-minute ideas, see [small crochet gifts](/blog/small-crochet-gifts).",
    " If you like making amigurumi, the free [floppy ear bunny pattern](/blog/floppy-ear-bunny-crochet-pattern) has every round written out."],
  ["crochet-motorcycle-keychain-pattern",
    "or browse my list of [small crochet gifts](/blog/small-crochet-gifts).",
    " Gamers will like the [crochet game controller](/blog/crochet-game-controller-pattern), and a pair of [matching heart keychains](/blog/matching-heart-keychains-crochet-pattern) is another small gift for a key ring."],
  ["jack-o-lantern-crochet-crop-top",
    "it's a quick one for the table.",
    " For summer, the free [checkered bucket hat](/blog/crochet-bucket-hat-ideas) is another worsted cotton project."],
  ["mosaic-crochet-christmas-stocking-pattern",
    "or the [Fir Tree Garland](/blog/fir-tree-garland-crochet-pattern).",
    " For the front door, there is a [Scandinavian Christmas gnome door hanger](/blog/christmas-gnome-door-hanger-crochet-pattern) with a curly beard."],
  ["crochet-bookmark-patterns",
    "A bookmark and a matching [crochet book sleeve](/blog/crochet-book-sleeve-pattern) make a lovely set for a reader.",
    " Cat lovers can also make [three flat cat bookmarks](/blog/three-flat-cat-bookmarks-crochet-pattern): a tuxedo, a ginger tabby and a calico."],
  ["valentine-teddy-bear-crochet-pattern",
    "has projects you can finish in an evening.",
    " Or crochet a pair of [matching heart keychains](/blog/matching-heart-keychains-crochet-pattern), one to keep and one to give."],
  ["crochet-mesh-hat-openwork-summer-styles",
    "explains the terms these patterns use.",
    " Prefer a closed fabric? The free [checkered bucket hat](/blog/crochet-bucket-hat-ideas) is worked in the round from the top down, with no seams."],
  ["crochet-bucket-hat-ideas",
    "and how a bucket hat is built.",
    " For an airy summer version, see these [openwork mesh hat styles](/blog/crochet-mesh-hat-openwork-summer-styles)."],
  ["crochet-strawberry-plush-pattern",
    "so leave a comfortable tail for closing and sewing.",
    " For a free chenille project to practice on, the [floppy ear bunny](/blog/floppy-ear-bunny-crochet-pattern) has every round written out."],
  ["how-to-join-granny-squares",
    "Some stretch, some stay firm.",
    " The same four joins work for any crochet squares, classic granny squares or solid ones."],
];

const once = (text, s) => text.split(s).length - 1 === 1;
const changes = [
  {
    slug: "granny-square-cardigan-layout",
    done: (p) => p.content.includes("## Example: a Kids' Size 8 Granny Square Cardigan"),
    patch: (p) => {
      if (!once(p.content, LAYOUT_ANCHOR)) return null;
      const faq = p.faq ?? [];
      const at = faq.findIndex((f) => f.q === LAYOUT_FAQ_OLD);
      if (at < 0) return null;
      return {
        content: p.content.replace(LAYOUT_ANCHOR, LAYOUT_SECTION + LAYOUT_ANCHOR),
        faq: [...faq.slice(0, at), ...LAYOUT_FAQ, ...faq.slice(at + 1)],
      };
    },
  },
  {
    slug: "floppy-ear-bunny-crochet-pattern",
    done: (p) => p.seo_title === "Floppy Ear Bunny Crochet Pattern: Free PDF, Pink or Sage Dress",
    patch: (p) => ({
      seo_title: "Floppy Ear Bunny Crochet Pattern: Free PDF, Pink or Sage Dress",
      seo_description:
        "Free floppy ear bunny crochet pattern with a pink or sage dress: every round with stitch counts, assembly tips and a free printable PDF. US terms.",
      faq: [
        ...(p.faq ?? []),
        { q: "Is the floppy bunny pattern really free?", a: "Yes. The full pattern is on this page and the printable PDF is a free download, with no purchase or email required." },
      ],
    }),
  },
  {
    slug: "how-to-join-granny-squares",
    done: (p) => p.seo_description.startsWith("How to join crochet squares together"),
    patch: () => ({
      seo_description:
        "How to join crochet squares together: slip stitch, single crochet, whip stitch or join-as-you-go, how each seam looks and how to keep it flat.",
    }),
  },
  {
    slug: "crochet-game-controller-pattern",
    done: (p) => (p.faq ?? []).some((f) => f.q === "Is there a free version of this game controller pattern?"),
    patch: (p) => ({
      faq: [
        ...(p.faq ?? []),
        {
          q: "Is there a free version of this game controller pattern?",
          a: "No. The controller is a paid PDF pattern, which helps keep the free patterns on this blog going. For a free amigurumi to start with, try the floppy ear bunny pattern on this blog, with every round written out.",
        },
      ],
    }),
  },
  {
    // The brand is "Crochet by Henouda" everywhere since 12 December; this post was published after the rename.
    slug: "three-flat-cat-bookmarks-crochet-pattern",
    done: (p) => !p.seo_title.includes("Crochet by Hind"),
    patch: (p) => ({ seo_title: p.seo_title.replace("Crochet by Hind", "Crochet by Henouda") }),
  },
  ...LINKS.map(([slug, find, add]) => ({
    slug,
    done: (p) => p.content.includes(find + add),
    patch: (p) => (once(p.content, find) ? { content: p.content.replace(find, find + add) } : null),
  })),
];

// Several changes can touch one post: apply them in order to the same in-memory copy.
const posts = new Map();
let changed = 0;
for (const c of changes) {
  let post = posts.get(c.slug);
  if (!post) {
    const { data, error } = await supabase.from("posts").select("id, slug, content, faq, seo_title, seo_description").eq("slug", c.slug).single();
    if (error) throw error;
    post = { ...data, patch: {} };
    posts.set(c.slug, post);
  }
  const current = { ...post, ...post.patch };
  if (c.done(current)) { console.log(`– ${c.slug}: already done`); continue; }
  const patch = c.patch(current);
  if (!patch) { console.log(`– ${c.slug}: skipped, the text to change was not found exactly once`); continue; }
  Object.assign(post.patch, patch);
  changed++;
  console.log(`  ${c.slug}: ${Object.keys(patch).join(", ")}`);
}
if (APPLY) {
  for (const post of posts.values()) {
    if (!Object.keys(post.patch).length) continue;
    const { error } = await supabase.from("posts").update({ ...post.patch, updated_at: new Date().toISOString() }).eq("id", post.id);
    if (error) throw error;
  }
}
console.log(`\n${APPLY ? "Applied" : "Would apply"} ${changed} change(s).${APPLY ? " Pages refresh within 5 minutes." : " Add --apply to write."}`);
