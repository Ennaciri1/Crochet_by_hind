import "server-only";
import { cache } from "react";

const PAGE_SIZE = 24;
const CATALOG_URL = "https://storefront-api.fourthwall.com/v1/collections/all/products";
const FOURTHWALL_IMAGE_HOST = "imgproxy.fourthwall.dev";

/**
 * Products kept off this site although they are still on Fourthwall, by slug.
 * Decided by the owner on 2026-12-27, who is sorting them out in Fourthwall:
 * - the Babydoll Bunny is the same design the blog gives away free (floppy-ear-bunny post);
 * - the Hearthside gnome is a knitting pattern, its post stays a draft, and Christmas is over.
 * Remove a line to show that product on /shop again.
 */
const HIDDEN_PRODUCT_SLUGS = new Set([
  "babydoll-bunny-in-a-dress-amigurumi-crochet-pattern-pdf",
  "hearthside-shelf-gnome-knitting-pattern",
]);

type StorefrontProduct = {
  name: string;
  slug: string;
  access?: { type?: string };
  images?: { url?: string }[];
  variants?: { unitPrice?: { value?: number; currency?: string } }[];
};

export type ShopProduct = {
  name: string;
  href: string;
  image: string | null;
  price: string | null;
  /** Lowest USD price as a number, for structured data. */
  priceValue: number | null;
  /** True when variants have different prices ("From $3.00 USD"). */
  priceIsRange: boolean;
};

export function getFourthwallShopUrl() {
  const host = process.env.NEXT_PUBLIC_FOURTHWALL_SHOP?.trim().toLowerCase();
  return host && /^[a-z0-9][a-z0-9-]*\.fourthwall\.com$/.test(host)
    ? `https://${host}`
    : null;
}

function productImage(images: StorefrontProduct["images"]) {
  for (const image of images ?? []) {
    if (!image.url) continue;
    try {
      const url = new URL(image.url);
      if (url.protocol === "https:" && url.host === FOURTHWALL_IMAGE_HOST &&
          !url.username && !url.password && !url.search && !url.hash) return url.href;
    } catch {
      // A missing or invalid thumbnail should not hide the product.
    }
  }
  return null;
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function usdPrices(variants: StorefrontProduct["variants"]) {
  return (variants ?? []).flatMap(({ unitPrice }) => {
    const value = unitPrice?.value;
    return unitPrice?.currency === "USD" && typeof value === "number" && Number.isFinite(value) && value >= 0
      ? [value]
      : [];
  });
}

function productPrice(variants: StorefrontProduct["variants"]) {
  const prices = usdPrices(variants);
  if (prices.length === 0) return null;
  const lowest = Math.min(...prices);
  const text = `${usd.format(lowest)} USD`;
  return prices.some((price) => price !== lowest) ? `From ${text}` : text;
}

export async function getFourthwallProducts(page = 1): Promise<{
  products: ShopProduct[];
  hasNext: boolean;
  unavailable: boolean;
}> {
  const shop = getFourthwallShopUrl();
  const token = process.env.FOURTHWALL_STOREFRONT_TOKEN?.trim();
  const empty = { products: [], hasNext: false, unavailable: true };
  if (!shop || !token) return empty;

  const url = new URL(CATALOG_URL);
  url.search = new URLSearchParams({
    storefront_token: token,
    currency: "USD",
    page: String(page - 1),
    size: String(PAGE_SIZE),
  }).toString();
  try {
    const response = await fetch(url, {
      next: { revalidate: 300 },
      redirect: "error",
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) {
      console.warn("Fourthwall catalog request failed", response.status);
      return empty;
    }
    const data: { results?: StorefrontProduct[]; paging?: { hasNextPage?: boolean } } = await response.json();
    if (!Array.isArray(data.results)) return empty;

    const products = data.results.flatMap((product) => {
      if (product?.access?.type !== "PUBLIC" || typeof product.name !== "string" ||
          !product.name.trim() || typeof product.slug !== "string" || !/^[a-z0-9-]+$/.test(product.slug) ||
          HIDDEN_PRODUCT_SLUGS.has(product.slug)) return [];
      const prices = usdPrices(product.variants);
      return [{
        name: product.name,
        href: `${shop}/products/${product.slug}`,
        image: productImage(product.images),
        price: productPrice(product.variants),
        priceValue: prices.length ? Math.min(...prices) : null,
        priceIsRange: new Set(prices).size > 1,
      }];
    });
    return { products, hasNext: data.paging?.hasNextPage === true, unavailable: false };
  } catch {
    // The request URL contains the token. Keep it out of diagnostics.
    console.warn("Fourthwall catalog is temporarily unavailable");
    return empty;
  }
}

/**
 * Is this a product page on our own Fourthwall shop? Only those links get the
 * "Buy the PDF" button, so a typo or another site's URL is never shown as ours.
 */
export function isFourthwallProductUrl(url: string | null | undefined): url is string {
  const shop = getFourthwallShopUrl();
  return Boolean(shop && url && new RegExp(`^${shop.replace(/\./g, "\\.")}/products/[a-z0-9-]+/?$`).test(url.trim()));
}

/**
 * Every link to one of our Fourthwall product pages inside a post's Markdown, in order.
 * A post whose "Fourthwall product link" field is empty (or that predates the field)
 * still gets its "Buy the PDF" button from the first of these.
 */
export function shopLinksInContent(markdown: string | null | undefined): string[] {
  const found = (markdown ?? "").match(/https:\/\/[a-z0-9-]+\.fourthwall\.com\/products\/[a-z0-9-]+\/?/g) ?? [];
  return [...new Set(found.map((u) => u.replace(/\/$/, "")))].filter((u) => isFourthwallProductUrl(u));
}

/**
 * Every public product across all catalog pages, and whether a request failed
 * on the way (the products read before the failure are kept). Cached for the
 * request, and each fetch for 5 minutes.
 */
export const getFourthwallCatalog = cache(async (): Promise<{ products: ShopProduct[]; unavailable: boolean }> => {
  const all: ShopProduct[] = [];
  for (let page = 1; page <= 10; page++) {
    const { products, hasNext, unavailable } = await getFourthwallProducts(page);
    if (unavailable) return { products: all, unavailable: true };
    all.push(...products);
    if (!hasNext) break;
  }
  return { products: all, unavailable: false };
});

/** Every public product across all catalog pages. */
export async function getAllFourthwallProducts(): Promise<ShopProduct[]> {
  return (await getFourthwallCatalog()).products;
}

/** The live catalog entry (name, price, photo) behind a product link, or null if it is gone or hidden. */
export async function findFourthwallProduct(url: string): Promise<ShopProduct | null> {
  const path = (u: string) => u.trim().replace(/\/$/, "");
  return (await getAllFourthwallProducts()).find((p) => path(p.href) === path(url)) ?? null;
}
