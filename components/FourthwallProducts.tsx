import Link from "next/link";
import CoverImage from "@/components/CoverImage";
import type { ShopProduct } from "@/lib/fourthwall";

/**
 * Product cards for the Fourthwall shop. `previews` (product URL → post slug)
 * adds a link to the blog article that presents the pattern, so shoppers can
 * read about it first and Google finds the article from the shop.
 */
export default function FourthwallProducts({
  products,
  previews = {},
}: {
  products: ShopProduct[];
  previews?: Record<string, string>;
}) {
  return (
    <ul className="post-grid">
      {products.map((product) => (
        <li key={product.href}>
          <article className="card">
            <a className="card-link" href={product.href}>
              {product.image && (
                <div className="media">
                  <CoverImage
                    src={product.image}
                    // The product name doubles as alt text so Google Images can
                    // tell the photos apart; it is short, so screen readers
                    // only hear it once more than the heading below.
                    alt={product.name}
                    sizes="(max-width: 359px) 92vw, (max-width: 1023px) 47vw, 380px"
                    quality={75}
                  />
                </div>
              )}
              <div className="card-body">
                {product.price && <span className="card-cat">{product.price}</span>}
                <h3>{product.name}</h3>
                <p>View on Fourthwall</p>
              </div>
            </a>
            {previews[product.href.replace(/\/$/, "")] && (
              <Link className="card-conversation" href={`/blog/${previews[product.href.replace(/\/$/, "")]}`}>
                See the pattern on the blog
              </Link>
            )}
          </article>
        </li>
      ))}
    </ul>
  );
}
