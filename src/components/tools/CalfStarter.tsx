"use client";

import { useEffect, useId, useState } from "react";
import { whatsappLink, type PublicLang } from "@/lib/site";
import { CALF, calfPlan } from "@/lib/young-stock";
import { useCatalog, useSettings } from "../CatalogProvider";
import { MinusIcon, WhatsAppIcon } from "../Icons";
import { EmptyResult, NumberField, ResultRow, num } from "./ui";
import { CALF_TEXT } from "@/lib/young-stock-text";

// Calf starter: how much milk and starter a calf needs by age (owner-agreed
// rules in lib/young-stock.ts), and a check of a home-made starter mix
// against CP 18–20%, TDN 75–80%, NDF 15–25%, fat 3–5%.


type MixLine = { id: string; kg: string };
type State = { week: string; bw: string; mix: MixLine[] };
const KEY = "sa-calf-v1";
const START: State = {
  week: "",
  bw: "",
  mix: ["makai", "soybean-meal", "chokar", "sarso-khal"].map((id) => ({ id, kg: "" })),
};
const nf = (v: number, d = 1) => v.toLocaleString("en-PK", { maximumFractionDigits: d });

export function CalfStarter({ lang }: { lang: PublicLang }) {
  const t = CALF_TEXT[lang];
  const wa = useSettings().whatsapp;
  const { feeds } = useCatalog();
  const feedById = (id: string) => feeds.find((f) => f.id === id);
  const [s, setS] = useState<State>(START);
  const addId = useId();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null") as State | null;
      if (saved && Array.isArray(saved.mix)) setS(saved);
    } catch {}
  }, []);
  const update = (next: State) => {
    setS(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  const week = num(s.week);
  const bw = num(s.bw);
  const ready = week > 0 && bw > 0;
  const plan = ready ? calfPlan(week, bw) : null;

  // Mix check: values weighted by dry matter, like the Wanda report.
  const mix = s.mix.filter((m) => feedById(m.id));
  const used = mix.filter((m) => num(m.kg) > 0);
  const totalKg = used.reduce((a, m) => a + num(m.kg), 0);
  const missing = used.filter((m) => !(feedById(m.id)!.dm > 0)).map((m) => feedById(m.id)!.name[lang]);
  const dmKg = used.reduce((a, m) => a + (num(m.kg) * feedById(m.id)!.dm) / 100, 0);
  const avg = (k: "cp" | "tdn" | "ndf" | "fat") => {
    if (!dmKg || used.some((m) => feedById(m.id)![k] === undefined)) return null;
    return used.reduce((a, m) => a + (num(m.kg) * feedById(m.id)!.dm * (feedById(m.id)![k] ?? 0)) / 100, 0) / dmKg;
  };
  const LABELS =
    lang === "ur"
      ? { cp: "CP · خام پروٹین", tdn: "TDN · قابلِ ہضم غذائی اجزاء", ndf: "NDF · ریشہ", fat: "Fat · چکنائی" }
      : { cp: "CP · Crude protein", tdn: "TDN · Total digestible nutrients", ndf: "NDF · Fibre", fat: "Fat" };
  const checks = (["cp", "tdn", "ndf", "fat"] as const).map((k) => {
    const v = avg(k);
    const [lo, hi] = CALF.quality[k];
    const st: "ok" | "low" | "high" | null = v === null ? null : v < lo ? "low" : v > hi ? "high" : "ok";
    return { k, label: LABELS[k], v, lo, hi, st };
  });
  const free = feeds.filter((f) => !s.mix.some((m) => m.id === f.id) && !f.soon);

  const message = [
    `*SA Dairies & Feeds | ${t.msg}*`,
    ...(plan ? [`${t.week}: ${nf(week, 0)} · ${t.bw}: ${nf(bw)} kg`, `${t.milk}: ${nf(plan.milkL)} L · ${t.starter}: ${nf(plan.starterKg, 2)} kg`] : []),
    ...(totalKg ? [`${t.mixTitle}: ${used.map((m) => `${feedById(m.id)!.name[lang]} ${nf(num(m.kg))} kg`).join(", ")}`] : []),
    ...checks.filter((c) => c.v !== null).map((c) => `${c.label}: ${nf(c.v!, 1)}% (${t.target} ${c.lo}–${c.hi}%)`),
  ].join("\n");

  const tone = { ok: "bg-st-primary-fixed text-st-primary", low: "bg-[#ffdad6] text-st-error", high: "bg-st-secondary-fixed text-st-secondary" };

  return (
    <section id="calf" className="scroll-mt-28">
      <div className="grid gap-6 rounded-[1.5rem] bg-white p-5 shadow-[0_8px_30px_-12px_rgba(17,28,45,0.18)] sm:p-8 lg:grid-cols-[1fr_1fr] lg:gap-10">
        <div className="grid content-start gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label={t.week} value={s.week} onChange={(v) => update({ ...s, week: v })} placeholder="3" />
            <NumberField label={t.bw} value={s.bw} onChange={(v) => update({ ...s, bw: v })} placeholder="40" suffix="kg" />
          </div>
          <p className="text-xs text-st-variant ur-tight">{t.rules}</p>

          <div className="mt-2 rounded-2xl bg-st-low p-4">
            <h2 className="text-lg font-bold text-st-on [html[lang=ur]_&]:leading-[1.9]">{t.mixTitle}</h2>
            <p className="mt-1 text-sm text-st-variant ur-tight">{t.mixLead}</p>
            <ul className="mt-3 grid gap-2">
              {mix.map((m) => {
                const f = feedById(m.id)!;
                return (
                  <li key={m.id} className="flex items-end gap-2">
                    <div className="min-w-0 flex-1">
                      <NumberField label={f.name[lang]} value={m.kg} onChange={(v) => update({ ...s, mix: s.mix.map((x) => (x.id === m.id ? { ...x, kg: v } : x)) })} placeholder="0" suffix="kg" />
                    </div>
                    <button
                      type="button"
                      onClick={() => update({ ...s, mix: s.mix.filter((x) => x.id !== m.id) })}
                      aria-label={`${t.remove}: ${f.name[lang]}`}
                      className="mb-1 grid size-10 shrink-0 place-items-center rounded-full text-st-outline hover:bg-white hover:text-st-error"
                    >
                      <MinusIcon className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
            {free.length > 0 && (
              <div className="mt-3">
                <label htmlFor={addId} className="block text-sm font-semibold text-st-variant ur-tight">
                  {t.add}
                </label>
                <select
                  id={addId}
                  value=""
                  onChange={(e) => e.target.value && update({ ...s, mix: [...s.mix, { id: e.target.value, kg: "" }] })}
                  className="mt-1.5 h-12 w-full rounded-2xl border border-st-outline-v bg-white px-3 font-semibold text-st-on focus:border-st-primary focus:outline-none focus:ring-2 focus:ring-st-primary"
                >
                  <option value="">{t.pick}</option>
                  {free.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name[lang]}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="grid content-start gap-4 self-start">
          <div className="rounded-[1.25rem] bg-st-low p-5 sm:p-6">
            <h2 className="text-lg font-bold text-st-on [html[lang=ur]_&]:leading-[1.9]">{t.daily}</h2>
            {plan ? (
              <>
                <dl className="mt-2">
                  <ResultRow label={t.milk} value={plan.weaned ? "—" : `${nf(plan.milkL)} L`} />
                  <ResultRow label={t.starter} value={`${nf(plan.starterKg, 2)} kg`} strong />
                  <ResultRow label={t.water} value={t.waterText} text />
                  {plan.weaned && <ResultRow label={t.fodder} value={t.fodderText} text />}
                </dl>
                <p className="mt-3 rounded-xl bg-white px-3 py-2 text-sm text-st-on ur-tight">{plan.weaned ? t.weaned : t.weanText}</p>
                {plan.tooOld && <p className="mt-2 rounded-xl bg-st-secondary-fixed px-3 py-2 text-sm text-st-secondary ur-tight">{t.tooOld}</p>}
              </>
            ) : (
              <EmptyResult text={t.fill} />
            )}
          </div>

          {totalKg > 0 && (
            <div className="rounded-[1.25rem] bg-st-low p-5 sm:p-6">
              <h2 className="text-lg font-bold text-st-on [html[lang=ur]_&]:leading-[1.9]">{t.mixTitle}</h2>
              <p className="latin mt-1 text-sm text-st-variant">
                {t.total}: {nf(totalKg)} kg
              </p>
              <ul className="mt-3 grid gap-2">
                {checks.map((c) => (
                  <li key={c.k} className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2.5">
                    <span className="min-w-0">
                      <span className="latin block font-bold text-st-on">{c.label}</span>
                      <span className="block text-xs text-st-variant ur-tight">
                        {t.target}: <span className="latin">{c.lo}–{c.hi}%</span>
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className="latin text-lg font-extrabold text-st-on">{c.v === null ? "—" : `${nf(c.v, 1)}%`}</span>
                      {c.st && <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${tone[c.st]}`}>{t[c.st]}</span>}
                    </span>
                  </li>
                ))}
              </ul>
              {missing.length > 0 && <p className="mt-2 text-xs text-st-error ur-tight">{t.noVal} {missing.join("، ")}</p>}
            </div>
          )}

          {(plan || totalKg > 0) && (
            <a
              href={whatsappLink(message, wa)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-st-primary font-bold text-white hover:bg-st-primary-c"
            >
              <WhatsAppIcon className="size-5" />
              {t.share}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
