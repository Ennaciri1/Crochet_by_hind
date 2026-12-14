-- =====================================================================
--  Add the Google Tag Manager container id (Google Analytics) to the
--  site settings, so it can be changed or switched off in /admin → Settings.
--  Supabase → SQL Editor → New query → paste all of this → Run.
--  Safe to run more than once.
--
--  Until this runs, the site uses the id written in lib/site.ts.
-- =====================================================================

alter table public.settings
  add column if not exists gtm_id text not null default '';

-- Fill in the container, only where the field is still empty. Emptying it later
-- in /admin switches Analytics off; running this file again will put it back,
-- so do not run it again after switching it off.
update public.settings
set gtm_id = 'GTM-TRG4RBLV'
where id = 1 and gtm_id = '';
