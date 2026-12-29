import Image from "next/image";
import { QUALITY_COVER } from "@/lib/images";

type Props = {
  src: string | null;
  alt: string;
  sizes: string;
  /**
   * "main": the page's largest photo (the post cover, the home hero), fetched first at high priority.
   * "eager": on screen at load (the first cards of a listing), fetched at once but not ahead of the main one.
   * Leave it out for everything below the fold, which then loads lazily.
   */
  loadFirst?: "main" | "eager";
  quality?: number;
};

/**
 * A post photo, always via next/image (responsive srcset, lazy loading,
 * AVIF/WebP). The parent supplies the aspect-ratio box, so there is no layout
 * shift. SVG illustrations (like the seed post) are served as-is.
 *
 * Why fetchPriority and not `priority`/`preload`: `priority` (deprecated in Next 16) wrote a
 * <link rel="preload"> for every such image, so a post page preloaded its cover AND two
 * related-post cards from the bottom of the page, all competing on a phone's connection.
 * fetchPriority="high" on the one main photo is what Next's docs recommend for the LCP image.
 */
export default function CoverImage({ src, alt, sizes, loadFirst, quality = QUALITY_COVER }: Props) {
  if (!src) return null;
  const isSvg = src.endsWith(".svg");
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={loadFirst ? "eager" : undefined}
      fetchPriority={loadFirst === "main" ? "high" : undefined}
      quality={isSvg ? undefined : quality}
      unoptimized={isSvg}
    />
  );
}
