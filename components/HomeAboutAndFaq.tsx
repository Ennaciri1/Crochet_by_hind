import Link from "next/link";

/**
 * The short "who is behind this site" block and the questions new visitors ask,
 * at the bottom of the home page.
 *
 * Search engines and first-time readers both need the home page to say plainly
 * what the site offers: which patterns are free, what a PDF purchase actually is
 * (a download, never a finished item), which crochet terms are used, and where a
 * beginner should start. Each answer links to the page that covers it in full.
 *
 * The links point at published posts; `npm run seo:check` reports any of them
 * that stops working. There is deliberately no FAQPage structured data here:
 * Google no longer shows FAQ results for sites like this one, and the posts
 * already carry their own.
 */
export default function HomeAboutAndFaq({ siteName, author }: { siteName: string; author: string }) {
  return (
    <section className="home-about" aria-labelledby="home-about-title">
      <div className="home-about-text">
        <h2 id="home-about-title">About {siteName}</h2>
        <p>
          {siteName} is where {author} shares free crochet patterns, beginner tutorials and previews of printable PDF
          patterns. Every pattern is written in US crochet terms, with the yarn, hook and stitch counts listed before
          you start.
        </p>
        <p>
          <Link href="/about">Meet the designer</Link> · <Link href="/blog">Browse every post</Link>
        </p>
      </div>

      <div className="faq home-faq">
        <h2 id="home-faq-title">Crochet pattern questions</h2>
        <details>
          <summary>Are the crochet patterns on this site free?</summary>
          <div>
            <p>
              Posts in <Link href="/category/free-patterns">Free patterns</Link> include the complete instructions, free
              to read here. Posts in the printable PDF section are previews of paid patterns: they show the project,
              yarn and hook, and the full instructions are sold as a PDF in the <Link href="/shop">pattern shop</Link>{" "}
              or on Etsy.
            </p>
          </div>
        </details>
        <details>
          <summary>What do I get when I buy a PDF pattern?</summary>
          <div>
            <p>
              A digital file with the written crochet instructions, not a finished crochet item. The shop (Fourthwall)
              or Etsy handles the payment and the download, and nothing is shipped. Read the preview first to check the yarn, hook and
              skill level, and see <Link href="/blog/how-crochet-pdf-patterns-work">how crochet PDF patterns work</Link>{" "}
              for downloading and printing.
            </p>
          </div>
        </details>
        <details>
          <summary>Do the patterns use US or UK crochet terms?</summary>
          <div>
            <p>
              US terms throughout. If you learned with UK terms, the{" "}
              <Link href="/blog/us-vs-uk-crochet-terms">US vs UK crochet terms chart</Link> converts every stitch name.
            </p>
          </div>
        </details>
        <details>
          <summary>I am new to crochet. Where should I start?</summary>
          <div>
            <p>
              Start with <Link href="/blog/how-to-read-a-crochet-pattern">how to read a crochet pattern</Link> and the{" "}
              <Link href="/blog/crochet-hook-sizes-chart">crochet hook sizes chart</Link>, then follow these{" "}
              <Link href="/blog/easy-crochet-projects-for-beginners">easy crochet projects for beginners</Link>, starting
              with the <Link href="/blog/crochet-pumpkin-coaster-step-by-step">pumpkin coaster</Link>.
            </p>
          </div>
        </details>
        <details>
          <summary>Can I print a free pattern?</summary>
          <div>
            <p>
              Yes. Each free pattern has a Print button that prints only the pattern card, without ads or the rest of
              the page.
            </p>
          </div>
        </details>
      </div>
    </section>
  );
}
