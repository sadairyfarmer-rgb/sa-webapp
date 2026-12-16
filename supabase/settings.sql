-- SA Dairies & Feeds: site settings edited on the admin page (Settings tab).
-- Run once in Supabase → SQL Editor → New query → paste all → Run.
-- Safe to run again: it only adds what is missing and never overwrites your values.
-- (Already included in setup.sql for a fresh project.)

-- One row only (id = 1). Empty text = the website's built-in wording.
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  phone text not null default '',            -- shown and dialled, e.g. 0321-3751175
  whatsapp text not null default '',         -- every WhatsApp button, e.g. 0321-3751175
  ticker_title_ur text not null default '',  -- orange moving strip, after the rates
  ticker_title_en text not null default '',
  ticker_text_ur text not null default '',
  ticker_text_en text not null default '',
  address_ur text not null default '',       -- footer contact section
  address_en text not null default '',
  hours_ur text not null default '',
  hours_en text not null default '',
  notice_on boolean not null default false,  -- message bar at the top of every page
  notice_ur text not null default '',
  notice_en text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.settings enable row level security;
drop policy if exists "public read" on public.settings;
create policy "public read" on public.settings for select to anon, authenticated using (true);
drop policy if exists "admin write" on public.settings;
create policy "admin write" on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into public.settings (id, phone, whatsapp) values (1, '0321-3751175', '0321-3751175')
on conflict (id) do nothing;
