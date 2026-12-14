import Script from "next/script";
import { GTM_ID_PATTERN } from "@/lib/site";

/**
 * Google Tag Manager, on public pages only (it sits in the public layout, so the
 * owner's own visits to /admin are never counted). The container id is set in
 * /admin → Settings; emptying the field switches it off.
 *
 * The container holds Google Analytics 4, which uses cookies. Before the container
 * loads, Consent Mode is set to "denied" for visitors in the EEA, the UK and
 * Switzerland: there Analytics measures without cookies until a consent message
 * records a yes. Google's own consent message (AdSense → Privacy & messaging, a
 * certified CMP) updates these same signals when it is switched on, so nothing
 * here needs changing then. Everywhere else Analytics runs normally. The privacy
 * policy says this; change the two together. (A Pinterest Tag was removed earlier
 * because it set cookies before any choice could be made.)
 *
 * One inline script defines the consent defaults first and then adds gtm.js, so
 * the order cannot change. "afterInteractive" keeps it off the critical path.
 */
const CONSENT_REQUIRED = [
  // European Union
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  // Rest of the European Economic Area, the United Kingdom and Switzerland
  "IS", "LI", "NO", "GB", "CH",
];

export default function GoogleTagManager({ id }: { id: string }) {
  if (!GTM_ID_PATTERN.test(id)) return null;
  const consent = {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    wait_for_update: 500,
    region: CONSENT_REQUIRED,
  };
  return (
    <Script id="google-tag-manager" strategy="afterInteractive">
      {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', ${JSON.stringify(consent)});
gtag('js', new Date());
var gtm = document.createElement('script');
gtm.async = true;
gtm.src = 'https://www.googletagmanager.com/gtm.js?id=${id}';
document.head.appendChild(gtm);`}
    </Script>
  );
}
