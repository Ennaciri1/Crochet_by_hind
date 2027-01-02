import type { Metadata } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { notFound } from "next/navigation";
import FourthwallProducts from "@/components/FourthwallProducts";
import { getFourthwallCatalog, getFourthwallShopUrl } from "@/lib/fourthwall";
import { getShopPreviewLinks } from "@/lib/posts";

/**
 * /shop — the pattern PDFs on Fourthwall, each linked to the blog post that presents it.
 *
 * Cached like the blog pages (rebuilt at most every 5 minutes). It used to read
 * `?page=` from the address, which made every visit a fresh render: three
 * requests (the Fourthwall catalog and two database queries) and about 1.4 s
 * before the first byte, against 0.3–0.5 s for the cached pages. The whole
 * catalog now fits on one page, so there is nothing to paginate; an old
 * `/shop?page=2` address still answers, with the full list.
 */
export const revalidate = 300;

export const metadata: Metadata = {
  // A generic "Shop" told Google nothing about what is sold here.
  title: "Crochet Pattern PDF Shop",
  description:
    "Printable crochet pattern PDFs by Crochet by Henouda: granny square cardigans, amigurumi, bookmarks, book sleeves and Christmas decor. Checkout on Fourthwall.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const shop = getFourthwallShopUrl();
  if (!shop) notFound();
  const [{ products, unavailable }, previews] = await Promise.all([getFourthwallCatalog(), getShopPreviewLinks()]);

  // If Fourthwall does not answer during a background refresh, failing the
  // refresh keeps the last good shop page online instead of caching "unavailable"
  // for five minutes. A deploy's build has no earlier page to keep, so it shows
  // the message (and the next refresh fills the shop in).
  if (unavailable && process.env.FOURTHWALL_STOREFRONT_TOKEN && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) {
    throw new Error("The Fourthwall catalog did not answer; keeping the cached shop page.");
  }

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Shop crochet pattern PDFs</h1>
        <p>
          Digital patterns by Crochet by Henouda. Each product is a PDF download with written instructions, not a finished
          item. Open a product for its details and checkout on Fourthwall.
        </p>
      </header>
      {products.length ? (
        <FourthwallProducts products={products} previews={previews} />
      ) : (
        <p className="empty">{unavailable ? "The catalog is temporarily unavailable." : "No products are listed yet."}</p>
      )}
      <p style={{ marginBlock: "2rem" }}><a className="btn" href={shop}>Visit the Fourthwall shop</a></p>
    </div>
  );
}
