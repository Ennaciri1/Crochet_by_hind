import { Analytics } from "@vercel/analytics/next";
import Footer from "@/components/Footer";
import GoogleTagManager from "@/components/GoogleTagManager";
import Header from "@/components/Header";
import { getCategories } from "@/lib/categories";
import { getFourthwallShopUrl } from "@/lib/fourthwall";
import { getSiteSettings } from "@/lib/site";

/**
 * Layout of every PUBLIC page: header, footer and visitor
 * statistics. <Analytics /> is Vercel Web Analytics: it counts visitors without
 * cookies (so no consent banner is needed for it) and only on public pages, so
 * the owner's own visits to /admin are never counted. Results: Vercel → project → Analytics.
 * <GoogleTagManager /> loads Google Analytics 4 the same way (public pages only),
 * with cookies off in the EEA/UK/Switzerland until consent; see that component.
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [site, categories] = await Promise.all([getSiteSettings(), getCategories()]);
  return (
    <>
      <Header siteName={site.name} categories={categories} pinterest={site.pinterest} showShop={Boolean(getFourthwallShopUrl())} />
      <main id="main">{children}</main>
      <Footer site={site} categories={categories} />
      <Analytics />
      <GoogleTagManager id={site.gtmId} />
    </>
  );
}
