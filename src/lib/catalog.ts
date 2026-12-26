// Live catalogue: rates, product text and photos and formulas, read from
// Supabase (edited on /admin). The feed-balancing ingredients, their rates
// and lab values come live from abtrader.pk (abtrader.ts); the Supabase feed
// table is only a fallback when abtrader.pk cannot be reached. If Supabase is not set up or cannot
// be reached, the built-in values in site.ts and nutrition.ts are used, so the
// site never breaks. Pages refresh from Supabase at most once a minute.

import {
  DEFAULT_SETTINGS,
  PRODUCTS,
  PRODUCT_KINDS,
  phoneDigits,
  type Product,
  type ProductKind,
  type ProductSpec,
  type Settings,
} from "./site";
import { arabicFeed } from "./feed-shop";
import { FEEDS, type Feed } from "./nutrition";
import { buildFeeds, getAbtrader } from "./abtrader";

export type Formula = {
  id: string;
  name: { ur: string; en: string; ar: string };
  bw: number;
  milk: number;
  fat: number;
  rows: { id: string; kg: number }[];
};

export type Catalog = { products: Product[]; feeds: Feed[]; formulas: Formula[]; settings: Settings; live: boolean };

type SettingsRow = {
  phone: string | null;
  whatsapp: string | null;
  ticker_title_ur: string | null;
  ticker_title_en: string | null;
  ticker_text_ur: string | null;
  ticker_text_en: string | null;
  address_ur: string | null;
  address_en: string | null;
  hours_ur: string | null;
  hours_en: string | null;
  notice_on: boolean | null;
  notice_ur: string | null;
  notice_en: string | null;
};

const txt = (v: string | null | undefined) => (v ?? "").trim();

// A number that does not look like a Pakistani phone number is ignored, so a
// typo on /admin can never break every call and WhatsApp button.
export function toSettings(r: SettingsRow | null | undefined): Settings {
  if (!r) return DEFAULT_SETTINGS;
  const phone = phoneDigits(txt(r.phone));
  const wa = phoneDigits(txt(r.whatsapp)) ?? phone;
  return {
    phoneDisplay: phone ? txt(r.phone) : DEFAULT_SETTINGS.phoneDisplay,
    phoneTel: phone ? `+${phone}` : DEFAULT_SETTINGS.phoneTel,
    whatsapp: wa ?? DEFAULT_SETTINGS.whatsapp,
    tickerTitle: { ar: "", ur: txt(r.ticker_title_ur), en: txt(r.ticker_title_en) },
    tickerText: { ar: "", ur: txt(r.ticker_text_ur), en: txt(r.ticker_text_en) },
    address: { ar: "", ur: txt(r.address_ur), en: txt(r.address_en) },
    hours: { ar: txt(r.hours_en), ur: txt(r.hours_ur), en: txt(r.hours_en) },
    notice: { on: Boolean(r.notice_on), text: { ar: txt(r.notice_en) || txt(r.notice_ur), ur: txt(r.notice_ur), en: txt(r.notice_en) } },
  };
}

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
  // added by products-v2.sql; missing or null = use the built-in value
  unit_ur?: string | null;
  unit_en?: string | null;
  kind?: string | null;
  kg?: number | null;
  specs?: unknown;
  active?: boolean | null;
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

// Only well-formed spec lines from the database: [{ label: { ur, en }, value }].
const specArabic: Record<string, string> = {
  weight: "الوزن", size: "الأبعاد", thickness: "السماكة", carries: "الحمولة", "mat weight": "وزن الحصيرة",
};

function toSpecs(value: unknown): ProductSpec[] | null {
  if (!Array.isArray(value)) return null;
  const specs = value
    .filter((s): s is { label?: { ur?: unknown; en?: unknown; ar?: unknown }; value?: unknown } => Boolean(s) && typeof s === "object")
    .map((s) => ({
      label: { ar: String(s.label?.ar || specArabic[String(s.label?.en).trim().toLowerCase()] || s.label?.en || s.label?.ur || ""), ur: String(s.label?.ur ?? ""), en: String(s.label?.en ?? "") },
      value: String(s.value ?? "").trim(),
    }))
    .filter((s) => s.value && (s.label.ur || s.label.en));
  return specs.length ? specs : null;
}

// The database is the product list: a row added on /admin becomes a product,
// a removed row disappears, active = false hides it. For the three products
// built into site.ts, empty database fields fall back to the built-in values
// (specs, poster, unit and so on), so the site never shows a blank.
export function mergeProducts(rows: ProductRow[] | null): Product[] {
  if (!rows || !rows.length) return PRODUCTS;
  return rows
    .filter((r) => r.active !== false)
    .sort((a, b) => (Number(a.sort) || 0) - (Number(b.sort) || 0))
    .map((r) => {
      const base = PRODUCTS.find((p) => p.id === r.id);
      const kind = (PRODUCT_KINDS as readonly string[]).includes(r.kind ?? "") ? (r.kind as ProductKind) : (base?.kind ?? "other");
      const kg = r.kg == null ? base?.kg : Number(r.kg) > 0 ? Number(r.kg) : undefined;
      const nameUr = pick(r.name_ur, base?.name.ur ?? r.name_en);
      const nameEn = pick(r.name_en, base?.name.en ?? r.name_ur);
      return {
        id: r.id,
        price: Number(r.price) > 0 ? Number(r.price) : (base?.price ?? 0),
        unit: { ar: base?.unit.ar ?? (kind === "bag" ? "كيس" : "قطعة"), ur: pick(r.unit_ur, base?.unit.ur ?? "عدد"), en: pick(r.unit_en, base?.unit.en ?? "piece") },
        name: { ar: base?.name.ar ?? nameEn, ur: nameUr, en: nameEn },
        purpose: { ar: base?.purpose.ar ?? txt(r.purpose_en), ur: pick(r.purpose_ur, base?.purpose.ur ?? ""), en: pick(r.purpose_en, base?.purpose.en ?? "") },
        description: { ar: base?.description.ar ?? txt(r.description_en), ur: pick(r.description_ur, base?.description.ur ?? ""), en: pick(r.description_en, base?.description.en ?? "") },
        specs: toSpecs(r.specs) ?? base?.specs ?? [],
        kind,
        kg,
        // A photo uploaded in admin wins; otherwise the built-in cutout (public/products).
        photo: r.photo || base?.photo,
        poster: base?.poster,
      };
    });
}

export function toFeeds(rows: FeedRow[] | null): Feed[] {
  if (!rows || !rows.length) return FEEDS;
  return rows
    .filter((r) => r.active)
    .map((r) => {
      const v = { dm: Number(r.dm) || 0, cp: Number(r.cp) || 0, tdn: Number(r.tdn) || 0, ndf: Number(r.ndf) || 0 };
      return {
        id: r.id,
        name: { ar: arabicFeed(r.id, r.name_en || r.id), ur: pick(r.name_ur, r.id), en: pick(r.name_en, r.id) },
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
    name: { ar: r.name_en || r.name_ur, ur: pick(r.name_ur, r.name_en), en: pick(r.name_en, r.name_ur) },
    bw: Number(r.bw) || 550,
    milk: Number(r.milk) || 0,
    fat: Number(r.fat) || 4,
    rows: Array.isArray(r.rows) ? r.rows : [],
  }));
}

export async function getCatalog(): Promise<Catalog> {
  const [p, f, m, s, abt] = await Promise.all([
    rest<ProductRow>("products", "select=*&order=sort"),
    rest<FeedRow>("feeds", "select=*&order=sort"),
    rest<FormulaRow>("formulas", "select=*&order=sort"),
    rest<SettingsRow>("settings", "select=*&id=eq.1"),
    getAbtrader(),
  ]);
  const feeds = abt.live || !f?.length ? buildFeeds(abt.items, abt.reports) : toFeeds(f);
  return { products: mergeProducts(p), feeds, formulas: toFormulas(m), settings: toSettings(s?.[0]), live: Boolean(p) };
}

export async function getSettings() {
  return (await getCatalog()).settings;
}

export async function getProduct(id: string) {
  return (await getCatalog()).products.find((p) => p.id === id);
}
