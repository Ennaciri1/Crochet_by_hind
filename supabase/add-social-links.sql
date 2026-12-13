-- =====================================================================
--  Add the Instagram and Facebook links to the site settings
--  (footer + the profiles Google links to the site).
--  Supabase → SQL Editor → New query → paste all of this → Run.
--  Safe to run more than once.
-- =====================================================================

alter table public.settings
  add column if not exists instagram_url text not null default '',
  add column if not exists facebook_url text not null default '';

-- Fill in the profiles, only where the field is still empty. Edit them afterwards
-- in /admin → Settings; running this file again will not overwrite your version.
update public.settings
set instagram_url = 'https://www.instagram.com/crochet_henouda/'
where id = 1 and instagram_url = '';

update public.settings
set facebook_url = 'https://www.facebook.com/crochetbyhenouda/'
where id = 1 and facebook_url = '';
