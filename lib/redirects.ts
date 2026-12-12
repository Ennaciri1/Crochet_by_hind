import retiredPosts from "./retired-posts.json";

/**
 * Where a post address should send visitors once that post is no longer published.
 *
 * Google keeps showing an address for weeks after the post behind it is set to
 * draft or deleted, and every one of those visits used to land on "page not
 * found". In December 2026 the Scandinavian gnome post — the site's second-best
 * page in Search Console — had been turned into a draft and was answering 404.
 *
 * The list lives in retired-posts.json ("old slug" → "new address") so the SEO
 * check script can read it too. It is consulted ONLY when the slug has no
 * published post: publish the post again and it simply shows, no code change.
 * That is also why this is not in next.config.ts, whose redirects would win
 * over a published post.
 *
 * Point each old address at the closest live page (same project, same
 * question), never at the home page: Google treats a redirect to an unrelated
 * page as a "soft 404" and drops it anyway.
 */
const RETIRED_POSTS: Record<string, string> = retiredPosts;

/** The address that replaces a retired post, or null if the slug was never retired. */
export function retiredPostTarget(slug: string): string | null {
  const target = RETIRED_POSTS[slug];
  return target && target !== `/blog/${slug}` ? target : null;
}
