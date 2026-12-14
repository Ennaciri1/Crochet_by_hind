#!/usr/bin/env node
/**
 * Two on-page SEO changes from Search Console data, 14 December 2026.
 *
 *   Preview (writes nothing):  node --env-file=.env.local scripts/seo-gnome-and-hook-chart.mjs
 *   Apply:                     node --env-file=.env.local scripts/seo-gnome-and-hook-chart.mjs --apply
 *
 * 1. Gnome door hanger. The retired /blog/scandinavian-christmas-gnome-crochet-pattern
 *    had the most clicks of any page (7 in 90 days, position 9) for the same curly-beard
 *    gnome, and now redirects here (lib/retired-posts.json). Its searchers typed
 *    "scandinavian / nordic gnome crochet pattern", words this post never used, so Google
 *    had little reason to pass that page's place on to it. The post (not yet indexed) now
 *    says what the design is: a Scandinavian-style gnome.
 * 2. Hook sizes chart. It shows for "american crochet needle sizes" and "f crochet hook in
 *    mm" without answering either; two FAQ answers do, with the chart's own numbers.
 *
 * Each post is skipped if it was edited in /admin after this was written. Safe to run twice.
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

const GNOME_INTRO_END = "it makes a real statement on a door.";
const GNOME_SENTENCE =
  " It is a Scandinavian-style gnome, the kind called a tomte or nisse: the hat sits low over the eyes, so the round nose and the beard give it all its character.";

const changes = [
  {
    slug: "christmas-gnome-door-hanger-crochet-pattern",
    lastEdit: "2026-12-14T11:24:16.349337+00:00",
    done: (p) => p.content.includes(GNOME_SENTENCE),
    patch: (p) => {
      if (p.content.split(GNOME_INTRO_END).length - 1 !== 1) return null;
      return {
        seo_title: "Christmas Gnome Crochet Pattern: Scandinavian Door Hanger",
        seo_description:
          "Crochet a 20-inch Scandinavian-style Christmas gnome door hanger: striped hat, pompom and a curly beard of 34 corkscrew curls. Advanced beginner PDF pattern.",
        content: p.content.replace(GNOME_INTRO_END, GNOME_INTRO_END + GNOME_SENTENCE),
      };
    },
  },
  {
    slug: "crochet-hook-sizes-chart",
    lastEdit: "2026-12-13T17:31:01.554509+00:00",
    done: (p) => (p.faq ?? []).some((f) => f.q === "What size is an F crochet hook in mm?"),
    patch: (p) => ({
      faq: [
        ...(p.faq ?? []),
        {
          q: "What size is an F crochet hook in mm?",
          a: "An F hook (US F-5) is 3.75 mm, between the E-4 (3.5 mm) and the G-6 (4 mm). It has no exact old UK number, so check the millimeters printed on the hook.",
        },
        {
          q: "What are the American crochet hook sizes?",
          a: "American (US) crochet hooks, sometimes called crochet needles, are named by a letter and a number, from B-1 (2.25 mm) to P/Q (15 mm). The letter is easy to remember, but the millimeter size printed on the hook is the one to trust, because brands do not always agree on a letter.",
        },
      ],
    }),
  },
];

let changed = 0;
for (const c of changes) {
  const { data: post, error } = await supabase.from("posts").select("id, content, faq, updated_at").eq("slug", c.slug).single();
  if (error) throw error;
  if (c.done(post)) { console.log(`– ${c.slug}: already done`); continue; }
  if (new Date(post.updated_at).getTime() !== new Date(c.lastEdit).getTime()) {
    console.log(`– ${c.slug}: skipped, edited in /admin on ${post.updated_at}`);
    continue;
  }
  const patch = c.patch(post);
  if (!patch) { console.log(`– ${c.slug}: skipped, the text to change was not found`); continue; }
  changed++;
  console.log(`  ${c.slug}: ${Object.keys(patch).join(", ")}`);
  if (APPLY) {
    const { error: e } = await supabase.from("posts").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", post.id);
    if (e) throw e;
  }
}
console.log(`\n${APPLY ? "Applied" : "Would apply"} ${changed} change(s).${APPLY ? " Pages refresh within 5 minutes." : " Add --apply to write."}`);
