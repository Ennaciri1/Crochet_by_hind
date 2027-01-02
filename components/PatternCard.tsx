import CoverImage from "./CoverImage";
import PrintButton from "./PrintButton";
import YarnBall from "./YarnBall";
import { getCategory, yarnVars } from "@/lib/categories";
import { QUALITY_PHOTO } from "@/lib/images";
import { getPatternSections, renderPattern } from "@/lib/markdown";
import { absoluteUrl, getSiteSettings } from "@/lib/site";
import type { Post } from "@/lib/types";
import { difficultyLabel, parseAbbreviations } from "@/lib/utils";

/**
 * The free-pattern card, the same layout for every free pattern. Not shown when
 * `pattern` (instructions) is empty.
 *
 * Order, top to bottom: the project photo and title, then skill level, time,
 * size, yarn, hook and gauge, materials, abbreviations, jump links to each
 * part, and the instructions. Parts, step photos, assembly and troubleshooting
 * come from the pattern text itself: a "### " heading starts each part, and a
 * stitch count at the end of a round, like "*(36 sts)*", shows as a badge.
 * The FAQ and the printable-PDF offer follow the card on the page.
 *
 * "Print pattern" prints this card alone (see PrintButton), with the post's
 * address at the bottom so a printed copy says where it came from.
 */
export default async function PatternCard({ post }: { post: Post }) {
  const [site, category] = await Promise.all([getSiteSettings(), getCategory(post.category)]);
  const facts = [
    { label: "Skill level", value: post.difficulty ? difficultyLabel[post.difficulty] : "" },
    { label: "Time", value: post.time_estimate },
    { label: "Finished size", value: post.finished_size },
    { label: "Yarn", value: post.yarn },
    { label: "Hook", value: post.hook },
    { label: "Gauge", value: post.gauge },
  ].filter((f) => f.value);

  const abbreviations = parseAbbreviations(post.abbreviations);
  const sections = getPatternSections(post.pattern);
  const url = absoluteUrl(`/blog/${post.slug}`);

  return (
    <section
      className="pattern-card"
      id="pattern-card"
      aria-labelledby="pattern-title"
      style={yarnVars(category?.color)}
    >
      <span id="pattern" />
      <div className="pattern-card-head">
        {post.cover_url ? (
          <div className="pattern-thumb">
            <CoverImage src={post.cover_url} alt={post.cover_alt || post.title} sizes="96px" quality={QUALITY_PHOTO} />
          </div>
        ) : (
          <YarnBall color="var(--c)" size={58} className="pattern-ball" />
        )}
        <div className="pattern-card-title">
          <span className="eyebrow">Free pattern · US terms</span>
          <h2 id="pattern-title">{post.title}</h2>
        </div>
        <PrintButton />
      </div>

      {facts.length > 0 && (
        <dl className="pattern-facts">
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {post.materials.length > 0 && (
        <>
          <h3>Materials</h3>
          <ul>
            {post.materials.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </>
      )}

      {abbreviations.length > 0 && (
        <>
          <h3>Abbreviations (US terms)</h3>
          <dl className="abbr-list">
            {abbreviations.map((a) => (
              <div key={a.term}>
                <dt>{a.term}</dt>
                <dd>{a.meaning}</dd>
              </div>
            ))}
          </dl>
        </>
      )}

      <h3>Instructions</h3>
      {/* With three or more parts (head, body, ears…), a row of links to each one. */}
      {sections.length > 2 && (
        <nav className="pattern-nav no-print" aria-label="Parts of this pattern">
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.text}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className="pattern-steps prose" dangerouslySetInnerHTML={{ __html: renderPattern(post.pattern) }} />

      <p className="pattern-copyright">
        © {new Date(post.published_at ?? post.created_at).getUTCFullYear()} {site.author} · {url.replace(/^https?:\/\//, "")}
        . You may sell items you make from this pattern; please credit {site.name}. Do not copy, share or sell the
        pattern itself.
      </p>
    </section>
  );
}
