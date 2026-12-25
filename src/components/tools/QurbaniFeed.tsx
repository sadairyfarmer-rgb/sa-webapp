"use client";

import { useEffect, useState } from "react";
import { formatRs, whatsappLink, type Lang } from "@/lib/site";
import { QURBANI, qurbaniNeed } from "@/lib/young-stock";
import { useCatalog, useSettings } from "../CatalogProvider";
import { WhatsAppIcon } from "../Icons";
import { EmptyResult, NumberField, ResultRow, num } from "./ui";
import { QURBANI_TEXT } from "@/lib/young-stock-text";

// Qurbani animal (desi, above 150 kg): daily gain needed to reach the target
// weight by Eid, dry matter, energy (NRC 2000 beef) and protein, the wanda /
// fodder split and the cost. Formulas: lib/young-stock.ts.


type State = { bw: string; target: string; days: string; wandaKg: string; wandaRate: string; fodderRate: string };
const KEY = "sa-qurbani-v1";
const START: State = { bw: "", target: "", days: "", wandaKg: "", wandaRate: "", fodderRate: "" };
const nf = (v: number, d = 1) => v.toLocaleString("en-PK", { maximumFractionDigits: d });

export function QurbaniFeed({ lang }: { lang: Lang }) {
  const t = QURBANI_TEXT[lang];
  const wa = useSettings().whatsapp;
  const { feeds, products } = useCatalog();
  const [s, setS] = useState<State>(START);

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
  const fodderKg = n ? Math.max(0, n.dmi - wandaKg * wandaDm) / fodderDm : 0;
  const costDay = wandaKg * wandaRate + fodderKg * fodderRate;

  const message = n
    ? [
        `*SA Dairies & Feeds | ${t.msg}*`,
        `${t.bw}: ${nf(bw)} kg → ${t.target}: ${nf(target)} kg · ${nf(days, 0)} ${lang === "ur" ? "دن" : "days"}`,
        `${t.gain}: ${nf(n.gain, 2)} kg`,
        `${t.dm}: ${nf(n.dmi)} kg · ${t.cp}: ${n.cpPct}% · ${n.tdn === null ? "" : `TDN ${nf(n.tdn)}% · ME ${nf(n.meKcal!, 0)} kcal/kg`}`,
        `${t.wandaKg}: ${nf(wandaKg)} kg · ${t.fodder}: ${nf(fodderKg)} kg`,
        `${t.perDay}: ${formatRs(Math.round(costDay))} · ${t.toEid}: ${formatRs(Math.round(costDay * days))}`,
      ].join("\n")
    : "";

  return (
    <section id="qurbani" className="scroll-mt-28">
      <div className="grid gap-6 rounded-[1.5rem] bg-white p-5 shadow-[0_8px_30px_-12px_rgba(17,28,45,0.18)] sm:p-8 lg:grid-cols-[1fr_1fr] lg:gap-10">
        <div className="grid content-start gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberField label={t.bw} value={s.bw} onChange={(v) => update({ bw: v })} placeholder="250" suffix="kg" />
            <NumberField label={t.target} value={s.target} onChange={(v) => update({ target: v })} placeholder="320" suffix="kg" />
            <NumberField label={t.days} value={s.days} onChange={(v) => update({ days: v })} placeholder="90" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberField label={t.wandaKg} value={s.wandaKg !== "" ? s.wandaKg : wandaKg ? String(wandaKg) : ""} onChange={(v) => update({ wandaKg: v })} suffix="kg" />
            <NumberField label={t.wandaRate} value={s.wandaRate !== "" ? s.wandaRate : defWandaRate ? String(Math.round(defWandaRate * 100) / 100) : ""} onChange={(v) => update({ wandaRate: v })} suffix="Rs" />
            <NumberField label={t.fodderRate} value={s.fodderRate !== "" ? s.fodderRate : defFodderRate ? String(defFodderRate) : ""} onChange={(v) => update({ fodderRate: v })} suffix="Rs" />
          </div>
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
                      <ResultRow label={t.fodder} value={`${nf(fodderKg)} kg`} />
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
