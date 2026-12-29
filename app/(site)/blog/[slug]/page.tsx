import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import AdSlot from "@/components/AdSlot";
import AdSenseScript from "@/components/AdSenseScript";
import AuthorBio from "@/components/AuthorBio";
import Breadcrumbs from "@/components/Breadcrumbs";
import CoverImage from "@/components/CoverImage";
import JsonLd from "@/components/JsonLd";
import Lightbox from "@/components/Lightbox";
import PatternCard from "@/components/PatternCard";
import PdfAtAGlance from "@/components/PdfAtAGlance";
import PinterestFollow from "@/components/PinterestFollow";
import { PostGrid } from "@/components/PostCard";
import PostCommunity, { CommunityActions, CommunityDiscussion } from "@/components/PostCommunity";
import SubscribeForm from "@/components/SubscribeForm";
import YarnBall from "@/components/YarnBall";
import { getCategory, yarnVars } from "@/lib/categories";
import { findFourthwallProduct, isFourthwallProductUrl, shopLinksInContent } from "@/lib/fourthwall";
import { getToc, markdownToText, pdfPageCount, readingTime, renderArticleWithBreak } from "@/lib/markdown";
import { getAllPublishedSlugs, getPostBySlug, getRelatedPosts } from "@/lib/posts";
import { retiredPostTarget } from "@/lib/redirects";
import { authorSchema, organizationSchema, toIsoDuration } from "@/lib/schema";
import { absoluteUrl, getSiteSettings, siteOpenGraph } from "@/lib/site";
import { formatDate, modifiedDate } from "@/lib/utils";

export const revalidate = 300; // ISR: rebuild at most every 5 minutes

type Props = { params: Promise<{ slug: string }> };

/** Pre-build the newest posts; others are built on first visit and cached. */
export async function generateStaticParams() {
  const posts = await getAllPublishedSlugs();
  return posts.slice(0, 100).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post not found" };

  const site = await getSiteSettings();
  const title = post.seo_title || post.title;
  const description = post.seo_description || post.excerpt || markdownToText(post.content).slice(0, 155);
  const image = post.cover_url ? absoluteUrl(post.cover_url) : undefined;

  return {
    title: { absolute: post.seo_title ? post.seo_title : `${post.title} | ${site.name}` },
    description,
    keywords: post.tags,
    alternates: { canonical: `/blog/${post.slug}`, types: { "application/rss+xml": "/feed.xml" } },
    openGraph: await siteOpenGraph({
      type: "article",
      url: `/blog/${post.slug}`,
      title,
      description,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: modifiedDate(post),
      authors: [site.author],
      tags: post.tags,
      // Without a cover photo the site's default picture stays.
      ...(image ? { images: [{ url: image, alt: post.cover_alt || post.title, width: 1000, height: 1250 }] } : {}),
    }),
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    // A post that was unpublished but still has visitors from Google goes to its
    // closest live page instead of "not found" (see lib/redirects.ts).
    const target = retiredPostTarget(slug);
    if (target) permanentRedirect(target);
    notFound();
  }

  const [category, site] = await Promise.all([getCategory(post.category), getSiteSettings()]);
  const hasPattern = post.pattern.trim().length > 0;
  const showAds = hasPattern || post.category === "tutorials";
  const adClient = showAds && site.adsEnabled ? site.adsenseClient : "";
  const hasProductListing = /^https:\/\/(?:www\.)?etsy\.com\/listing\//i.test(post.etsy_url || "");
  // The Fourthwall product page for this pattern's PDF, set in /admin. It becomes the
  // main "Buy the PDF" button, with the live price from the shop's catalog; Etsy, when
  // there is a listing too, becomes the second choice.
  const shopUrl = isFourthwallProductUrl(post.shop_url)
    ? post.shop_url.trim()
    : (shopLinksInContent(post.content)[0] ?? "");
  const shopProduct = shopUrl ? await findFourthwallProduct(shopUrl) : null;
  const buyLabel = `Buy the PDF${shopProduct?.price ? ` · ${shopProduct.price.replace(/ USD$/, "")}` : ""}`;
  // The price at the top covers every PDF the article presents: the book sleeve post
  // offers two designs at different prices, so it says "From $3.00 USD · 2 PDFs".
  const linkedPrices = (await Promise.all(shopLinksInContent(post.content).map(findFourthwallProduct)))
    .flatMap((p) => (p?.priceValue != null ? [p.priceValue] : []));
  const glancePrice =
    linkedPrices.length > 1
      ? `From ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Math.min(...linkedPrices))} USD · ${linkedPrices.length} PDFs`
      : (shopProduct?.price ?? null);
  const sellsPdf = hasProductListing || Boolean(shopUrl);
  const toc = getToc(post.content);
  const { first, second } = renderArticleWithBreak(post.content);
  const minutes = readingTime(post.content, post.pattern);
  const related = await getRelatedPosts(post.category, post.id);
  const url = absoluteUrl(`/blog/${post.slug}`);
  const image = post.cover_url ? absoluteUrl(post.cover_url) : undefined;
  // Never before the publish date: a scheduled post is saved days ahead of it.
  const modified = modifiedDate(post);
  const wasUpdated =
    post.published_at && new Date(modified).getTime() - new Date(post.published_at).getTime() > 86_400_000;

  const pinterestUrl =
    "https://www.pinterest.com/pin/create/button/?" +
    new URLSearchParams({ url, media: image ?? "", description: post.title }).toString();

  // ----- Structured data -----
  // Every post is a BlogPosting (headline, author, dates, publisher + logo).
  // A post with instructions also gets a HowTo: materials → supply, hook → tool,
  // one step per paragraph of the pattern.
  const author = authorSchema(site);
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.seo_description || post.excerpt,
    ...(image ? { image } : {}),
    author,
    publisher: organizationSchema(site),
    datePublished: post.published_at,
    dateModified: modified,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    ...(category ? { articleSection: category.name } : {}),
    ...(post.tags.length ? { keywords: post.tags.join(", ") } : {}),
    wordCount: markdownToText(`${post.content} ${post.pattern}`).split(" ").filter(Boolean).length,
    inLanguage: "en-US",
  };
  // Paid previews describe one product whose price is shown on the page (the buy
  // button), so they qualify for Product markup. Free patterns never get it: a price
  // beside "free pattern" in Google would mislead and cost clicks.
  const product =
    !hasPattern && shopProduct && shopProduct.priceValue !== null && !shopProduct.priceIsRange
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: shopProduct.name,
          description: post.seo_description || post.excerpt,
          ...(shopProduct.image || image ? { image: shopProduct.image || image } : {}),
          brand: { "@type": "Brand", name: site.name },
          offers: {
            "@type": "Offer",
            price: shopProduct.priceValue.toFixed(2),
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: shopUrl,
          },
        }
      : null;
  const howTo = hasPattern
    ? {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: post.title,
        description: post.excerpt,
        ...(image ? { image } : {}),
        ...(toIsoDuration(post.time_estimate) ? { timeRequired: toIsoDuration(post.time_estimate) } : {}),
        supply: post.materials
          .filter((m) => !/hook|needle|scissors|marker/i.test(m))
          .map((m) => ({ "@type": "HowToSupply", name: m })),
        tool: [
          ...(post.hook ? [{ "@type": "HowToTool", name: `Crochet hook ${post.hook}` }] : []),
          ...post.materials
            .filter((m) => /needle|scissors|marker/i.test(m))
            .map((m) => ({ "@type": "HowToTool", name: m })),
        ],
        step: post.pattern
          .split(/\n\s*\n/)
          .map((s) => markdownToText(s))
          .filter(Boolean)
          .map((text, i) => ({ "@type": "HowToStep", position: i + 1, text, url: `${url}#pattern` })),
        author,
        datePublished: post.published_at,
        dateModified: modified,
      }
    : null;

  // ----- Blocks whose order depends on the kind of post (see below) -----
  // The PDF offer appears only when this article has a PDF to buy.
  const pdfOffer = sellsPdf ? (
    <aside className="etsy-box">
      <YarnBall color="var(--yarn-peach)" size={72} />
      <div>
        <h2>{hasPattern ? "Prefer an ad-free printable PDF?" : "Looking for the complete pattern?"}</h2>
        <p>
          {hasPattern
            ? "The complete instructions are free above. The PDF is an ad-free printable copy to use away from the screen."
            : "This article is a project preview. The complete stitch instructions are a digital PDF pattern: you download the written pattern, not a finished crochet item."}{" "}
          <Link href="/blog/how-crochet-pdf-patterns-work">How PDF patterns work</Link>
        </p>
      </div>
      <div className="etsy-box-actions">
        {shopUrl ? (
          <a className="btn btn-primary" href={shopUrl} target="_blank" rel="noopener">
            {buyLabel}
          </a>
        ) : (
          <a className="btn btn-primary" href={post.etsy_url} target="_blank" rel="noopener noreferrer">
            View the PDF on Etsy
          </a>
        )}
        {shopUrl && hasProductListing && (
          <a href={post.etsy_url} target="_blank" rel="noopener noreferrer">
            Also on Etsy
          </a>
        )}
      </div>
    </aside>
  ) : null;
  const displayAd = adClient ? (
    <AdSlot
      format="display"
      client={adClient}
      slotDisplay={site.adsenseSlotDisplay}
      slotInArticle={site.adsenseSlotInArticle}
    />
  ) : null;
  const faqSection =
    post.faq.length > 0 ? (
      <section className="faq" aria-labelledby="faq">
        <h2 id="faq">Frequently asked questions</h2>
        {post.faq.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <div>
              <p>{f.a}</p>
            </div>
          </details>
        ))}
      </section>
    ) : null;

  return (
    <>
    <AdSenseScript client={adClient} />
    <PostCommunity key={post.id} postId={post.id} title={post.title} url={url}>
    <article className="wrap" style={yarnVars(category?.color)}>
      <JsonLd data={article} />
      {howTo && <JsonLd data={howTo} />}
      {product && <JsonLd data={product} />}
      {post.faq.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: post.faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }}
        />
      )}

      {/* 1. Category, title, summary, author, dates, reading time */}
      <header className="post-header read">
        <Breadcrumbs
          items={[
            ...(category ? [{ name: category.name, href: `/category/${category.slug}` }] : []),
            { name: post.title, href: `/blog/${post.slug}` },
          ]}
        />
        {category && (
          <Link className="chip" style={yarnVars(category.color)} href={`/category/${category.slug}`}>
            {category.name}
          </Link>
        )}
        <h1>{post.title}</h1>
        {post.excerpt && <p className="post-summary">{post.excerpt}</p>}
        {!hasPattern && sellsPdf && (
          <p className="post-summary">
            Project preview: the complete stitch instructions are in a paid digital PDF pattern, linked below.
          </p>
        )}
        <p className="post-meta">
          <span>
            {/* The byline leads to the About page, so readers and Google can see who writes the patterns. */}
            By{" "}
            <Link href="/about" rel="author" className="post-author">
              <strong>{site.author}</strong>
            </Link>
          </span>
          <span>
            Published <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
          </span>
          {wasUpdated && (
            <span>
              Updated <time dateTime={modified}>{formatDate(modified)}</time>
            </span>
          )}
          <span>{minutes} min read</span>
        </p>
      </header>

      {/* 2. Cover photo. Capped in CSS so it never fills a whole phone screen. */}
      {post.cover_url && (
        <div className="post-cover">
          <CoverImage
            src={post.cover_url}
            alt={post.cover_alt || post.title}
            sizes="(max-width: 760px) 100vw, 520px"
            loadFirst="main"
          />
        </div>
      )}

      {/* 3. Action buttons */}
      <div className="post-actions">
        {hasPattern && (
          <a className="btn btn-primary" href="#pattern">
            ↓ Jump to pattern
          </a>
        )}
        {shopUrl && (
          <a className={hasPattern ? "btn" : "btn btn-primary"} href={shopUrl} target="_blank" rel="noopener">
            {buyLabel}
          </a>
        )}
        {hasProductListing && (
          <a className="btn" href={post.etsy_url} target="_blank" rel="noopener noreferrer">
            {shopUrl ? "Also on Etsy" : hasPattern ? "Get the printable PDF" : "View the PDF pattern"}
          </a>
        )}
        <a className="btn" href={pinterestUrl} target="_blank" rel="noopener">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
            <path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.9 0 1.3.7 1.3 1.4 0 .9-.6 2.2-.8 3.4-.3 1 .5 1.9 1.5 1.9 1.8 0 3.2-1.9 3.2-4.7 0-2.5-1.8-4.2-4.3-4.2-2.9 0-4.6 2.2-4.6 4.4 0 .9.3 1.8.8 2.3l.1.4-.3 1.2c0 .2-.2.3-.4.2-1.3-.6-2.1-2.5-2.1-4 0-3.3 2.4-6.3 6.9-6.3 3.6 0 6.4 2.6 6.4 6 0 3.6-2.3 6.5-5.4 6.5-1.1 0-2.1-.6-2.4-1.2l-.7 2.5c-.2.9-.9 2.1-1.3 2.8A10 10 0 1 0 12 2z" />
          </svg>
          Save to Pinterest
        </a>
      </div>

      {/* Paid previews: price, pages, skill, size, yarn and hook before anything else. */}
      {!hasPattern && sellsPdf && (
        <PdfAtAGlance
          post={post}
          price={glancePrice}
          pages={pdfPageCount(post.content)}
          etsyUrl={hasProductListing ? post.etsy_url : null}
        />
      )}

      <CommunityActions />

      {/* On a wide screen this becomes two columns: the article and a sticky
          sign-up box. Below 1180px it collapses back to one column and the box
          simply lands at the end of the article — same element, no duplicate. */}
      <div className="post-layout">
        <div className="read">
        {/* 4. Compact table of contents: wrapping links, not a tall boxed list */}
        {toc.length > 1 && (
          <nav className="toc" aria-labelledby="toc-title">
            <h2 id="toc-title">In this post</h2>
            <ul>
              {toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.text}</a>
                </li>
              ))}
              {hasPattern && (
                <li>
                  <a href="#pattern">The free pattern</a>
                </li>
              )}
              {post.faq.length > 0 && (
                <li>
                  <a href="#faq">FAQ</a>
                </li>
              )}
            </ul>
          </nav>
        )}

        {/* 5. Article, with one in-article ad in the middle */}
        <div className="prose" dangerouslySetInnerHTML={{ __html: first }} />
        {second && (
          <>
            {adClient && (
              <AdSlot
                format="in-article"
                client={adClient}
                slotDisplay={site.adsenseSlotDisplay}
                slotInArticle={site.adsenseSlotInArticle}
              />
            )}
            <div className="prose" dangerouslySetInnerHTML={{ __html: second }} />
          </>
        )}

        {/* 6. Pattern card (hidden for tutorials without instructions) */}
        {hasPattern && <PatternCard post={post} />}

        {/* A free pattern reads: card, FAQ, then the ad-free printable PDF.
            A paid preview keeps its "get the PDF" box first. */}
        {hasPattern ? (
          <>
            {displayAd}
            {faqSection}
            {pdfOffer}
            <PinterestFollow url={site.pinterest} />
          </>
        ) : (
          <>
            {pdfOffer}
            <PinterestFollow url={site.pinterest} />
            {displayAd}
            {faqSection}
          </>
        )}
        <CommunityDiscussion />
        </div>

        {/* 9. Email sign-up. Sticky beside the article on a wide screen, at the
            end of it on a narrow one — never a floating bar over the pattern. */}
        <aside className="post-aside">
          <AuthorBio />
          <SubscribeForm source={post.slug} />
        </aside>
      </div>

      {/* 10. Related posts */}
      {related.length > 0 && (
        <section className="related" aria-labelledby="related-title">
          <hr className="stitch" />
          <h2 id="related-title">More {category?.name.toLowerCase() ?? "patterns"} you’ll love</h2>
          {/* Below the article, so the cards load lazily instead of competing with the cover. */}
          <PostGrid posts={related} eager={0} />
        </section>
      )}

      {/* Tap any step photo to see it full size. */}
      <Lightbox />
    </article>
    </PostCommunity>
    </>
  );
}
