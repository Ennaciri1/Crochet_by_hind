import Link from "next/link";
import type { Category } from "@/lib/categories";
import type { SiteSettings } from "@/lib/site";

export default function Footer({ site, categories }: { site: SiteSettings; categories: Category[] }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <h2>{site.name}</h2>
            <p>Crochet patterns, tutorials and little things to make with yarn, by {site.author}.</p>
          </div>
          <div>
            <h2>Patterns</h2>
            <ul>
              <li>
                <Link href="/blog">All posts</Link>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`}>{c.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Follow along</h2>
            <ul>
              <li>
                <a href={site.etsy} target="_blank" rel="noopener">
                  Etsy shop (ad-free PDFs)
                </a>
              </li>
              <li>
                <a href={site.pinterest} target="_blank" rel="noopener">
                  Pinterest
                </a>
              </li>
              {site.instagram && (
                <li>
                  <a href={site.instagram} target="_blank" rel="noopener">
                    Instagram
                  </a>
                </li>
              )}
              {site.facebook && (
                <li>
                  <a href={site.facebook} target="_blank" rel="noopener">
                    Facebook
                  </a>
                </li>
              )}
              <li>
                <a href="/feed.xml">RSS feed</a>
              </li>
              <li>
                <Link href="/about">About</Link>
              </li>
              <li>
                <Link href="/contact">Contact</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>Legal</h2>
            <ul>
              <li>
                <Link href="/privacy-policy">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/terms">Terms of Use</Link>
              </li>
              <li>
                <Link href="/disclaimer">Disclaimer</Link>
              </li>
            </ul>
          </div>
        </div>
        <p className="copyright">
          © {new Date().getFullYear()} {site.name}. All patterns and photos are the property of {site.author}.
        </p>
      </div>
    </footer>
  );
}
