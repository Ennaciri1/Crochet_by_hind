// One-time correction of the published privacy policy after removing the
// Pinterest Tag, which was loading before a visitor could make a consent choice.
// Dry run: node --env-file=.env.local scripts/align-privacy-consent.mjs
// Apply:   node --env-file=.env.local scripts/align-privacy-consent.mjs --apply
import { writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const replacements = [
  [
    "- **Cookies:** small files stored on your device, mostly by our advertising partner (see below).",
    "- **Cookies:** small files that may be stored on your device by our advertising partner if ads are enabled (see below).",
  ],
  [
    "We use Google AdSense to show ads on this site. Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites.",
    "This site may display Google AdSense ads after it is approved. If ads are enabled, third-party vendors, including Google, may use cookies to serve ads based on a user's prior visits to this website or other websites.",
  ],
  [
    "If you visit from the European Economic Area, the United Kingdom or Switzerland, we ask for your consent before personalized ads and non-essential cookies are used, through a consent message provided by Google (a certified consent management platform). You can change or withdraw your consent at any time using the privacy settings link shown by that message. If you do not consent, you may still see non-personalized ads.",
    "If personalized ads are served to visitors in the European Economic Area, the United Kingdom or Switzerland, we will use a Google-certified consent management platform. Any consent message will explain your choices and how to change or withdraw them. If you do not consent, you may still see non-personalized ads.",
  ],
  [
    "- To show ads that keep the patterns free",
    "- To support free patterns through ads, when advertising is enabled",
  ],
];

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const { data: page, error } = await supabase.from("pages")
  .select("slug, title, content, updated_at")
  .eq("slug", "privacy-policy")
  .single();
if (error) throw error;

let content = page.content;
let changes = 0;
for (const [before, after] of replacements) {
  if (content.includes(after)) continue;
  const at = content.indexOf(before);
  if (at < 0 || content.indexOf(before, at + before.length) >= 0) throw new Error(`Expected one copy of: ${before.slice(0, 50)}`);
  content = content.slice(0, at) + after + content.slice(at + before.length);
  changes++;
}
console.log(`${process.argv.includes("--apply") ? "Applying" : "Would apply"} ${changes} privacy policy changes`);
if (!process.argv.includes("--apply") || !changes) process.exit(0);

const backup = `/tmp/crochet-privacy-before-${new Date().toISOString().replaceAll(":", "-")}.json`;
writeFileSync(backup, JSON.stringify(page, null, 2), { mode: 0o600 });
console.log(`Backup: ${backup}`);
const { data: changed, error: updateError } = await supabase.from("pages")
  .update({ content, updated_at: new Date().toISOString() })
  .eq("slug", page.slug)
  .eq("updated_at", page.updated_at)
  .select("slug");
if (updateError) throw updateError;
if (changed?.length !== 1) throw new Error("Privacy policy changed during update; see backup");
