import type { Metadata } from "next";
import StaticPage from "@/components/StaticPage";
import { renderMarkdown } from "@/lib/markdown";
import { getStaticPage } from "@/lib/pages";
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
  const page = await getStaticPage("about");
  return (
    <StaticPage title={page.title} path="/about">
      <div dangerouslySetInnerHTML={{ __html: renderMarkdown(page.content) }} />
    </StaticPage>
  );
}
