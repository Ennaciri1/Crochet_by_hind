import type { NextConfig } from "next";
import { BARE_HOST, WWW_HOST } from "./lib/domain";
import { supabaseImageHost } from "./lib/images";

const nextConfig: NextConfig = {
  // The bulk importer posts batches of rows; a long pattern easily passes the 1 MB default.
  experimental: { serverActions: { bodySizeLimit: "8mb" } },
  images: {
    formats: ["image/avif", "image/webp"],
    // 75 for photos, 85 for cover images. Any other value is coerced by Next,
    // so keep this in step with lib/images.ts.
    qualities: [75, 85],
    // Post photos are immutable (the upload path carries a timestamp), so an
    // optimized copy can be cached for a year instead of being rebuilt.
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: supabaseImageHost(),
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "imgproxy.fourthwall.dev",
        pathname: "/**",
        search: "",
      },
    ],
  },
  // The sitemap lives at /sitemap.xml only. These are the addresses people
  // commonly type into Search Console instead (or that WordPress uses); without
  // a redirect they hit the 404 page, and Google reports "the sitemap is an
  // HTML file". Google follows redirects when it fetches a sitemap.
  //
  // The bare domain (crochethenouda.com) sends visitors to www, except for
  // /ads.txt: AdSense checks that file on the domain you registered and kept
  // reporting "Not found" while it was behind a redirect, so it is answered
  // directly there. This only takes effect once the bare domain is set to serve
  // the site (not redirect) in Vercel → Settings → Domains.
  async redirects() {
    const toWww = ["/", "/:path((?!ads\\.txt$).+)"].map((source) => ({
      source,
      has: [{ type: "host" as const, value: BARE_HOST }],
      destination: `https://${WWW_HOST}${source === "/" ? "/" : "/:path"}`,
      permanent: true,
    }));
    // Any other address whose name contains "sitemap" (Sitemap.xml, sitemaps.xml,
    // post-sitemap.xml, sitemap.xml.gz…) also lands on the real one, instead of
    // the HTML 404 page that Search Console reports as "the sitemap is an HTML file".
    const sitemaps = [
      ...["/sitemap", "/sitemap.html", "/sitemap_index.xml", "/sitemap-index.xml", "/wp-sitemap.xml"],
      "/:file((?!sitemap\\.xml$)[^/]*[sS][iI][tT][eE][-_]?[mM][aA][pP][^/]*)",
    ].map((source) => ({ source, destination: "/sitemap.xml", permanent: true }));
    // The same sunflower cardigan pattern was published twice (the second post is
    // only another colourway). Two near-identical pages read as thin, duplicate
    // content to Google and AdSense, so the copy now points to the original post.
    const duplicates = [
      ["sunflower-granny-square-cardigan-free-pattern-rust-sage", "sunflower-granny-square-crochet-cardigan"],
    ].map(([from, to]) => ({ source: `/blog/${from}`, destination: `/blog/${to}`, permanent: true }));
    return [...toWww, ...sitemaps, ...duplicates];
  },
};

export default nextConfig;
