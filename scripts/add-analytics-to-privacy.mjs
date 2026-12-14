#!/usr/bin/env node
/**
 * Adds Google Analytics to the privacy policy, 14 December 2026.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/add-analytics-to-privacy.mjs
 *   Apply:                     node --env-file=.env.local scripts/add-analytics-to-privacy.mjs --apply
 *
 * Why: Google Tag Manager (components/GoogleTagManager.tsx) loads Google Analytics 4,
 * which uses cookies. Google's terms require a site using Analytics to say so, and the
 * policy said the only statistics were Vercel's, with no cookies. The text matches what
 * the component does: cookies off in the EEA, the UK and Switzerland until consent.
 * The same three changes are in the fallback copy in lib/pages.ts and the schema.sql seed.
 *
 * Each change replaces or follows one exact piece of text; if the page was edited in
 * /admin and that text is gone, the change is skipped. Safe to run twice.
 */
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be in .env.local.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

const { data: page, error } = await supabase.from("pages").select("content").eq("slug", "privacy-policy").single();
if (error) throw error;
let content = page.content;
// The live page was saved from /admin with Windows line breaks; keep its style.
const NL = content.includes("\r\n") ? "\r\n" : "\n";

const section = [
  "## Google Analytics",
  "",
  "We use Google Analytics 4, loaded through Google Tag Manager, to understand how visitors find and use the patterns: the pages viewed, scrolling, clicks on links to other sites and searches on this site. Google Analytics uses cookies (such as `_ga`) and records information such as your approximate location, device, browser and the page you came from. We never send your name or email address to Google Analytics. Google processes this information as described in [How Google uses information from sites or apps that use its services](https://policies.google.com/technologies/partner-sites).",
  "",
  "For visitors in the European Economic Area, the United Kingdom and Switzerland, analytics cookies stay off unless you agree to them in a consent message. Anywhere, you can opt out with the [Google Analytics opt-out browser add-on](https://tools.google.com/dlpage/gaoptout).",
  "",
  "",
].join(NL);

const changes = [
  {
    why: "cookies bullet names Google Analytics",
    find: "- **Cookies:** small files that may be stored on your device by our advertising partner if ads are enabled (see below).",
    replace:
      "- **Cookies:** small files stored on your device by Google Analytics and, if ads are enabled, by our advertising partner (see below).",
  },
  {
    why: "Google Analytics section",
    find: "## Advertising and Google AdSense cookies",
    replace: `${section}## Advertising and Google AdSense cookies`,
    done: "## Google Analytics",
  },
  {
    why: "statistics in 'How we use your information'",
    find: `- To keep the site secure and working well${NL}`,
    replace: `- To keep the site secure and working well${NL}- To see which patterns and pages are useful, through visitor statistics${NL}`,
  },
];

let changed = 0;
for (const c of changes) {
  if (content.includes(c.done ?? c.replace)) { console.log(`– already done: ${c.why}`); continue; }
  if (content.split(c.find).length - 1 !== 1) { console.log(`– skipped, text not found once: ${c.why}`); continue; }
  content = content.replace(c.find, c.replace);
  changed++;
  console.log(`  ${c.why}`);
}
if (changed && APPLY) {
  const { error: e } = await supabase.from("pages").update({ content, updated_at: new Date().toISOString() }).eq("slug", "privacy-policy");
  if (e) throw e;
}
console.log(`\n${APPLY ? "Applied" : "Would apply"} ${changed} change(s).${APPLY ? " The page refreshes within 5 minutes." : " Add --apply to write."}`);
