import { difficultyLabel } from "@/lib/utils";
import type { Post } from "@/lib/types";

/**
 * The facts a buyer looks for first, near the top of a paid PDF preview: price,
 * page count, skill level, finished size, yarn and hook.
 *
 * Nothing here is typed twice. The price is the live one from the Fourthwall
 * catalog (or a link to Etsy, whose prices the site cannot read). The page count
 * is what the article itself says. The rest comes from the post's fields in
 * /admin. A fact that is not known is simply left out, never guessed.
 */
export default function PdfAtAGlance({
  post,
  price,
  pages,
  etsyUrl,
}: {
  post: Post;
  /** Live Fourthwall price, e.g. "$3.99 USD" or "From $3.00 USD · 2 PDFs", or null. */
  price: string | null;
  pages: number | null;
  /** The Etsy listing, used for the price when there is no Fourthwall price. */
  etsyUrl: string | null;
}) {
  const facts: { label: string; value: React.ReactNode }[] = [
    {
      label: "Price",
      value: price ? price.replace(/ USD\b/, " (USD)") : etsyUrl ? <a href={etsyUrl} target="_blank" rel="noopener noreferrer">See the price on Etsy</a> : null,
    },
    { label: "Pages", value: pages ? `${pages}-page PDF, US terms` : null },
    { label: "Skill level", value: post.difficulty ? difficultyLabel[post.difficulty] : null },
    { label: "Finished size", value: post.finished_size || null },
    { label: "Yarn", value: post.yarn || null },
    { label: "Hook", value: post.hook || null },
  ].filter((f) => f.value);

  if (facts.length < 2) return null;
  return (
    <section className="pdf-glance read" aria-labelledby="pdf-glance-title">
      <h2 id="pdf-glance-title">PDF pattern at a glance</h2>
      <dl className="pattern-facts">
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
