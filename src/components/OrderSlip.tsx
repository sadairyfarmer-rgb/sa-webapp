"use client";

import { useId, useState } from "react";
import { DICT, formatRs, whatsappLink, type PublicLang } from "@/lib/site";
import { HOME_TEXT } from "@/lib/home-text";
import { MinusIcon, PlusIcon, WhatsAppIcon } from "./Icons";
import { ProductArt } from "./ProductArt";
import { useCatalog, useSettings } from "./CatalogProvider";

const MAX_QTY = 999;

// Order box for the order page: every product with its photo and a − qty +
// stepper, the running total, name and area, and the order sent on WhatsApp.
export function OrderSlip({ lang }: { lang: PublicLang }) {
  const wa = useSettings().whatsapp;
  const t = DICT[lang].slip;
  const o = HOME_TEXT[lang].order;
  const { products } = useCatalog();
  const uid = useId();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [area, setArea] = useState("");

  const lines = products.filter((p) => (qty[p.id] ?? 0) > 0);
  const total = lines.reduce((sum, p) => sum + p.price * (qty[p.id] ?? 0), 0);
  const ready = lines.length > 0;

  function setOne(id: string, value: number) {
    const v = Math.max(0, Math.min(MAX_QTY, Math.floor(value || 0)));
    setQty((q) => ({ ...q, [id]: v }));
  }

  const message = [
    t.msgHello,
    ...lines.map((p) => `• ${p.name[lang]} × ${qty[p.id]} ${p.unit[lang]} (${formatRs(p.price)})`),
    `${t.msgTotal}: ${formatRs(total)}`,
    name.trim() ? `${t.msgName}: ${name.trim()}` : "",
    area.trim() ? `${t.msgArea}: ${area.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const input =
    "h-12 min-w-0 rounded-2xl border border-cc-line bg-white px-3 text-base text-cc-green placeholder:text-cc-muted focus:border-cc-green focus:outline-none focus:ring-2 focus:ring-cc-green";

  return (
    <div className="rise rounded-[1.75rem] bg-white p-4 shadow-[0_24px_50px_-24px_rgba(22,59,38,0.45)] sm:p-6">
      <h2 className="flex items-center gap-3 text-lg font-bold text-cc-green [html[lang=ur]_&]:leading-[1.9]">
        <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-orange text-white">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
            <path d="M5 8h14l-1 12H6L5 8Z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
        </span>
        {o.box}
      </h2>

      <ul className="mt-3 grid gap-2.5">
        {products.map((p) => {
          const q = qty[p.id] ?? 0;
          const inputId = `${uid}-${p.id}`;
          return (
            <li key={p.id} className={`flex items-center gap-3 rounded-2xl border p-2.5 transition-colors ${q ? "border-cc-green bg-cc-mint/50" : "border-cc-line"}`}>
              <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-cc-cream">
                {p.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.photo} alt="" className="h-12 w-auto object-contain" loading="lazy" />
                ) : (
                  <ProductArt product={p} className="h-11 w-auto text-cc-green" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <label htmlFor={inputId} className="block font-bold text-cc-green ur-tight">
                  {p.name[lang]}
                </label>
                <span className="latin text-sm text-cc-muted">
                  {formatRs(p.price)} <span className="font-[family-name:var(--font-urdu)]">/ {p.unit[lang]}</span>
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setOne(p.id, q - 1)}
                  disabled={q === 0}
                  aria-label={`${t.less}: ${p.name[lang]}`}
                  className="grid size-9 place-items-center rounded-lg bg-cc-green text-white transition-transform active:scale-90 disabled:opacity-35"
                >
                  <MinusIcon className="size-4" />
                </button>
                <input
                  id={inputId}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={q}
                  onChange={(e) => setOne(p.id, Number(e.target.value.replace(/\D/g, "")))}
                  onFocus={(e) => e.target.select()}
                  aria-label={`${t.qty}: ${p.name[lang]}`}
                  className="latin h-9 w-11 rounded-lg border border-cc-line bg-white text-center text-lg font-bold text-cc-green outline-none focus:border-cc-green"
                />
                <button
                  type="button"
                  onClick={() => setOne(p.id, q + 1)}
                  aria-label={`${t.more}: ${p.name[lang]}`}
                  className="grid size-9 place-items-center rounded-lg bg-orange text-white transition-transform active:scale-90"
                >
                  <PlusIcon className="size-4" />
                </button>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#fff4cc] px-4 py-3">
        <span className="font-bold text-cc-green ur-tight">{o.total}</span>
        <span className="latin text-2xl font-extrabold text-cc-green" aria-live="polite">
          {formatRs(total)}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.name} aria-label={t.name} autoComplete="name" className={input} />
        <input value={area} onChange={(e) => setArea(e.target.value)} placeholder={t.area} aria-label={t.area} autoComplete="address-level2" className={input} />
      </div>

      <div className="mt-3 grid grid-cols-[1.4fr_1fr] gap-2">
        {ready ? (
          <a
            href={whatsappLink(message, wa)}
            target="_blank"
            rel="noopener noreferrer"
            className="shine flex h-[3.25rem] items-center justify-center gap-2 rounded-full bg-orange font-bold text-white transition-colors hover:bg-orange-press"
          >
            <WhatsAppIcon className="size-5" />
            {o.submit}
          </a>
        ) : (
          <span className="flex h-[3.25rem] items-center justify-center rounded-full bg-orange/45 px-3 text-center text-sm font-bold text-white ur-tight">
            {o.pick}
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            setQty({});
            setName("");
            setArea("");
          }}
          className="h-[3.25rem] rounded-full border-[1.5px] border-cc-green font-bold text-cc-green hover:bg-cc-mint"
        >
          {o.clear}
        </button>
      </div>

      <p className="mt-3 flex gap-2.5 rounded-2xl bg-[#fff4e6] p-3 text-xs text-cc-green ur-tight">
        <span aria-hidden className="latin grid size-6 shrink-0 place-items-center rounded-full bg-orange text-sm font-bold text-white">
          i
        </span>
        {o.note}
      </p>
    </div>
  );
}
