import type { NextConfig } from "next";
import { BARE_HOST, WWW_HOST } from "./lib/domain";
import { supabaseImageHost } from "./lib/images";

const nextConfig: NextConfig = {
  experimental: {
    // The bulk importer posts batches of rows; a long pattern easily passes the 1 MB default.
    serverActions: { bodySizeLimit: "8mb" },
    // The stylesheet (about 10 KB compressed) arrives inside the HTML instead of as a second,
    // render-blocking download. Measured 2026-12-29: when that download was slow, Google's
    // AdSense script ran before the styles were applied, read the unstyled page, and Chrome
    // then recorded a layout shift of 0.6–0.7 on the home page (CLS "poor" is above 0.25).
    // Inline styles make that impossible and save a round trip for first-time visitors, who
    // are nearly everyone arriving from Google or Pinterest. Production builds only.
    inlineCss: true,
  },
  // Two harmless hardening headers: browsers must not guess a file's type, and other sites
  // receive only the domain, never the full address, of the page a visitor came from.
  // No X-Frame-Options on purpose: AdSense previews the site inside an iframe.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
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
    return [...toWww, ...sitemaps];
  },
};

export default nextConfig;
