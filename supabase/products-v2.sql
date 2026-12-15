-- SA Dairies & Feeds: let the admin page add and remove products.
-- Run once in Supabase → SQL Editor → New query → paste all → Run.
-- Safe to run again: it only adds what is missing.
-- (Already included in setup.sql for a fresh project.)

alter table public.products add column if not exists unit_ur text;          -- e.g. بوری
alter table public.products add column if not exists unit_en text;          -- e.g. bag
alter table public.products add column if not exists kind text;             -- bag, mat or other (picks the drawing when there is no photo)
alter table public.products add column if not exists kg numeric;            -- kg per unit, for the per-kg price; empty = none
alter table public.products add column if not exists specs jsonb;           -- [{ "label": { "ur": "...", "en": "..." }, "value": "40 kg" }]
alter table public.products add column if not exists active boolean not null default true; -- false = hidden from the website
