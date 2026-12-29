import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import StaticPage from "@/components/StaticPage";
import { renderMarkdown } from "@/lib/markdown";
import { getStaticPage } from "@/lib/pages";
import { profilePageSchema } from "@/lib/schema";
import { getSiteSettings } from "@/lib/site";

// ISR, like the rest of the site: an edit made in /admin shows up within 5 minutes.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  return {
    // Names the designer and what the site offers, so a brand search ("Henouda crochet") finds this page.
    title: `About ${site.author}, Crochet Designer`,
    description: `Meet ${site.author}, the crochet designer behind ${site.name}: free crochet patterns in US terms, beginner tutorials and printable PDF patterns on Etsy.`,
    alternates: { canonical: "/about" },
  };
}

export default async function AboutPage() {
  const [page, site] = await Promise.all([getStaticPage("about"), getSiteSettings()]);
  // Her portrait: the first picture in the About text (written in /admin), without its size hint.
  const photo = /!\[[^\]]*\]\((https:\/\/[^)\s#]+)/.exec(page.content)?.[1] ?? null;
  return (
    <StaticPage title={page.title} path="/about">
      <JsonLd data={profilePageSchema(site, photo)} />
      <div dangerouslySetInnerHTML={{ __html: renderMarkdown(page.content) }} />
    </StaticPage>
  );
}
