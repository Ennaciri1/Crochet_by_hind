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
    title: "Privacy Policy",
    description: `How ${site.name} collects, uses and protects your data, including cookies used by Google AdSense and Pinterest.`,
    alternates: { canonical: "/privacy-policy" },
  };
}

export default async function PrivacyPage() {
  const page = await getStaticPage("privacy-policy");
  return (
    <StaticPage title={page.title} path="/privacy-policy">
      <div dangerouslySetInnerHTML={{ __html: renderMarkdown(page.content) }} />
      {!/Pinterest Tag/i.test(page.content) && (
        <section aria-labelledby="pinterest-tag-privacy">
          <h2 id="pinterest-tag-privacy">Pinterest Tag</h2>
          <p>
            We use the Pinterest Tag to measure visits to our pages and understand how people reach our site from
            Pinterest. Pinterest may set or read cookies and receive information about pages you visit. We do not send
            your email address through this tag. Learn more in{" "}
            <a href="https://policy.pinterest.com/privacy-policy">Pinterest&apos;s Privacy Policy</a>.
          </p>
        </section>
      )}
    </StaticPage>
  );
}
