"use client";

import { useEffect, useId, useState } from "react";
import { whatsappLink, type Lang } from "@/lib/site";
import { CALF, calfPlan } from "@/lib/young-stock";
import { useCatalog, useSettings } from "../CatalogProvider";
import { MinusIcon, WhatsAppIcon } from "../Icons";
import { EmptyResult, NumberField, ResultRow, num } from "./ui";

// Calf starter: how much milk and starter a calf needs by age (owner-agreed
// rules in lib/young-stock.ts), and a check of a home-made starter mix
// against CP 18–20%, TDN 75–80%, NDF 15–25%, fat 3–5%.

export const CALF_TEXT = {
  ur: {
    title: "کٹے / بچھڑے کا سٹارٹر کیلکولیٹر",
    lead: "بچھڑے یا کٹے کی عمر اور وزن لکھیں: روزانہ دودھ، سٹارٹر اور پانی کتنا دینا ہے، اور اپنا سٹارٹر مکسچر جانچیں۔",
    week: "عمر (ہفتے)",
    bw: "وزن",
    fill: "عمر اور وزن لکھیں۔",
    daily: "روزانہ خوراک",
    milk: "دودھ",
    starter: "سٹارٹر (خشک)",
    water: "پانی",
    waterText: "صاف پانی ہر وقت (تیسرے دن سے)",
    fodder: "چارہ",
    fodderText: "اچھا چارہ (برسیم / خشک گھاس) جتنا کھائے",
    weanTitle: "دودھ چھڑانا",
    weanText: `جب بچھڑا لگاتار 3 دن روزانہ ${CALF.weanKg} کلو سٹارٹر کھائے تو دودھ بند کریں (تقریباً ${CALF.weanWeek} ہفتے پر)۔`,
    weaned: "دودھ چھڑانے کے بعد: سٹارٹر وزن کا 2%، ساتھ اچھا چارہ۔",
    tooOld: "یہ ٹول 4 ماہ (17 ہفتے) تک کے لیے ہے۔ بڑے جانور کے لیے فیڈ بیلنسنگ استعمال کریں۔",
    rules: "اصول: دودھ وزن کا 10% روزانہ (8 ہفتے تک)؛ سٹارٹر ہفتہ 1–2: 0.1 کلو، 3–4: 0.3، 5–6: 0.6، 7–8: 1.0 کلو۔",
    mixTitle: "سٹارٹر مکسچر کی جانچ",
    mixLead: "100 کلو سٹارٹر میں ہر چیز کتنے کلو ہے، لکھیں۔ نتیجہ لیب رپورٹ کی طرح آئے گا۔",
    add: "چیز شامل کریں",
    pick: "چنیں…",
    remove: "ہٹائیں",
    total: "کل",
    target: "ہدف",
    ok: "ٹھیک",
    low: "کم",
    high: "زیادہ",
    noVal: "قیمتیں موجود نہیں:",
    msg: "بچھڑے کا سٹارٹر",
    share: "واٹس ایپ پر بھیجیں",
  },
  en: {
    title: "Calf starter calculator",
    lead: "Enter the calf's age and weight: how much milk, starter and water it needs each day, and check your own starter mix.",
    week: "Age (weeks)",
    bw: "Body weight",
    fill: "Enter age and weight.",
    daily: "Daily feeding",
    milk: "Milk",
    starter: "Starter (dry)",
    water: "Water",
    waterText: "Clean water at all times (from day 3)",
    fodder: "Fodder",
    fodderText: "Good fodder (berseem / hay), as much as it eats",
    weanTitle: "Weaning",
    weanText: `Stop milk when the calf eats ${CALF.weanKg} kg of starter a day for 3 days in a row (about week ${CALF.weanWeek}).`,
    weaned: "After weaning: starter at 2% of body weight, plus good fodder.",
    tooOld: "This tool covers calves up to 4 months (17 weeks). For older animals use Feed balancing.",
    rules: "Rules: milk 10% of body weight a day (to week 8); starter weeks 1–2: 0.1 kg, 3–4: 0.3, 5–6: 0.6, 7–8: 1.0 kg.",
    mixTitle: "Check a starter mix",
    mixLead: "Enter how many kg of each item go into 100 kg of starter. The result reads like a lab report.",
    add: "Add an item",
    pick: "Choose…",
    remove: "Remove",
    total: "Total",
    target: "Target",
    ok: "OK",
    low: "Low",
    high: "High",
    noVal: "No values for:",
    msg: "Calf starter",
    share: "Send on WhatsApp",
  },
};

type MixLine = { id: string; kg: string };
type State = { week: string; bw: string; mix: MixLine[] };
const KEY = "sa-calf-v1";
const START: State = {
  week: "",
  bw: "",
  mix: ["makai", "soybean-meal", "chokar", "sarso-khal"].map((id) => ({ id, kg: "" })),
};
const nf = (v: number, d = 1) => v.toLocaleString("en-PK", { maximumFractionDigits: d });

export function CalfStarter({ lang }: { lang: Lang }) {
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
  const LABELS = { cp: "CP · Crude protein", tdn: "TDN", ndf: "NDF", fat: "Fat" };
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
                  <ResultRow label={t.water} value={t.waterText} />
                  {plan.weaned && <ResultRow label={t.fodder} value={t.fodderText} />}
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
