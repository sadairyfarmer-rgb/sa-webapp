-- SA Dairies & Feeds: database setup for the admin page.
-- Run once in Supabase → SQL Editor → New query → paste all → Run.
-- Safe to run again: it only adds what is missing.

-- ---------- admins ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists "admins see themselves" on public.admins;
create policy "admins see themselves" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- ---------- products (rates, text, photos) ----------
create table if not exists public.products (
  id text primary key,
  sort int not null default 0,
  price numeric not null default 0,
  name_ur text not null default '',
  name_en text not null default '',
  purpose_ur text not null default '',
  purpose_en text not null default '',
  description_ur text not null default '',
  description_en text not null default '',
  photo text,
  updated_at timestamptz not null default now()
);
-- added later (same as products-v2.sql): add/remove products from the admin page
alter table public.products add column if not exists unit_ur text;
alter table public.products add column if not exists unit_en text;
alter table public.products add column if not exists kind text;
alter table public.products add column if not exists kg numeric;
alter table public.products add column if not exists specs jsonb;
alter table public.products add column if not exists active boolean not null default true;

-- ---------- feeds (Feed Balancing values) ----------
-- dm = % dry matter as fed; cp, tdn, ndf = % of dry matter; price = Rs per kg as fed.
create table if not exists public.feeds (
  id text primary key,
  sort int not null default 0,
  name_ur text not null default '',
  name_en text not null default '',
  forage boolean not null default false,
  soon boolean not null default false,
  active boolean not null default true,
  dm numeric not null default 0,
  cp numeric not null default 0,
  tdn numeric not null default 0,
  ndf numeric not null default 0,
  price numeric not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------- formulas (ready rations shown in Feed Balancing) ----------
create table if not exists public.formulas (
  id uuid primary key default gen_random_uuid(),
  sort int not null default 0,
  name_ur text not null default '',
  name_en text not null default '',
  bw numeric not null default 550,
  milk numeric not null default 20,
  fat numeric not null default 4,
  rows jsonb not null default '[]'::jsonb, -- [{ "id": "<feed id>", "kg": 10 }]
  updated_at timestamptz not null default now()
);

-- ---------- settings (Settings tab; same as settings.sql) ----------
-- One row only (id = 1). Empty text = the website's built-in wording.
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  phone text not null default '',
  whatsapp text not null default '',
  ticker_title_ur text not null default '',
  ticker_title_en text not null default '',
  ticker_text_ur text not null default '',
  ticker_text_en text not null default '',
  address_ur text not null default '',
  address_en text not null default '',
  hours_ur text not null default '',
  hours_en text not null default '',
  notice_on boolean not null default false,
  notice_ur text not null default '',
  notice_en text not null default '',
  updated_at timestamptz not null default now()
);
insert into public.settings (id, phone, whatsapp) values (1, '0321-3751175', '0321-3751175')
on conflict (id) do nothing;

-- Everyone can read; only admins can change.
do $$
declare t text;
begin
  foreach t in array array['products', 'feeds', 'formulas', 'settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select to anon, authenticated using (true)', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "admin write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- ---------- images (public bucket, admin upload) ----------
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do nothing;

drop policy if exists "admin upload images" on storage.objects;
create policy "admin upload images" on storage.objects
  for insert to authenticated with check (bucket_id = 'images' and public.is_admin());
drop policy if exists "admin change images" on storage.objects;
create policy "admin change images" on storage.objects
  for update to authenticated using (bucket_id = 'images' and public.is_admin());
drop policy if exists "admin delete images" on storage.objects;
create policy "admin delete images" on storage.objects
  for delete to authenticated using (bucket_id = 'images' and public.is_admin());

-- ---------- starting data (today's website values) ----------
insert into public.products (id, sort, price, name_ur, name_en, purpose_ur, purpose_en, description_ur, description_en, photo) values
  ('dairy-feed', 1, 3700, 'ایس اے ڈیری فیڈ', 'SA Dairy Feed', 'دودھ میں اضافہ', 'More milk',
   'دودھ کی مقدار بڑھانے کے لیے تیار کردہ متوازن خوراک، روزانہ استعمال کے لیے موزوں۔',
   'A balanced feed made to raise milk yield, suitable for daily use.', '/products/dairy-feed-cutout.webp'),
  ('fatty-fat', 2, 3600, 'فیٹی فیٹ', 'Fatty Fat', 'وزن / گوشت میں اضافہ', 'Weight and meat gain',
   'مویشیوں کا وزن اور گوشت بڑھانے کے لیے خصوصی فیڈ سپلیمنٹ۔',
   'A special feed supplement to build weight and meat on your animals.', null),
  ('cow-mat', 3, 4800, 'کاؤ میٹ', 'Cow Mat', 'فارم کا فرش', 'Barn flooring',
   'فارم کے فرش کے لیے مضبوط اور دیرپا ربڑ میٹ، جانوروں کے آرام کے لیے بہترین۔',
   'A strong, long-lasting rubber mat for the barn floor, made for animal comfort.', null)
on conflict (id) do nothing;

insert into public.feeds (id, sort, name_ur, name_en, forage, soon, dm, cp, tdn, ndf, price) values
  ('berseem', 1, 'برسیم (ہرا)', 'Berseem (green)', true, false, 15, 20, 62, 40, 6),
  ('silage', 2, 'مکئی کا سائیلج', 'Maize silage', true, false, 30, 8, 68, 48, 9),
  ('jawar', 3, 'ہری مکئی / جوار', 'Green maize / jowar', true, false, 22, 9, 60, 55, 6),
  ('toori', 4, 'توڑی (بھوسہ)', 'Wheat straw (toori)', true, false, 90, 3.5, 42, 78, 30),
  ('chokar', 5, 'چوکر', 'Wheat bran (chokar)', false, false, 91.4, 15, 71, 42.5, 88.2),
  ('makai', 6, 'مکئی', 'Maize', false, false, 87.3, 9.1, 88.1, 10.6, 74),
  ('rice-polish', 7, 'پالش', 'Rice polish', false, false, 90.2, 15.9, 76.4, 24.7, 80),
  ('maize-gluten-30', 8, 'مکئی گلوٹن 30%', 'Maize gluten feed 30%', false, false, 88.3, 29, 77.7, 30.6, 85),
  ('banola-khal', 9, 'بنولہ کھل', 'Cottonseed cake (banola khal)', false, false, 93.5, 23, 50.3, 63.4, 95),
  ('sarso-khal', 10, 'سرسوں کھل', 'Mustard cake (sarson khal)', false, false, 89.4, 34.9, 73, 21.4, 97),
  ('canola-meal', 11, 'کینولا میل', 'Canola meal', false, false, 88.8, 39.6, 70.1, 31.2, 120),
  ('soybean-meal', 12, 'سویابین میل', 'Soybean meal', false, false, 87.7, 49.5, 84.3, 14.8, 170),
  ('dairy-feed', 13, 'ایس اے ڈیری فیڈ', 'SA Dairy Feed', false, true, 0, 0, 0, 0, 87.5),
  ('fatty-fat', 14, 'فیٹی فیٹ', 'Fatty Fat', false, true, 0, 0, 0, 0, 90)
on conflict (id) do nothing;

-- ---------- make yourself admin ----------
-- 1. Supabase → Authentication → Users → Add user → Create new user
--    (your email + a password, tick "Auto Confirm User").
-- 2. Put that email below, remove the two dashes at the start, and run this line:
-- insert into public.admins (user_id, email) select id, email from auth.users where email = 'YOUR-EMAIL-HERE' on conflict do nothing;
