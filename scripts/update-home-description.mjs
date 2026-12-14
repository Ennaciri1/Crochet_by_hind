#!/usr/bin/env node
/**
 * New home page meta description, 14 December 2026.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/update-home-description.mjs
 *   Apply:                     node --env-file=.env.local scripts/update-home-description.mjs --apply
 *
 * Why: Search Console (90 days) shows people reach the site through "sunflower granny
 * square cardigan" and "Christmas tree ornament crochet pattern", so the snippet Google
 * shows under the home page now names those two, in the words people type. It also
 * stopped saying PDFs are sold only on Etsy (most are in the site's own shop now).
 * The same text is the fallback in lib/site.ts and the default in supabase/schema.sql.
 * The owner can still change it in /admin → Settings; if she already has, this skips.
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

const OLD =
  "Free easy crochet patterns and tutorials in US terms: granny square cardigans, amigurumi, Christmas ornaments and home decor, plus printable PDFs on Etsy.";
const NEW =
  "Free easy crochet patterns and tutorials in US terms: a sunflower granny square cardigan, Christmas tree ornaments, amigurumi, home decor and PDF patterns.";

const { data, error } = await supabase.from("settings").select("description").eq("id", 1).single();
if (error) throw error;
if (data.description === NEW) console.log("– already done");
else if (data.description !== OLD) console.log("– skipped: the description was changed in /admin since this was written");
else {
  console.log(`  home description (${NEW.length} characters):\n  ${NEW}`);
  if (APPLY) {
    const { error: e } = await supabase.from("settings").update({ description: NEW }).eq("id", 1);
    if (e) throw e;
  }
  console.log(`\n${APPLY ? "Applied. The home page refreshes within 5 minutes." : "Preview only. Add --apply to write."}`);
}
