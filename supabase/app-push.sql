-- SA Dairies & Feeds: app users and notification subscribers (Admin → App tab).
-- Run once in Supabase → SQL Editor → New query → paste all → Run.
-- Safe to run again.
--
-- No names or phone numbers are stored: an app user is a random ID made on
-- the phone, a subscriber is the push address the phone's browser gives.
-- Visitors can only add or refresh their own entry (through the two
-- functions below); only a logged-in admin can read the lists and counts.

-- Phones that opened the installed app (one row per phone).
create table if not exists public.app_users (
  device_id text primary key,
  platform text not null default '',
  lang text not null default 'ur',
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now()
);

-- Phones that allowed notifications.
create table if not exists public.push_subscriptions (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  lang text not null default 'ur',
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);

alter table public.app_users enable row level security;
alter table public.push_subscriptions enable row level security;

drop policy if exists "admin read" on public.app_users;
create policy "admin read" on public.app_users for select to authenticated using (public.is_admin());
drop policy if exists "admin read" on public.push_subscriptions;
create policy "admin read" on public.push_subscriptions for select to authenticated using (public.is_admin());
drop policy if exists "admin delete" on public.push_subscriptions;
create policy "admin delete" on public.push_subscriptions for delete to authenticated using (public.is_admin());

-- Called by the app when it opens: add this phone or update its last visit.
create or replace function public.track_app_user(p_device text, p_platform text, p_lang text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_device is null or length(p_device) < 8 or length(p_device) > 64 then return; end if;
  insert into public.app_users (device_id, platform, lang)
  values (p_device, left(coalesce(p_platform, ''), 40), case when p_lang = 'en' then 'en' else 'ur' end)
  on conflict (device_id) do update
    set last_seen = now(), platform = excluded.platform, lang = excluded.lang;
end $$;

-- Called when the phone allows notifications: save or refresh its push address.
create or replace function public.register_push(p_endpoint text, p_p256dh text, p_auth text, p_lang text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_endpoint is null or p_endpoint not like 'https://%' or length(p_endpoint) > 1000 then return; end if;
  if p_p256dh is null or p_auth is null or length(p_p256dh) > 200 or length(p_auth) > 100 then return; end if;
  insert into public.push_subscriptions (endpoint, p256dh, auth, lang)
  values (p_endpoint, p_p256dh, p_auth, case when p_lang = 'en' then 'en' else 'ur' end)
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth, lang = excluded.lang, last_seen = now();
end $$;

-- Counts for the admin page (admins only).
create or replace function public.app_stats()
returns json language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then return null; end if;
  return json_build_object(
    'users', (select count(*) from public.app_users),
    'users_7d', (select count(*) from public.app_users where last_seen > now() - interval '7 days'),
    'subscribers', (select count(*) from public.push_subscriptions)
  );
end $$;

revoke all on function public.track_app_user(text, text, text) from public;
revoke all on function public.register_push(text, text, text, text) from public;
revoke all on function public.app_stats() from public;
grant execute on function public.track_app_user(text, text, text) to anon, authenticated;
grant execute on function public.register_push(text, text, text, text) to anon, authenticated;
grant execute on function public.app_stats() to authenticated;
