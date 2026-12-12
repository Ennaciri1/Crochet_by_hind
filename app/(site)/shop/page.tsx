import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FourthwallProducts from "@/components/FourthwallProducts";
import { getFourthwallProducts, getFourthwallShopUrl } from "@/lib/fourthwall";
import { getShopPreviewLinks } from "@/lib/posts";

export const metadata: Metadata = {
  // A generic "Shop" told Google nothing about what is sold here.
  title: "Crochet Pattern PDF Shop",
  description:
    "Printable crochet pattern PDFs by Crochet by Henouda: granny square cardigans, amigurumi, bookmarks, book sleeves and Christmas decor. Checkout on Fourthwall.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const shop = getFourthwallShopUrl();
  if (!shop) notFound();
  const { page: rawPage } = await searchParams;
  const page = typeof rawPage === "string" && /^[1-9]\d{0,3}$/.test(rawPage) ? Number(rawPage) : 1;
  const [{ products, hasNext, unavailable }, previews] = await Promise.all([
    getFourthwallProducts(page),
    getShopPreviewLinks(),
  ]);
  if (!unavailable && page > 1 && !products.length) notFound();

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
      {!unavailable && (page > 1 || hasNext) && (
        <nav className="pagination" aria-label="Shop pages">
          {page > 1 && <Link className="page-step" href={page === 2 ? "/shop" : `/shop?page=${page - 1}`}>Previous</Link>}
          {hasNext && <Link className="page-step" href={`/shop?page=${page + 1}`}>Next</Link>}
        </nav>
      )}
      <p style={{ marginBlock: "2rem" }}><a className="btn" href={shop}>Visit the Fourthwall shop</a></p>
    </div>
  );
}
