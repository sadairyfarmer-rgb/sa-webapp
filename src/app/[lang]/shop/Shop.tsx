"use client";

import { useEffect, useRef, useState } from "react";
import { Bean, FlaskConical, Grid2X2, Layers, Minus, Package, Plus, Search, ShoppingBasket, Wheat, X } from "lucide-react";
import { DICT, type PublicLang } from "@/lib/site";
import {
  digits, groups, groupIds, matches, money, parseQuantity, RATE_DATE, stock, summarize, unitLabel,
  type Basket, type Group, type ShopItem,
} from "@/lib/feed-shop";
import Order from "./Order";

const icons = { grains: Wheat, bran: Layers, feed: Package, meals: Bean, supplements: FlaskConical, mats: Grid2X2 };
const storageKey = "sa:shop:" + RATE_DATE;
const labels = {
  ar: {
    search: "ابحث عن صنف", all: "جميع الأصناف", quote: "اطلب السعر",
    add: "أضف", empty: "لا توجد أصناف مطابقة.", reset: "عرض الكل",
    review: "مراجعة الطلب", correct: "تحقق من الكمية", selected: "الأصناف المختارة",
    weight: "أدخل وزنًا صحيحًا بالكيلوغرام", whole: "أدخل عددًا صحيحًا",
  },
  ur: {
    search: "مکئی، چوکر یا کوئی اور چیز تلاش کریں", all: "تمام اشیا", quote: "ریٹ پوچھیں",
    add: "شامل کریں", empty: "اس نام سے کوئی چیز نہیں ملی۔", reset: "سب دکھائیں",
    review: "آرڈر دیکھیں", correct: "مقدار درست کریں", selected: "منتخب اشیا",
    weight: "کلو میں درست مقدار لکھیں", whole: "پوری تعداد لکھیں",
  },
  en: {
    search: "Search items", all: "All items", quote: "Ask for price",
    add: "Add", empty: "No items match your search.", reset: "Show all",
    review: "Review order", correct: "Check quantity", selected: "Items selected",
    weight: "Enter a weight in kg", whole: "Enter a whole number",
  },
};

export type Update = (p: ShopItem, value: string | null) => void;

export default function Shop({ lang }: { lang: PublicLang }) {
  const t = labels[lang];
  const slip = DICT[lang].slip;
  const [filter, setFilter] = useState<Group | "all">("all");
  const [query, setQuery] = useState("");
  const [basket, setBasket] = useState<Basket>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const order = summarize(basket);
  const count = order.lines.length;
  const visible = stock.filter(p => (filter === "all" || filter === p.group) && matches(p, query));
  const ur = lang === "ur";

  // Keep only item quantities while switching languages in the same browser tab.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || "{}");
      const next: Basket = {};
      for (const p of stock) {
        if (typeof saved?.[p.id] === "string" && saved[p.id].length <= 10) next[p.id] = saved[p.id];
      }
      setBasket(next);
    } catch { /* Storage can be unavailable. The in-memory cart still works. */ }
  }, []);

  function update(p: ShopItem, value: string | null) {
    const next = { ...basket };
    if (value === null) delete next[p.id];
    else next[p.id] = digits(value);
    setBasket(next);
    try { sessionStorage.setItem(storageKey, JSON.stringify(next)); } catch {}
    if (!Object.keys(next).length) dialog.current?.close();
  }

  function edit(p: ShopItem) {
    dialog.current?.close();
    setQuery("");
    setFilter("all");
    requestAnimationFrame(() => {
      const input = document.getElementById("qty-" + p.id) as HTMLInputElement | null;
      input?.scrollIntoView({ block: "center" });
      input?.focus({ preventScroll: true });
      input?.select();
    });
  }

  function reset() {
    setFilter("all");
    setQuery("");
    search.current?.focus();
  }

  const pill = (active: boolean) =>
    "min-h-11 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1 text-sm font-semibold transition-colors xl:px-2.5 " +
    (active ? "border-cc-green bg-cc-green text-white" : "border-cc-line bg-white hover:bg-cc-mint");

  return (
    <div className="mt-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div role="search" className="relative flex h-13 min-w-0 flex-1 xl:min-w-52 items-center gap-2 rounded-2xl border border-cc-line bg-white px-4 focus-within:border-cc-green">
          <Search size={19} aria-hidden className="shrink-0 text-cc-muted" />
          <input ref={search} value={query} onChange={e => { setQuery(e.target.value); setFilter("all"); }}
            aria-label={t.search} placeholder={t.search} className="h-full w-full min-w-0 bg-transparent text-base outline-none placeholder:text-sm placeholder:text-cc-muted" />
          {query && <button onClick={reset} aria-label={t.reset} className="grid size-10 shrink-0 cursor-pointer place-items-center"><X size={18} /></button>}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.all}>
          <button className={pill(filter === "all")} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
            {t.all} <bdi className="latin">{stock.length}</bdi>
          </button>
          {groupIds.map(id => (
            <button key={id} className={pill(filter === id)} aria-pressed={filter === id}
              onClick={() => { setFilter(id); setQuery(""); }}>{groups[id][lang]}</button>
          ))}
        </div>
      </div>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="grid min-w-0 gap-8">
          <p className="sr-only" role="status">{t.all} {visible.length} · {t.selected} {count}</p>
          {!visible.length && (
            <div className="rounded-2xl bg-white px-4 py-10 text-center">
              <p>{t.empty}</p>
              <button onClick={reset} className="mt-4 cursor-pointer font-semibold underline">{t.reset}</button>
            </div>
          )}
          {groupIds.map(id => {
            const items = visible.filter(p => p.group === id);
            if (!items.length) return null;
            const Icon = icons[id];
            return (
              <section key={id} aria-labelledby={"group-" + id}>
                <h2 id={"group-" + id} className="mb-3 flex items-center gap-3 text-xl font-bold">
                  <span className="grid size-10 place-items-center rounded-xl bg-cc-yellow"><Icon size={22} aria-hidden /></span>
                  {groups[id][lang]} <span className="latin text-sm font-medium text-cc-muted">({items.length})</span>
                </h2>
                <ul className="divide-y divide-cc-line overflow-hidden rounded-2xl border border-cc-line bg-white">
                  {items.map(p => {
                    const raw = basket[p.id];
                    const added = raw !== undefined;
                    const qty = added ? parseQuantity(p, raw) : null;
                    const price = p.price === null ? t.quote : money(p.price, lang);
                    const inputId = "qty-" + p.id;
                    const step = (delta: number) => {
                      const n = Math.round(((qty ?? 0) + delta) * 1000) / 1000;
                      update(p, n <= 0 ? null : String(n));
                    };
                    return (
                      <li id={p.id} key={p.id} className={`grid scroll-mt-28 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-3 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(9rem,0.8fr)_10rem] sm:px-5 sm:py-4 ${added ? "bg-cc-mint/60" : "hover:bg-cc-cream/45"}`}>
                        <h3 className="font-bold [html[lang=en]_&]:leading-snug">{p[lang]}</h3>
                        <div className="col-start-1 row-start-2 flex flex-wrap items-baseline gap-x-1.5 text-sm sm:col-start-2 sm:row-start-1 sm:block">
                          <span className={`font-bold sm:block sm:text-base ${p.price === null ? "text-[#884508]" : ""}`}>{price}</span>
                          <span className="text-cc-muted">{lang === "ar" ? "لكل " : ur ? "فی " : "per "}{unitLabel(p, lang)}</span>
                        </div>
                        <div className="col-start-2 row-span-2 row-start-1 justify-self-end sm:col-start-3 sm:row-span-1">
                          {added ? (
                            <div dir="ltr" className="flex items-center rounded-xl border border-cc-green/25 bg-white">
                              <button className="grid size-10 cursor-pointer place-items-center rounded-xl hover:bg-cc-mint sm:size-11"
                                aria-label={slip.less + " " + p[lang]} onClick={() => step(-1)}><Minus size={16} /></button>
                              <input id={inputId} type="text" inputMode={p.unit === "kg" ? "decimal" : "numeric"}
                                aria-label={`${slip.qty} · ${p[lang]} · ${unitLabel(p, lang)}`} value={raw}
                                aria-invalid={qty === null} aria-describedby={qty === null ? inputId + "-error" : undefined}
                                className="latin h-10 w-[3.5rem] min-w-0 text-center text-base font-semibold aria-invalid:text-red-800"
                                onFocus={e => e.target.select()} onChange={e => update(p, e.target.value)} />
                              <button className="grid size-10 cursor-pointer place-items-center rounded-xl hover:bg-cc-mint disabled:opacity-40 sm:size-11"
                                disabled={qty !== null && qty >= 999999}
                                aria-label={slip.more + " " + p[lang]} onClick={() => step(1)}><Plus size={16} /></button>
                            </div>
                          ) : (
                            <button onClick={() => update(p, "1")} aria-label={t.add + " " + p[lang]}
                              className="flex min-h-11 min-w-23 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-cc-mint px-3 py-1 text-sm font-bold transition-colors hover:bg-cc-green hover:text-white sm:min-w-27">
                              <Plus aria-hidden size={16} />{t.add}
                            </button>
                          )}
                        </div>
                        {added && qty === null && (
                          <p role="alert" id={inputId + "-error"} className="col-span-full mt-1 text-end text-sm text-red-800">
                            {p.unit === "kg" ? t.weight : t.whole}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
        <aside className="sticky top-22 hidden min-w-0 lg:block">
          <Order lang={lang} order={order} update={update} edit={edit} />
        </aside>
      </div>
      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-cc-line bg-cc-cream p-2 pb-[calc(.5rem+env(safe-area-inset-bottom))] lg:hidden">
          <button onClick={() => dialog.current?.showModal()} aria-haspopup="dialog"
            className="mx-auto flex min-h-14 w-full max-w-lg cursor-pointer items-center justify-between gap-2 rounded-2xl bg-cc-green px-4 py-1 text-sm font-bold text-white">
            <span className="flex items-center gap-2"><ShoppingBasket aria-hidden size={20} />{t.review} ({count})</span>
            <span className="text-cc-yellow">{!order.valid ? t.correct : order.unpriced === count ? t.quote : money(order.subtotal, lang) + (order.unpriced ? " +" : "")}</span>
          </button>
        </div>
      )}
      <dialog ref={dialog} aria-label={slip.title} className="fixed inset-0 m-auto max-h-[94dvh] w-[min(95vw,26rem)] overflow-auto overscroll-contain rounded-3xl bg-white text-cc-green backdrop:bg-black/55">
        <Order lang={lang} order={order} update={update} edit={edit} close={() => dialog.current?.close()} />
      </dialog>
    </div>
  );
}
