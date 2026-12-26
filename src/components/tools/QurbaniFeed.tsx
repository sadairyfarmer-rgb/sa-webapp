"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { formatRs, whatsappLink, type PublicLang } from "@/lib/site";
import { QURBANI, qurbaniNeed } from "@/lib/young-stock";
import { useCatalog, useSettings } from "../CatalogProvider";
import { WhatsAppIcon } from "../Icons";
import { EmptyResult, NumberField, ResultRow, num } from "./ui";
import { QURBANI_TEXT } from "@/lib/young-stock-text";

// Qurbani animal (desi, above 150 kg): daily gain needed to reach the target
// weight by Eid, dry matter, energy (NRC 2000 beef) and protein, the wanda /
// fodder split and the cost. Formulas: lib/young-stock.ts.


type State = { bw: string; target: string; days: string; wandaKg: string; wandaRate: string; fodderRate: string; green:string; straw:string; silage:string; strawRate:string; silageRate:string };
const KEY = "sa-qurbani-v1";
const START: State = { bw: "", target: "", days: "", wandaKg: "", wandaRate: "", fodderRate: "", green:"", straw:"", silage:"", strawRate:"", silageRate:"" };
const nf = (v: number, d = 1) => v.toLocaleString("en-PK", { maximumFractionDigits: d });
// The 3D animal loads only in the browser (three.js + a 2–5 MB model).
const AnimalViewer = dynamic(() => import("./AnimalViewer"), { ssr: false });
const ANIMAL_KEYS = ["red", "cow"] as const;
type AnimalKey = (typeof ANIMAL_KEYS)[number];
// Credits shown under the viewer (CC BY 4.0 asks for them).
const CREDITS: Record<AnimalKey, { title: string; by: string; url: string }> = {
  red: { title: "Low poly Realistic cow", by: "iRahulRajput", url: "https://sketchfab.com/3d-models/low-poly-realistic-cow-3d-modle-free-b47bf894ce6641fd9c033aaa260ca902" },
  cow: { title: "Brown Cow 3d model", by: "iRahulRajput", url: "https://sketchfab.com/3d-models/brown-cow-3d-model-14a5bf64cd93490682e841292b318d1b" },
};
const VIEW_MIN = 150;
const VIEW_MAX = 600;
/** from this weight the label says bull (بیل), below it young bull (بچھڑا) */
const BULL_FROM = 300;

export function QurbaniFeed({ lang }: { lang: PublicLang }) {
  const t = QURBANI_TEXT[lang];
  const wa = useSettings().whatsapp;
  const { feeds, products } = useCatalog();
  const [s, setS] = useState<State>(START);
  const [view, setView] = useState<"today" | "eid">("today");
  const [walking, setWalking] = useState(false);
  const [animal, setAnimal] = useState<AnimalKey>("red");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null") as State | null;
      if (saved && typeof saved.bw === "string") setS({ ...START, ...saved });
    } catch {}
  }, []);
  const update = (patch: Partial<State>) => {
    const next = { ...s, ...patch };
    setS(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  // Default rates and dry matter from the live catalogue: Fatty Fat (the
  // weight-gain feed) for wanda, berseem for green fodder.
  const fatty = products.find((p) => p.id === "fatty-fat");
  const wandaFeed = feeds.find((f) => f.id === "dairy-feed");
  const berseem = feeds.find((f) => f.id === "berseem");
  const defWandaRate = fatty && fatty.kg ? fatty.price / fatty.kg : 0;
  const defFodderRate = berseem?.price ?? 0;
  const wandaDm = (wandaFeed?.dm || 89) / 100;
  const fodderDm = (berseem?.dm || 15) / 100;

  const bw = num(s.bw);
  const target = num(s.target);
  const days = num(s.days);
  const ready = bw > 0 && target > 0 && days > 0;
  const n = ready ? qurbaniNeed({ bw, target, days }) : null;
  const midWanda = n ? (n.wandaKg[0] + n.wandaKg[1]) / 2 : 0;
  const wandaKg = s.wandaKg !== "" ? num(s.wandaKg) : Math.round(midWanda * 10) / 10;
  const wandaRate = s.wandaRate !== "" ? num(s.wandaRate) : defWandaRate;
  const fodderRate = s.fodderRate !== "" ? num(s.fodderRate) : defFodderRate;
  const straw = feeds.find(f=>f.id==="toori");
  const silage = feeds.find(f=>f.id==="silage");
  const strawKg = num(s.straw), silageKg = num(s.silage);
  const strawRate = s.strawRate==="" ? (straw?.price??0) : num(s.strawRate);
  const silageRate = s.silageRate==="" ? (silage?.price??0) : num(s.silageRate);
  const fixedDm = wandaKg*wandaDm + strawKg*(straw?.dm||90)/100 + silageKg*(silage?.dm||30)/100;
  const autoGreen = n ? Math.max(0,n.dmi-fixedDm)/fodderDm : 0;
  const fodderKg = s.green==="" ? autoGreen : num(s.green);
  const actualDm = fixedDm + fodderKg*fodderDm;
  const delta = actualDm - (n?.dmi??0);
  const costDay = wandaKg*wandaRate + fodderKg*fodderRate + strawKg*strawRate + silageKg*silageRate;
  const ur=lang==="ur";
  const labels = lang === "ar" ? ["علف أخضر","تبن القمح","سيلاج","المادة الجافة الفعلية","أعلى من الهدف","أقل من الهدف"] : ur ? ["سبز چارہ","توڑی (بھوسہ)","سائلج","راشن کا خشک مادہ","ہدف سے زائد","ہدف سے کم"] :
    ["Green fodder","Wheat straw (toori)","Silage","Actual ration DM","Above DM target","Below DM target"];

  // 3D bull: today's weight, or the Eid target; empty boxes show the examples.
  const clampKg = (v: number) => Math.min(VIEW_MAX, Math.max(VIEW_MIN, v));
  const todayKg = clampKg(bw || 250);
  const eidKg = clampKg(target || Math.max(todayKg, 320));
  const shownKg = view === "eid" ? eidKg : todayKg;
  const switchView = (v: "today" | "eid") => {
    if (v === view) return;
    setView(v);
    // Walk while it grows (or shrinks) to the other weight.
    setWalking(true);
    window.setTimeout(() => setWalking(false), 1800);
  };
  // keener eating when more daily gain is needed (0.8 kg/day = normal)
  const appetite = n && n.gain > 0 ? Math.min(1.6, Math.max(0.4, n.gain / 0.8)) : 1;
  const animalName = animal === "cow" ? t.vCow : shownKg >= BULL_FROM ? t.vBull : t.vYoung;
  const setShown = (kg: number) => (view === "eid" ? update({ target: String(kg) }) : update({ bw: String(kg) }));

  const message = n
    ? [
        `*SA Dairies & Feeds | ${t.msg}*`,
        `${t.bw}: ${nf(bw)} kg → ${t.target}: ${nf(target)} kg · ${nf(days, 0)} ${lang === "ar" ? "أيام" : lang === "ur" ? "دن" : "days"}`,
        `${t.gain}: ${nf(n.gain, 2)} kg`,
        `${t.dm}: ${nf(n.dmi)} kg · ${t.cp}: ${n.cpPct}% · ${n.tdn === null ? "" : `TDN ${nf(n.tdn)}% · ME ${nf(n.meKcal!, 0)} kcal/kg`}`,
        `${t.wandaKg}: ${nf(wandaKg)} kg · ${labels[0]}: ${nf(fodderKg,2)} kg`,
        `${labels[1]}: ${nf(strawKg,2)} kg · ${labels[2]}: ${nf(silageKg,2)} kg`,
        `${labels[3]}: ${nf(actualDm,2)} kg`,
        `${t.perDay}: ${formatRs(Math.round(costDay))} · ${t.toEid}: ${formatRs(Math.round(costDay * days))}`,
      ].join("\n")
    : "";

  return (
    <section id="qurbani" className="scroll-mt-28">
      <div className="grid gap-6 rounded-[1.5rem] bg-white p-5 shadow-[0_8px_30px_-12px_rgba(17,28,45,0.18)] sm:p-8 lg:grid-cols-[1fr_1fr] lg:gap-10">
        <div className="grid content-start gap-4">
          <div className="overflow-hidden rounded-[1.25rem] bg-gradient-to-b from-[#f3ead9] to-[#e6dcc6]">
            <div className="flex items-center justify-between gap-3 px-4 pt-3">
              <p className="text-sm font-bold text-st-on ur-tight">
                {animalName} · <span className="latin">{nf(shownKg, 0)} kg</span>
              </p>
              <div role="group" aria-label={t.v3d} className="flex rounded-full bg-white/70 p-1 text-sm font-bold">
                {(["today", "eid"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    onClick={() => switchView(v)}
                    className={`rounded-full px-3 py-1 ur-tight ${view === v ? "bg-st-primary text-white" : "text-st-variant"}`}
                  >
                    {v === "today" ? t.vToday : t.vEid}
                  </button>
                ))}
              </div>
            </div>
            <div role="group" aria-label={t.vPick} className="flex flex-wrap gap-1.5 px-4 pt-2 text-xs font-bold">
              {ANIMAL_KEYS.map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={animal === a}
                  onClick={() => setAnimal(a)}
                  className={`rounded-full border px-3 py-1 ur-tight ${animal === a ? "border-st-primary bg-st-primary-fixed text-st-primary" : "border-st-outline-v bg-white/60 text-st-variant"}`}
                >
                  {a === "red" ? t.vRed : t.vCowBtn}
                </button>
              ))}
            </div>
            <div className="h-72 sm:h-96">
              <AnimalViewer animal={animal} weight={shownKg} walking={walking} appetite={appetite} label={`${animalName}: ${nf(shownKg, 0)} kg`} />
            </div>
            <div className="px-4 pb-3">
              <label className="flex items-center gap-3 text-xs font-semibold text-st-variant ur-tight">
                <span className="shrink-0">{t.vDrag}</span>
                <input
                  dir="ltr"
                  type="range"
                  min={VIEW_MIN}
                  max={VIEW_MAX}
                  step={5}
                  value={shownKg}
                  onChange={(e) => setShown(Number(e.target.value))}
                  className="w-full accent-[var(--color-st-primary)]"
                  aria-valuetext={`${shownKg} kg`}
                />
                <span className="latin w-14 shrink-0 text-end text-st-on">{shownKg} kg</span>
              </label>
              <p className="mt-1 text-[11px] text-st-variant ur-tight">{t.vTap}</p>
              <p className="mt-0.5 text-[10px] text-st-outline">
                {t.vCredit}{" "}
                <a href={CREDITS[animal].url} target="_blank" rel="noopener noreferrer" className="latin underline">
                  “{CREDITS[animal].title}” by {CREDITS[animal].by}
                </a>{" "}
                <span className="latin">·</span>{" "}
                <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="latin underline">
                  CC BY 4.0
                </a>
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberField label={t.bw} value={s.bw} onChange={(v) => update({ bw: v })} placeholder="250" suffix="kg" />
            <NumberField label={t.target} value={s.target} onChange={(v) => update({ target: v })} placeholder="320" suffix="kg" />
            <NumberField label={t.days} value={s.days} onChange={(v) => update({ days: v })} placeholder="90" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label={t.wandaKg} value={s.wandaKg !== "" ? s.wandaKg : wandaKg ? String(wandaKg) : ""} onChange={(v) => update({ wandaKg: v })} suffix="kg" />
            <NumberField label={t.wandaRate} value={s.wandaRate !== "" ? s.wandaRate : defWandaRate ? String(Math.round(defWandaRate * 100) / 100) : ""} onChange={(v) => update({ wandaRate: v })} suffix="Rs" />
            <NumberField label={labels[0]} value={s.green} placeholder={String(+autoGreen.toFixed(2))} onChange={green=>update({green})} suffix="kg" />
            <NumberField label={t.fodderRate} value={s.fodderRate !== "" ? s.fodderRate : defFodderRate ? String(defFodderRate) : ""} onChange={(v) => update({ fodderRate: v })} suffix="Rs" />
            <NumberField label={labels[1]} value={s.straw} placeholder="0" onChange={straw=>update({straw})} suffix="kg" />
            <NumberField label={lang === "ar" ? "سعر كيلو التبن" : ur?"توڑی (روپے فی کلو)":"Straw (Rs/kg)"} value={s.strawRate} placeholder={String(strawRate)} onChange={strawRate=>update({strawRate})} suffix="Rs" />
            <NumberField label={labels[2]} value={s.silage} placeholder="0" onChange={silage=>update({silage})} suffix="kg" />
            <NumberField label={lang === "ar" ? "سعر كيلو السيلاج" : ur?"سائلج (روپے فی کلو)":"Silage (Rs/kg)"} value={s.silageRate} placeholder={String(silageRate)} onChange={silageRate=>update({silageRate})} suffix="Rs" />
          </div>
          <p className="text-sm leading-loose text-st-variant">{lang === "ar" ? "اترك العلف الأخضر فارغًا لإكمال المادة الجافة أو أدخل صفرًا للاستبعاد." : ur?"سبز چارہ خالی چھوڑیں تو باقی خشک مادے سے مقدار خود نکلے گی۔ سبز چارہ استعمال نہیں کرتے تو 0 لکھیں۔":"Leave green fodder blank to fill the remaining dry matter. Enter 0 for none."}</p>
          <p className="text-xs text-st-variant ur-tight">{t.rules}</p>
        </div>

        <div className="grid content-start gap-4 self-start">
          {!n ? (
            <div className="rounded-[1.25rem] bg-st-low p-5 sm:p-6">
              <EmptyResult text={t.fill} />
            </div>
          ) : (
            <>
              {bw < QURBANI.minWeight && <p className="rounded-xl bg-st-secondary-fixed px-3 py-2 text-sm text-st-secondary ur-tight">{t.light}</p>}
              {n.gain <= 0 ? (
                <p className="rounded-xl bg-[#ffdad6] px-3 py-2 text-sm text-st-error ur-tight">{t.noGain}</p>
              ) : (
                <>
                  <div className="rounded-[1.25rem] bg-st-primary p-5 text-white">
                    <p className="text-sm text-st-on-primary-c ur-tight">{t.gain}</p>
                    <p className="latin text-3xl font-extrabold">{nf(n.gain, 2)} kg</p>
                    {n.gain > QURBANI.gainWarn && <p className="mt-2 rounded-xl bg-white/15 px-3 py-2 text-sm ur-tight">{t.gainWarn}</p>}
                  </div>

                  <div className="rounded-[1.25rem] bg-st-low p-5 sm:p-6">
                    <h2 className="text-lg font-bold text-st-on [html[lang=ur]_&]:leading-[1.9]">{t.need}</h2>
                    <dl className="mt-2">
                      <ResultRow label={t.dm} value={`${nf(n.dmi)} kg`} strong />
                      <ResultRow label={t.nem} value={`${nf(n.nemReq, 2)} Mcal`} />
                      <ResultRow label={t.neg} value={`${nf(n.negReq, 2)} Mcal`} />
                      {n.tdn !== null ? (
                        <>
                          <ResultRow label={t.tdn} value={`${nf(n.tdn)}%`} strong />
                          <ResultRow label={t.me} value={`${nf(n.meKcal!, 0)} kcal/kg`} />
                          <ResultRow label={t.meDay} value={`${nf(n.meDay!)} Mcal`} />
                        </>
                      ) : null}
                      <ResultRow label={t.cp} value={`${n.cpPct}% · ${nf(n.cpKg, 2)} kg`} />
                    </dl>
                    {n.tdn === null && <p className="mt-2 rounded-xl bg-[#ffdad6] px-3 py-2 text-sm text-st-error ur-tight">{t.tooHigh}</p>}
                  </div>

                  <div className="rounded-[1.25rem] bg-st-low p-5 sm:p-6">
                    <h2 className="text-lg font-bold text-st-on [html[lang=ur]_&]:leading-[1.9]">{t.feed}</h2>
                    <dl className="mt-2">
                      <ResultRow label={t.wandaRange} value={`${nf(n.wandaKg[0])}–${nf(n.wandaKg[1])} kg`} />
                      <ResultRow label={t.wandaKg} value={`${nf(wandaKg)} kg`} />
                      <ResultRow label={labels[0]} value={`${nf(fodderKg,2)} kg`} />
                      <ResultRow label={labels[1]} value={`${nf(strawKg,2)} kg`} />
                      <ResultRow label={labels[2]} value={`${nf(silageKg,2)} kg`} />
                      <ResultRow label={labels[3]} value={`${nf(actualDm,2)} kg`} />
                      {Math.abs(delta)>.005 && <ResultRow label={labels[delta>0?4:5]} value={`${nf(Math.abs(delta),2)} kg`} strong />}
                      <ResultRow label={t.perDay} value={formatRs(Math.round(costDay))} />
                      <ResultRow label={t.toEid} value={formatRs(Math.round(costDay * days))} strong />
                    </dl>
                  </div>

                  <a
                    href={whatsappLink(message, wa)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-st-primary font-bold text-white hover:bg-st-primary-c"
                  >
                    <WhatsAppIcon className="size-5" />
                    {t.share}
                  </a>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
