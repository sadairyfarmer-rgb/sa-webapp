// Feed ingredients, prices and lab reports, read live from abtrader.pk (the
// owner's raw-material shop). abtrader's admin is where rates and values are
// kept; this site only reads them. Where an item has a lab report, the lab
// values win over the item's own values. If abtrader.pk cannot be reached,
// the snapshot in abtrader-snapshot.ts is used, so the tools never break.

import { arabicFeed } from "./feed-shop";
import type { Feed } from "./nutrition";
import { ABT_ITEMS, ABT_REPORTS } from "./abtrader-snapshot";

export const ABT_URL = "https://www.abtrader.pk";

export type AbtItem = {
  id: string;
  cat: string;
  en: string;
  ur: string;
  mode: string; // "kg" | "bag" | "pc"
  bagKg: number;
  cash: number;
  dm: number;
  cp: number;
  tdn: number;
  ndf: number;
  order?: number;
};

export type AbtReport = {
  item: string;
  title: string;
  lab: string;
  date: string;
  dm: number | "";
  cp: number | "";
  fat: number | "";
  fibre: number | "";
  ash: number | "";
  ndf: number | "";
  tdn: number | "";
};

/** abtrader's SA Pala is this site's SA Dairy Feed. */
const SA_ID: Record<string, string> = { "sa-feed": "dairy-feed" };

// Picker groups, in this order. "sa" = this company's own products.
export const FEED_GROUPS = [
  { id: "sa", ur: "ایس اے کی مصنوعات", ar: "منتجات إس إيه", en: "SA products" },
  { id: "farm", ur: "اپنا چارہ", ar: "أعلاف المزرعة", en: "Farm forage" },
  { id: "pala", ur: "پالا اور فیڈ", ar: "العلف المركز", en: "Pala & feed" },
  { id: "grains", ur: "دانے اور خام مال", ar: "الحبوب والمواد الخام", en: "Grains & raw materials" },
  { id: "byproducts", ur: "چوکر اور چورے", ar: "النخالة والمنتجات الثانوية", en: "By-products & choras" },
  { id: "protein", ur: "پروٹین میل اور کھل", ar: "الكسب ومصادر البروتين", en: "Protein meals & oil cakes" },
  { id: "additives", ur: "سپلیمنٹ اور ایڈیٹوز", ar: "المكملات والإضافات", en: "Supplements & additives" },
] as const;

const n = (v: unknown) => {
  const x = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(x) ? x : 0;
};
const has = (v: unknown) => v !== "" && v != null && Number.isFinite(n(v)) && n(v) > 0;

/** Shop items to balancing feeds: price per kg, and lab values where there is a report. */
export function abtFeeds(items: AbtItem[], reports: AbtReport[]): Feed[] {
  return items
    .filter((i) => i.mode !== "pc" && i.cat !== "mats")
    .sort((a, b) => n(a.order) - n(b.order))
    .map((i) => {
      const lab = reports.find((r) => r.item === i.id);
      const pick = (k: "dm" | "cp" | "tdn" | "ndf") => (lab && has(lab[k]) ? n(lab[k]) : n(i[k]));
      const id = SA_ID[i.id] ?? i.id;
      return {
        id,
        cat: SA_ID[i.id] ? "sa" : i.cat,
        name: { ur: i.ur || i.en, ar: arabicFeed(i.id, i.en || i.ur), en: i.en || i.ur },
        dm: pick("dm"),
        cp: pick("cp"),
        tdn: pick("tdn"),
        ndf: pick("ndf"),
        bag: n(i.bagKg) || 40,
        ...(lab && has(lab.fibre) ? { cf: n(lab.fibre) } : {}),
        ...(lab && has(lab.fat) ? { fat: n(lab.fat) } : {}),
        price: i.mode === "bag" ? Math.round((n(i.cash) / (n(i.bagKg) || 40)) * 100) / 100 : n(i.cash),
      };
    });
}

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${ABT_URL}${path}`, { next: { revalidate: 300, tags: ["abtrader"] } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Live items and lab reports; the snapshot if abtrader.pk does not answer. */
export async function getAbtrader(): Promise<{ items: AbtItem[]; reports: AbtReport[]; live: boolean }> {
  const [i, r] = await Promise.all([
    get<{ items: AbtItem[] }>("/api/items?noimg=1"),
    get<{ list: AbtReport[] }>("/api/reports"),
  ]);
  const items = Array.isArray(i?.items) && i.items.length ? i.items : ABT_ITEMS;
  const reports = Array.isArray(r?.list) ? r.list : ABT_REPORTS;
  return { items, reports, live: Boolean(i?.items?.length) };
}

// Farm forages (not sold in the shop): abtrader.pk's own defaults plus typical textbook ADF/fat %.
export const FORAGES: Feed[] = [
  { id: "berseem", cat: "farm", forage: true, name: { ur: "برسیم (ہرا)", ar: "برسيم أخضر", en: "Berseem (green)" }, dm: 15, cp: 20, tdn: 62, ndf: 40, adf: 30, fat: 2.5, price: 6 },
  { id: "silage", cat: "farm", forage: true, name: { ur: "مکئی کا سائیلج", ar: "سيلاج الذرة", en: "Maize silage" }, dm: 30, cp: 8, tdn: 68, ndf: 48, adf: 28, fat: 3.1, price: 9 },
  { id: "jawar", cat: "farm", forage: true, name: { ur: "ہری مکئی / جوار", ar: "ذرة خضراء أو سورغم", en: "Green maize / jowar" }, dm: 22, cp: 9, tdn: 60, ndf: 55, adf: 33, fat: 2.4, price: 6 },
  { id: "toori", cat: "farm", forage: true, name: { ur: "توڑی (بھوسہ)", ar: "تبن القمح", en: "Wheat straw (toori)" }, dm: 90, cp: 3.5, tdn: 42, ndf: 78, adf: 50, fat: 1.5, price: 30 },
];

// SA products not in the abtrader shop yet: shown, but waiting for a lab report.
const SA_SOON: Feed[] = [
  { id: "fatty-fat", cat: "sa", soon: true, name: { ur: "فیٹی فیٹ", ar: "فيتي فات", en: "Fatty Fat" }, dm: 0, cp: 0, tdn: 0, ndf: 0, price: 90 },
];

/** The whole balancing list: forages, abtrader items, then SA items still waiting. */
export function buildFeeds(items: AbtItem[], reports: AbtReport[]): Feed[] {
  const list = [...FORAGES, ...abtFeeds(items, reports)];
  return [...list, ...SA_SOON.filter((x) => !list.some((f) => f.id === x.id))];
}

/** The SA Pala (SA Dairy Feed) lab report. */
export async function getSaLabReport(): Promise<AbtReport | undefined> {
  const { reports } = await getAbtrader();
  return reports.find((r) => r.item === "sa-feed") ?? ABT_REPORTS.find((r) => r.item === "sa-feed");
}

/** ME (Mcal per kg) from TDN %, the usual rule: DE = 0.04409 × TDN, ME = 0.82 × DE. */
export const meFromTdn = (tdn: number) => Math.round(tdn * 0.04409 * 0.82 * 100) / 100;
