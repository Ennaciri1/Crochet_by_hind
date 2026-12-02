/**
 * Renders Google's async script in the initial HTML so crawlers can find it.
 * React hoists async scripts with a src into <head> and deduplicates them.
 * Included on the homepage and full instructional articles (never /admin or
 * PDF-only previews), when ads are enabled and a client id is set.
 */
export default function AdSenseScript({ client }: { client: string }) {
  if (!client) return null;
  return (
    <script
      async
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
    />
  );
}
