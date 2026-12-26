"use client";

import { useEffect, useId, useState } from "react";
import { whatsappLink, type PublicLang } from "@/lib/site";
import { TOOLS_TEXT } from "@/lib/tools-text";
import { useCatalog, useSettings } from "../CatalogProvider";
import { WhatsAppIcon } from "../Icons";
import { inputClass, num } from "./ui";

// Dairy farm profit and cost: milk income against feed, fodder, straw and the
// farm's monthly running costs, for 30 days. Saved on the farmer's phone.

const KEY = "sa-profit-v1";
const DAYS = 30;
type State = Record<
  "animals" | "milk" | "rate" | "conc" | "bag" | "green" | "greenRate" | "straw" | "strawRate" | "silage" | "silageRate" | "labour" | "vet" | "power" | "other",
  string
>;

const rs = (v: number) => `${v < 0 ? "−" : ""}Rs ${Math.round(Math.abs(v)).toLocaleString("en-PK")}`;

export function ProfitCalculator({ lang }: { lang: PublicLang }) {
  const wa = useSettings().whatsapp;
  const t = TOOLS_TEXT[lang].profit;
  const c = TOOLS_TEXT[lang].common;
  const { products, feeds } = useCatalog();
  const bagPrice = products.find((p) => p.id === "dairy-feed")?.price ?? 0;
  const price = (id: string) => String(feeds.find((f) => f.id === id)?.price ?? "");
  const blank: State = {
    animals: "",
    milk: "",
    rate: "",
    conc: "",
    bag: String(bagPrice),
    green: "",
    greenRate: price("berseem"),
    silage: "",
    silageRate: price("silage"),
    straw: "",
    strawRate: price("toori"),
    labour: "",
    vet: "",
    power: "",
    other: "",
  };
  const [s, setS] = useState<State>(blank);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved) setS((x) => ({ ...x, ...saved }));
    } catch {}
  }, []);
  const set = (k: keyof State) => (v: string) => {
    const next = { ...s, [k]: v };
    setS(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  const n = num(s.animals);
  const litres = n * num(s.milk) * DAYS;
  const income = litres * num(s.rate);
  const feedCost = n * num(s.conc) * (num(s.bag) / 40) * DAYS;
  const fodderCost = n * (num(s.green) * num(s.greenRate) + num(s.straw) * num(s.strawRate)) * DAYS;
  const silageCost = n * num(s.silage) * num(s.silageRate) * DAYS;
  const silageLabel = lang === "ar" ? "سيلاج" : lang==="ur"?"سائلج":"Silage";
  const otherCost = num(s.labour) + num(s.vet) + num(s.power) + num(s.other);
  const total = feedCost + fodderCost + silageCost + otherCost;
  const profit = income - total;
  const ready = income > 0 || total > 0;
  const up = profit >= 0;

  const message = [
    `*SA Dairies & Feeds | ${t.msg}*`,
    `${t.animals}: ${n} · ${t.milk}: ${num(s.milk)} · ${t.rate}: ${num(s.rate)}`,
    `${t.income}: ${rs(income)}`,
    num(s.silage) ? `${silageLabel} · ${num(s.silage)} kg × ${n} × ${DAYS} × Rs ${num(s.silageRate)} = ${rs(silageCost)}` : "",
    `${t.totalCost}: ${rs(total)}`,
    `${up ? t.profit : t.loss}: ${rs(profit)}`,
    litres ? `${t.perLitre}: ${rs(total / litres)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const rows = [
    { l: t.income, v: income, tone: "text-st-primary-c" },
    { l: t.feedCost, v: -feedCost },
    { l: t.fodderCost, v: -fodderCost },
    { l: silageLabel, v: -silageCost },
    { l: t.otherCost, v: -otherCost },
  ];

  return (
    <section id="profit" className="scroll-mt-28 py-6 lg:py-8">
      <div className="overflow-hidden rounded-[1.5rem] bg-white shadow-[0_8px_30px_-12px_rgba(17,28,45,0.18)]">
        <div className="p-5 sm:p-8">
          <h2 className="text-[1.75rem] font-extrabold leading-tight tracking-[-0.02em] text-st-on [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:leading-[1.8] [html[lang=ur]_&]:tracking-normal">
            {t.title}
          </h2>
          <p className="mt-1 max-w-[56ch] text-st-variant">{t.lead}</p>
        </div>

        <div className="grid gap-6 px-5 pb-6 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10 lg:pb-8">
          <div className="grid content-start gap-5">
            <Group title={t.herd}>
              <F label={t.animals} value={s.animals} onChange={set("animals")} />
              <F label={t.milk} value={s.milk} onChange={set("milk")} suffix="L" />
              <F label={t.rate} value={s.rate} onChange={set("rate")} suffix="Rs" />
            </Group>
            <Group title={t.feed}>
              <F label={t.conc} value={s.conc} onChange={set("conc")} suffix="kg" />
              <F label={t.bag} value={s.bag} onChange={set("bag")} suffix="Rs" />
              <F label={t.green} value={s.green} onChange={set("green")} suffix="kg" />
              <F label={t.greenRate} value={s.greenRate} onChange={set("greenRate")} suffix="Rs" />
              <F label={t.straw} value={s.straw} onChange={set("straw")} suffix="kg" />
              <F label={t.strawRate} value={s.strawRate} onChange={set("strawRate")} suffix="Rs" />
              <F label={lang === "ar" ? "سيلاج (كجم)" : lang==="ur"?"سائلج (کلو)":"Silage (kg)"} value={s.silage} onChange={set("silage")} suffix="kg" />
              <F label={lang === "ar" ? "سعر كيلو السيلاج" : lang==="ur"?"سائلج (روپے فی کلو)":"Silage (Rs/kg)"} value={s.silageRate} onChange={set("silageRate")} suffix="Rs" />
            </Group>
            <Group title={t.monthly}>
              <F label={t.labour} value={s.labour} onChange={set("labour")} suffix="Rs" />
              <F label={t.vet} value={s.vet} onChange={set("vet")} suffix="Rs" />
              <F label={t.power} value={s.power} onChange={set("power")} suffix="Rs" />
              <F label={t.other} value={s.other} onChange={set("other")} suffix="Rs" />
            </Group>
          </div>

          <div className="self-start rounded-[1.25rem] bg-st-low p-4 sm:p-5 lg:sticky lg:top-24">
            <h3 className="font-bold text-st-on ur-tight">{t.result}</h3>
            {ready ? (
              <>
                <dl className="mt-2 divide-y divide-st-outline-v/50">
                  {rows.map((r) => (
                    <div key={r.l} className="flex items-baseline justify-between gap-3 py-2">
                      <dt className="text-sm text-st-variant ur-tight">{r.l}</dt>
                      <dd className={`latin font-bold ${r.tone ?? "text-st-on"}`}>{rs(r.v)}</dd>
                    </div>
                  ))}
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-sm font-bold text-st-on ur-tight">{t.totalCost}</dt>
                    <dd className="latin font-extrabold text-st-on">{rs(total)}</dd>
                  </div>
                </dl>
                <div className={`mt-2 flex items-center justify-between gap-3 rounded-2xl p-4 ${up ? "bg-st-primary text-white" : "bg-st-error text-white"}`}>
                  <span className="text-sm ur-tight">{up ? t.profit : t.loss}</span>
                  <span className="latin text-[1.75rem] font-extrabold leading-none tracking-[-0.03em]">{rs(profit)}</span>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { l: t.perAnimal, v: n ? rs(profit / n) : "—" },
                    { l: t.perLitre, v: litres ? rs(total / litres) : "—" },
                    { l: t.litres, v: litres ? Math.round(litres).toLocaleString("en-PK") : "—" },
                  ].map((m) => (
                    <div key={m.l} className="flex flex-col-reverse rounded-xl bg-white p-2.5">
                      <dt className="mt-1 text-[11px] text-st-variant ur-tight">{m.l}</dt>
                      <dd className="latin text-base font-extrabold text-st-on">{m.v}</dd>
                    </div>
                  ))}
                </dl>
                <a
                  href={whatsappLink(message, wa)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex h-12 items-center justify-center gap-2 rounded-full bg-st-secondary-c font-bold text-st-on hover:brightness-95"
                >
                  <WhatsAppIcon className="size-5" />
                  {c.share}
                </a>
              </>
            ) : (
              <p className="py-6 text-center text-st-variant ur-tight">{c.fill}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="text-base font-bold text-st-on ur-tight">{title}</legend>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">{children}</div>
    </fieldset>
  );
}

function F({ label, value, onChange, suffix }: { label: string; value: string; onChange: (v: string) => void; suffix?: string }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-xs font-semibold text-st-variant ur-tight">
        {label}
      </label>
      <div className="relative mt-1">
        <input
          id={id}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))}
          className={`${inputClass} ${suffix ? "pe-10" : ""}`}
        />
        {suffix && <span className="latin pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-st-outline">{suffix}</span>}
      </div>
    </div>
  );
}
