import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import AdSenseScript from "@/components/AdSenseScript";
import { CategoryTiles } from "@/components/CategoryNav";
import CoverImage from "@/components/CoverImage";
import FourthwallProducts from "@/components/FourthwallProducts";
import HomeAboutAndFaq from "@/components/HomeAboutAndFaq";
import JsonLd from "@/components/JsonLd";
import PopularPatterns from "@/components/PopularPatterns";
import { PostGrid } from "@/components/PostCard";
import YarnBall from "@/components/YarnBall";
import { getCategories, getCategory, yarnVars } from "@/lib/categories";
import { getFourthwallProducts } from "@/lib/fourthwall";
import { QUALITY_COVER } from "@/lib/images";
import { getPdfPatternPosts, getPostsByCategory, getShopPreviewLinks } from "@/lib/posts";
import { organizationSchema } from "@/lib/schema";
import { absoluteUrl, getSiteSettings, homeTitle, siteOpenGraph } from "@/lib/site";

export const revalidate = 300; // ISR: rebuild at most every 5 minutes

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  return {
    // The RSS link is repeated because a page's `alternates` replaces the layout's.
    alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } },
    openGraph: await siteOpenGraph({
      url: "/",
      title: homeTitle(site.name),
      description: site.description,
    }),
  };
}

export default async function HomePage() {
  // Lead with a complete free pattern. The latest post may be a PDF preview.
  const [freePatterns, pdfPatterns, tutorials, categories, site, { products }, previews] = await Promise.all([
    getPostsByCategory("free-patterns", 7),
    getPdfPatternPosts(6),
    getPostsByCategory("tutorials", 6),
    getCategories(),
    getSiteSettings(),
    getFourthwallProducts(),
    getShopPreviewLinks(),
  ]);
  const [featured, ...moreFreePatterns] = freePatterns;
  const featuredCategory = featured ? await getCategory(featured.category) : undefined;

  return (
    <>
      <AdSenseScript client={site.adsEnabled ? site.adsenseClient : ""} />
      {/* Who publishes the site (logo, Etsy, Pinterest), then the WebSite with its
          SearchAction, which lets Google show a search box for the site. */}
      <JsonLd data={{ "@context": "https://schema.org", ...organizationSchema(site) }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.name,
          url: absoluteUrl("/"),
          publisher: { "@id": absoluteUrl("/#organization") },
          potentialAction: {
            "@type": "SearchAction",
            target: { "@type": "EntryPoint", urlTemplate: `${absoluteUrl("/search")}?q={search_term_string}` },
            "query-input": "required name=search_term_string",
          },
        }}
      />

      <div className="wrap">
        <section className="hero">
          <div className="hero-text">
            <p className="eyebrow">Clear instructions · US terms</p>
            {/* The main heading says what people search for; the friendly tagline opens the intro. */}
            <h1>
              Free easy <span className="hl">crochet patterns</span> and tutorials
            </h1>
            <p className="hero-lede">
              Happy little things to make with yarn and a hook, all in US crochet terms: granny square cardigans,
              amigurumi friends, Christmas ornaments and colorful pieces for your home. Read the free patterns and
              beginner tutorials here, or get ad-free printable PDFs from the pattern shop.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" href="/category/free-patterns">
                Browse free patterns
              </Link>
              <Link className="btn" href="/shop">
                Ad-free PDF patterns
              </Link>
            </div>
          </div>

          <div className="hero-art">
            {/* Decorative yarn balls around a complete free pattern */}
            <YarnBall className="deco deco-1" color="var(--yarn-rose)" size={96} />
            <YarnBall className="deco deco-2" color="var(--yarn-butter)" size={74} />
            <YarnBall className="deco deco-3" color="var(--yarn-mint)" size={58} tail={false} />
            <YarnBall className="deco deco-4" color="var(--yarn-sky)" size={66} />

            {featured ? (
              <Link href={`/blog/${featured.slug}`} className="hero-feature" style={yarnVars(featuredCategory?.color)}>
                <div className="media">
                  <CoverImage
                    src={featured.cover_url}
                    alt={featured.cover_alt || featured.title}
                    /* The card is never wider than 340px, so neither is the file. */
                    sizes="(max-width: 879px) 320px, 340px"
                    quality={QUALITY_COVER}
                    loadFirst="main"
                  />
                </div>
                <div className="hero-feature-text">
                  <span className="chip">Free pattern · {featuredCategory?.name}</span>
                  <h2>{featured.title}</h2>
                </div>
              </Link>
            ) : (
              <div className="hero-feature hero-empty">
                <YarnBall color="var(--yarn-rose)" size={150} />
              </div>
            )}
          </div>
        </section>

        <CategoryTiles categories={categories} />

        <PopularPatterns />

        <div className="section-head">
          <h2>Free crochet patterns with complete instructions</h2>
          <Link href="/category/free-patterns">Browse all free patterns →</Link>
        </div>

        {moreFreePatterns.length > 0 ? (
          <PostGrid posts={moreFreePatterns} eager={0} />
        ) : (
          <p className="empty">{featured ? "More free patterns are on the hook." : "No posts yet. Write your first one in /admin."}</p>
        )}

        {tutorials.length > 0 && (
          <section aria-labelledby="tutorials-title">
            <div className="section-head">
              <h2 id="tutorials-title">Crochet tutorials for beginners</h2>
              <Link href="/category/tutorials">Browse all tutorials →</Link>
            </div>
            <PostGrid posts={tutorials} eager={0} />
          </section>
        )}

        {/* Paid patterns get their own labelled section, so a reader always knows
            which projects are free to read and which are paid PDFs. Before
            this, amigurumi and home decor previews had no link from the home page.
            It comes after the free tutorials so the first screens of the home page
            are free content: AdSense refused the site twice for "low value content". */}
        {pdfPatterns.length > 0 && (
          <section aria-labelledby="pdf-patterns-title" id="pdf-patterns">
            <div className="section-head">
              <h2 id="pdf-patterns-title">Printable PDF crochet patterns</h2>
              <Link href="/shop">Visit the pattern shop →</Link>
            </div>
            <p className="section-lede">
              Amigurumi, Christmas decor and wearables with full instructions in a paid digital PDF. Each preview shows
              the project, yarn and hook first; the pattern itself is a digital download from the pattern shop or
              Etsy, not a finished item.
            </p>
            <PostGrid posts={pdfPatterns} eager={0} />
          </section>
        )}

        <HomeAboutAndFaq siteName={site.name} author={site.author} />

        {products.length > 0 && (
          <section aria-labelledby="shop-preview-title">
            <div className="section-head">
              <h2 id="shop-preview-title">From the shop</h2>
              <Link href="/shop">See all products</Link>
            </div>
            <FourthwallProducts products={products.slice(0, 3)} previews={previews} />
          </section>
        )}

        <AdSlot
          format="display"
          client={site.adsEnabled ? site.adsenseClient : ""}
          slotDisplay={site.adsenseSlotDisplay}
          slotInArticle={site.adsenseSlotInArticle}
        />
      </div>
    </>
  );
}
