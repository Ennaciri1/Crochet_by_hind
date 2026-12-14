import Link from "next/link";

/**
 * "Popular crochet patterns": a row of links on the home page to the posts people
 * actually find through Google, each labelled with the words they search for.
 *
 * Chosen from Search Console (90 days to 14 December 2026): these pages had the
 * most impressions, mostly on page 2–3 of Google (positions 5–36). The home page
 * is the page Google trusts most on a small site, so a link from it with plain,
 * descriptive words ("strawberry plush crochet pattern" rather than "read more")
 * helps those posts climb. Several of them had no link from the home page at all.
 *
 * Review the list every few months against Search Console → Performance → Pages.
 * The links point at published posts; `npm run seo:check` reports any that stops working.
 */
const POPULAR = [
  { href: "/blog/sunflower-granny-square-crochet-cardigan", label: "Sunflower granny square cardigan" },
  { href: "/blog/free-crochet-christmas-tree-ornament-pattern", label: "Christmas tree ornament crochet pattern" },
  { href: "/blog/crochet-strawberry-plush-pattern", label: "Strawberry plush crochet pattern" },
  { href: "/blog/crochet-hexagon-cardigan-ideas-for-fall", label: "Hexagon granny square cardigan" },
  { href: "/blog/hooded-duster-cardigan-crochet-pattern", label: "Hooded duster cardigan" },
  { href: "/blog/crochet-game-controller-pattern", label: "Crochet game controller" },
  { href: "/blog/crochet-gingerbread-man-amigurumi", label: "Gingerbread man amigurumi" },
  { href: "/blog/granny-square-cardigan-layout", label: "Granny square cardigan layout" },
  { href: "/blog/crochet-hook-sizes-chart", label: "Crochet hook sizes chart" },
];

export default function PopularPatterns() {
  return (
    <nav className="popular" aria-labelledby="popular-title">
      <h2 id="popular-title">Popular crochet patterns</h2>
      <ul>
        {POPULAR.map((p) => (
          <li key={p.href}>
            <Link href={p.href}>{p.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
