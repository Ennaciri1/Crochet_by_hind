-- =====================================================================
--  Add the Fourthwall product link to posts, so each pattern post can
--  send readers straight to the product page to buy the PDF.
--  Supabase → SQL Editor → New query → paste all of this → Run.
--  Safe to run more than once.
-- =====================================================================

alter table public.posts
  add column if not exists shop_url text not null default '';

-- Tell the API about the new column right away instead of after a restart.
notify pgrst, 'reload schema';
