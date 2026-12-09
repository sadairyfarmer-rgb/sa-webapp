// Live catalogue: rates, product text and photos and formulas, read from
// Supabase (edited on /admin). The feed-balancing ingredients, their rates
// and lab values come live from abtrader.pk (abtrader.ts); the Supabase feed
// table is only a fallback when abtrader.pk cannot be reached. If Supabase is not set up or cannot
// be reached, the built-in values in site.ts and nutrition.ts are used, so the
// site never breaks. Pages refresh from Supabase at most once a minute.

import { PRODUCTS, type Product } from "./site";
import { FEEDS, type Feed } from "./nutrition";
import { buildFeeds, getAbtrader } from "./abtrader";

export type Formula = {
  id: string;
  name: { ur: string; en: string };
  bw: number;
  milk: number;
  fat: number;
  rows: { id: string; kg: number }[];
};

export type Catalog = { products: Product[]; feeds: Feed[]; formulas: Formula[]; live: boolean };

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

type ProductRow = {
  id: string;
  sort: number;
  price: number;
  name_ur: string;
  name_en: string;
  purpose_ur: string;
  purpose_en: string;
  description_ur: string;
  description_en: string;
  photo: string | null;
};
type FeedRow = {
  id: string;
  name_ur: string;
  name_en: string;
  forage: boolean;
  soon: boolean;
  active: boolean;
  dm: number;
  cp: number;
  tdn: number;
  ndf: number;
  price: number;
};
type FormulaRow = { id: string; name_ur: string; name_en: string; bw: number; milk: number; fat: number; rows: { id: string; kg: number }[] };

async function rest<T>(table: string, query: string): Promise<T[] | null> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
      headers: { apikey: SUPABASE_KEY },
      next: { revalidate: 60, tags: ["catalog"] },
    });
    if (!res.ok) return null;
    return (await res.json()) as T[];
  } catch {
    return null;
  }
}

const pick = (value: string | null | undefined, fallback: string) => (value && value.trim() ? value : fallback);

export function mergeProducts(rows: ProductRow[] | null): Product[] {
  if (!rows) return PRODUCTS;
  return PRODUCTS.map((p) => {
    const r = rows.find((x) => x.id === p.id);
    if (!r) return p;
    return {
      ...p,
      price: Number(r.price) > 0 ? Number(r.price) : p.price,
      name: { ur: pick(r.name_ur, p.name.ur), en: pick(r.name_en, p.name.en) },
      purpose: { ur: pick(r.purpose_ur, p.purpose.ur), en: pick(r.purpose_en, p.purpose.en) },
      description: { ur: pick(r.description_ur, p.description.ur), en: pick(r.description_en, p.description.en) },
      photo: r.photo || undefined,
    };
  }).sort((a, b) => (rows.find((x) => x.id === a.id)?.sort ?? 99) - (rows.find((x) => x.id === b.id)?.sort ?? 99));
}

export function toFeeds(rows: FeedRow[] | null): Feed[] {
  if (!rows || !rows.length) return FEEDS;
  return rows
    .filter((r) => r.active)
    .map((r) => {
      const v = { dm: Number(r.dm) || 0, cp: Number(r.cp) || 0, tdn: Number(r.tdn) || 0, ndf: Number(r.ndf) || 0 };
      return {
        id: r.id,
        name: { ur: pick(r.name_ur, r.id), en: pick(r.name_en, r.id) },
        forage: r.forage,
        soon: r.soon || !(v.dm > 0 && v.tdn > 0),
        ...v,
        price: Number(r.price) || 0,
      };
    });
}

export function toFormulas(rows: FormulaRow[] | null): Formula[] {
  return (rows ?? []).map((r) => ({
    id: r.id,
    name: { ur: pick(r.name_ur, r.name_en), en: pick(r.name_en, r.name_ur) },
    bw: Number(r.bw) || 550,
    milk: Number(r.milk) || 0,
    fat: Number(r.fat) || 4,
    rows: Array.isArray(r.rows) ? r.rows : [],
  }));
}

export async function getCatalog(): Promise<Catalog> {
  const [p, f, m, abt] = await Promise.all([
    rest<ProductRow>("products", "select=*&order=sort"),
    rest<FeedRow>("feeds", "select=*&order=sort"),
    rest<FormulaRow>("formulas", "select=*&order=sort"),
    getAbtrader(),
  ]);
  const feeds = abt.live || !f?.length ? buildFeeds(abt.items, abt.reports) : toFeeds(f);
  return { products: mergeProducts(p), feeds, formulas: toFormulas(m), live: Boolean(p) };
}

export async function getProduct(id: string) {
  return (await getCatalog()).products.find((p) => p.id === id);
}
