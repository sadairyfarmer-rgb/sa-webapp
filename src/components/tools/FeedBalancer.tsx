"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { whatsappLink, type PublicLang } from "@/lib/site";
import { TOOLS_TEXT } from "@/lib/tools-text";
import { analyze, herdRequirement, hfRequirement, leastCost, LIMITS, type Animal, type Requirement, type Row } from "@/lib/nutrition";
import { FEED_GROUPS } from "@/lib/abtrader";
import { NUTRIENTS, meKcal, type NutrientKey } from "@/lib/nutrients";
import { useCatalog, useSettings } from "../CatalogProvider";
import { MinusIcon, WhatsAppIcon } from "../Icons";
import { inputClass, num } from "./ui";

// Feed balancing, ported from abtrader.pk/balancing: daily need of the
// farm's average animal, from the number of cows and buffaloes and each
// one's weight, milk and fat (own formula per animal, see nutrition.ts);
// a ration of forages and concentrates checked against
// it; and a least-cost finder over the ingredients the farmer has added.
// Ingredients, rates and lab values come live from abtrader.pk; ready
// formulas from the admin page (Supabase).

// price / values "" = use the catalogue's; anything typed overrides it.
type Val = "dm" | "cp" | "tdn" | "ndf" | "cf" | "fat" | "adf";
type Line = { id: string; kg: string; price: string } & Partial<Record<Val, string>>;
// The farm as farmers describe it: how many buffaloes and cows, milk per
// animal and the milk's cream (fat = cream ÷ 0.63, the owner's rule). Body
// weights sit behind "Change weight" with the usual 550 / 500 kg.
type State = { buffaloes: string; cows: string; milk: string; cream: string; bufBw: string; cowBw: string; rows: Line[] };
// HF (Holstein Friesian) page: its own inputs, saved under its own key.
type HfState = { n: string; bw: string; milk: string; fat: string; protein: string; dim: string; first: "yes" | "no"; bcs: string; rows: Line[] };
const HF_KEY = "sa-balance-hf-v1";
type OldHerd = { n: string; bw: string; milk: string; fat: string };

const KEY = "sa-balance-v4";
const V3_KEY = "sa-balance-v3";
const OLD_KEY = "sa-balance-v2";
const CREAM_PER_FAT = 0.63;
const fatFromCream = (cream: number) => cream / CREAM_PER_FAT;
const creamFromFat = (fat: number) => Math.round(fat * CREAM_PER_FAT * 100) / 100;
// Defaults: the SA farm's own herd (50 riverine buffaloes at 550 kg, 50 desi
// cows at 500 kg, about 8.5 litres a day).
const START: State = {
  buffaloes: "50",
  cows: "50",
  milk: "8.5",
  cream: "3.5",
  bufBw: "550",
  cowBw: "500",
  rows: ["berseem", "dairy-feed", "silage", "toori", "chokar", "makai", "sarso-khal", "soybean-meal"].map((id) => ({ id, kg: "", price: "" })),
};

const HF_START: HfState = {
  n: "1",
  bw: "600",
  milk: "25",
  fat: "3.6",
  protein: "3.2",
  dim: "70",
  first: "no",
  bcs: "3",
  rows: START.rows,
};

const nf = (v: number, d = 1) => v.toLocaleString("en-PK", { maximumFractionDigits: d });
const rs = (v: number) => `Rs ${Math.round(v).toLocaleString("en-PK")}`;

type Status = "ok" | "low" | "high";
// "near": should sit close to the need; "min": should at least reach it; "max": should stay under it.
const status = (have: number, need: number, kind: "near" | "min" | "max"): Status => {
  const r = need ? have / need : 1;
  if (kind === "max") return r > 1 ? "high" : "ok";
  return kind === "near" ? (r < 0.95 ? "low" : r > 1.08 ? "high" : "ok") : r < 0.97 ? "low" : "ok";
};

export function FeedBalancer({ lang, standalone = false, breed = "desi" }: { lang: PublicLang; standalone?: boolean; breed?: "desi" | "hf" }) {
  const isHf = breed === "hf";
  const wa = useSettings().whatsapp;
  const t = TOOLS_TEXT[lang].balance;
  const c = TOOLS_TEXT[lang].common;
  const { feeds, formulas } = useCatalog();
  const feedById = (id: string) => feeds.find((f) => f.id === id);
  const [stored, setS] = useState<State>(START);
  const [hfStored, setHf] = useState<HfState>(HF_START);
  const [note, setNote] = useState<{ text: string; warn: boolean } | null>(null);
  const addId = useId();
  const formulaId = useId();
  const firstId = useId();

  // Keep the farmer's ration between visits.
  useEffect(() => {
    try {
      if (isHf) {
        const hfSaved = JSON.parse(localStorage.getItem(HF_KEY) || "null") as Partial<HfState> | null;
        if (hfSaved && Array.isArray(hfSaved.rows)) setHf({ ...HF_START, ...hfSaved });
        return;
      }
      const saved = JSON.parse(localStorage.getItem(KEY) || "null") as State | null;
      const v3 = JSON.parse(localStorage.getItem(V3_KEY) || "null") as { cow?: OldHerd; buffalo?: OldHerd; rows?: Line[] } | null;
      if (saved && Array.isArray(saved.rows) && saved.cream !== undefined) setS(saved);
      else if (v3 && Array.isArray(v3.rows) && v3.cow && v3.buffalo) {
        // Bring over the farm from the version with separate cow / buffalo boxes.
        const main = num(v3.buffalo.n) > 0 ? v3.buffalo : v3.cow;
        setS({
          buffaloes: v3.buffalo.n,
          cows: v3.cow.n,
          milk: main.milk,
          cream: String(creamFromFat(num(main.fat))),
          bufBw: v3.buffalo.bw || START.bufBw,
          cowBw: v3.cow.bw || START.cowBw,
          rows: v3.rows,
        });
      } else {
        // Keep the ration from the older one-animal version.
        const old = JSON.parse(localStorage.getItem(OLD_KEY) || "null") as { rows?: Line[] } | null;
        if (old && Array.isArray(old.rows)) setS({ ...START, rows: old.rows });
      }
    } catch {}
  }, [isHf]);
  // Drop rows whose feed was removed or is an SA product still waiting for its lab report.
  const keep = (rows: Line[]) => rows.filter((r) => feedById(r.id) && !feedById(r.id)!.soon);
  // The ration rows live with whichever page is open (desi herd or HF).
  const s = { ...stored, rows: keep(isHf ? hfStored.rows : stored.rows) };
  const h = { ...hfStored, rows: s.rows };
  const saveHf = (next: HfState) => {
    setHf(next);
    try {
      localStorage.setItem(HF_KEY, JSON.stringify(next));
    } catch {}
  };
  const update = (next: State) => {
    if (isHf) return saveHf({ ...h, rows: next.rows });
    setS(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };
  const setH = (patch: Partial<HfState>) => saveHf({ ...h, ...patch });
  const setRow = (i: number, patch: Partial<Line>) =>
    update({ ...s, rows: s.rows.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
  const priceOf = (r: Line) => (r.price !== "" ? num(r.price) : feedById(r.id)!.price);

  const set = (patch: Partial<State>) => update({ ...s, ...patch });
  const fat = fatFromCream(num(s.cream));
  const total = num(s.buffaloes) + num(s.cows);
  const desiHerd = useMemo(
    () =>
      herdRequirement(
        (["cow", "buffalo"] as const).map((animal: Animal) => ({
          animal,
          count: num(animal === "cow" ? s.cows : s.buffaloes),
          bw: num(animal === "cow" ? s.cowBw : s.bufBw),
          milk: num(s.milk),
          fat,
        })),
      ),
    [s.cows, s.buffaloes, s.cowBw, s.bufBw, s.milk, fat],
  );
  const hfReq = useMemo(
    () =>
      hfRequirement({
        bw: num(h.bw),
        milk: num(h.milk),
        fat: num(h.fat),
        protein: num(h.protein),
        dim: num(h.dim),
        first: h.first === "yes",
        bcs: num(h.bcs),
      }),
    [h.bw, h.milk, h.fat, h.protein, h.dim, h.first, h.bcs],
  );
  // One shape for both pages: the average animal, each group and the counts.
  const herd: { req: Requirement; each: { key: string; name: string; count: number; req: Requirement }[]; count: number; milk: number } = isHf
    ? { req: hfReq, each: [{ key: "hf", name: t.hfCows, count: num(h.n), req: hfReq }], count: num(h.n), milk: num(h.milk) }
    : {
        ...desiHerd,
        each: desiHerd.each.map((g) => ({ key: g.animal, name: g.animal === "cow" ? t.cows : t.buffaloes, count: g.count, req: g.req })),
      };
  const req = herd.req;
  const animals = herd.count;
  // A typed value wins; undefined = nobody knows it (CF and fat exist only where there is a lab report).
  const valOpt = (r: Line, k: Val) => (r[k] !== undefined && r[k] !== "" ? num(r[k]) : feedById(r.id)![k]);
  const valOf = (r: Line, k: Val) => valOpt(r, k) ?? 0;
  const full = (r: Line): Row => {
    const f = feedById(r.id)!;
    return { id: r.id, kg: num(r.kg), dm: valOf(r, "dm"), cp: valOf(r, "cp"), tdn: valOf(r, "tdn"), ndf: valOf(r, "ndf"), price: priceOf(r), forage: f.forage };
  };
  const a = analyze(s.rows.map(full), req);
  const milk = herd.milk;
  // Ration ADF / fat % of dry matter; null when a fed item has no value for it.
  const fed = s.rows.filter((r) => num(r.kg) > 0);
  const rationPct = (k: Val) =>
    !a.dmKg || fed.some((r) => valOpt(r, k) === undefined)
      ? null
      : (fed.reduce((t, r) => t + (num(r.kg) * valOf(r, "dm") * valOf(r, k)) / 100, 0) / 100 / a.dmKg) * 100;
  const adfPct = rationPct("adf");
  const fatPct = rationPct("fat");

  // Wanda report: the concentrate mix alone, weighted by dry matter (like the
  // protein check), so it reads like a lab report and compares with SA Pala.
  const wanda = s.rows.filter((r) => !feedById(r.id)!.forage && num(r.kg) > 0);
  const wKg = wanda.reduce((t, r) => t + num(r.kg), 0);
  const wDm = wanda.reduce((t, r) => t + (num(r.kg) * valOf(r, "dm")) / 100, 0);
  const noBase = wanda.filter((r) => !(valOf(r, "dm") > 0 && valOf(r, "tdn") > 0));
  const wAvg = (k: Val) =>
    noBase.length || !wDm || wanda.some((r) => valOpt(r, k) === undefined)
      ? null
      : wanda.reduce((t, r) => t + (num(r.kg) * valOf(r, "dm") * valOf(r, k)) / 100, 0) / wDm;
  const wTdn = wAvg("tdn");
  const pala = feedById("dairy-feed");
  // Saqib Fooders' 8 values, in his order.
  const wVal: Record<NutrientKey, { v: number | null; p?: number }> = {
    ME: { v: wTdn === null ? null : meKcal(wTdn), p: pala?.tdn ? meKcal(pala.tdn) : undefined },
    Fat: { v: wAvg("fat"), p: pala?.fat },
    CF: { v: wAvg("cf"), p: pala?.cf },
    CP: { v: wAvg("cp"), p: pala?.cp },
    DM: { v: noBase.length || !wKg ? null : (wDm / wKg) * 100, p: pala?.dm },
    ADF: { v: wAvg("adf"), p: pala?.adf },
    NDF: { v: wAvg("ndf"), p: pala?.ndf },
    TDN: { v: wTdn, p: pala?.tdn },
  };
  const wTiles = NUTRIENTS.map((x) => ({ ...x, ...wVal[x.k] }));
  const wMissing = [
    ...new Set(
      wanda
        .filter((r) => noBase.includes(r) || valOpt(r, "cf") === undefined || valOpt(r, "fat") === undefined)
        .map((r) => feedById(r.id)!.name[lang]),
    ),
  ];

  const used = new Set(s.rows.map((r) => r.id));
  const free = feeds.filter((f) => !used.has(f.id) && !f.soon);
  const soon = feeds.filter((f) => f.soon);

  const loadFormula = (id: string) => {
    const f = formulas.find((x) => x.id === id);
    if (!f) return;
    // A ready formula fills the ration only; the farmer's own herd stays.
    update({
      ...s,
      rows: f.rows.filter((r) => feedById(r.id)).map((r) => ({ id: r.id, kg: String(r.kg), price: "" })),
    });
    setNote(null);
  };

  const findCheapest = () => {
    const cands = s.rows.map(full).filter((x) => x.dm > 0 && x.tdn > 0 && x.price > 0);
    if (cands.length < 3) return setNote({ text: t.aFew, warn: true });
    const sol = leastCost(cands, req);
    if (!sol) return setNote({ text: t.aNo, warn: true });
    update({ ...s, rows: s.rows.map((r) => (cands.some((x) => x.id === r.id) ? { ...r, kg: sol[r.id] ? String(sol[r.id]) : "0" } : r)) });
    setNote({ text: t.aOk, warn: false });
  };

  const checks: { label: string; have: number; need: number; unit: string; st: Status; decimals?: number }[] = [
    { label: t.dmi, have: a.dmKg, need: req.dmi, unit: "kg", st: status(a.dmKg, req.dmi, "near") },
    { label: t.nel, have: a.nelS, need: req.nelReq, unit: "Mcal", st: status(a.nelS, req.nelReq, "near") },
    { label: t.cp, have: a.cpPct, need: req.cpPct, unit: "%", st: status(a.cpPct, req.cpPct, "min") },
    { label: t.ndf, have: a.ndfPct, need: LIMITS.ndfMin, unit: "%", st: status(a.ndfPct, LIMITS.ndfMin, "min") },
    { label: short(t.tdn), have: a.tdnPct, need: req.tdnPct, unit: "%", st: status(a.tdnPct, req.tdnPct, "min") },
    { label: short(t.me), have: a.meKcal, need: req.meKcal, unit: "kcal/kg", st: status(a.meKcal, req.meKcal, "min"), decimals: 0 },
    {
      label: lang === "ar" ? "البروتين (كجم/يوم)" : lang === "ur" ? "پروٹین (کلو/دن)" : "Protein (kg/day)",
      have: a.cpKg,
      need: req.cpKg,
      unit: "kg",
      st: status(a.cpKg, req.cpKg, "min"),
      decimals: 2,
    },
    {
      label: lang === "ar" ? "نسبة العلف الخشن (DM)" : lang === "ur" ? "چارے کا حصہ (DM)" : "Forage share (DM)",
      have: a.forPct,
      need: 40,
      unit: "%",
      st: status(a.forPct, 40, "min"),
      decimals: 0,
    },
    ...(adfPct === null ? [] : [{ label: t.adf, have: adfPct, need: LIMITS.adfMin, unit: "%", st: status(adfPct, LIMITS.adfMin, "min") }]),
    ...(fatPct === null ? [] : [{ label: t.fatLim, have: fatPct, need: LIMITS.fatMax, unit: "%", st: status(fatPct, LIMITS.fatMax, "max") }]),
  ];
  const stText = { ok: t.ok, low: t.low, high: t.high };
  const stRing = { ok: "stroke-st-primary-c", low: "stroke-st-error", high: "stroke-st-secondary-c" };
  // Pie data: each fed ingredient's kg, cost and dry matter.
  const parts = fed.map((r) => {
    const f = feedById(r.id)!;
    const kg = num(r.kg);
    return { name: f.name[lang], kg, cost: kg * priceOf(r), dm: (kg * valOf(r, "dm")) / 100, forage: !!f.forage };
  });
  const forageDm = parts.filter((x) => x.forage).reduce((t, x) => t + x.dm, 0);

  const message = [
    `*SA Dairies & Feeds | ${t.msg}*`,
    ...(isHf
      ? [
          `${t.hfCows}: ${nf(num(h.n), 0)} · ${nf(num(h.bw))} kg · ${nf(num(h.milk))} L · ${t.fat} ${nf(num(h.fat), 2)}% · ${t.protein} ${nf(num(h.protein), 2)}%`,
          `${t.dim}: ${nf(num(h.dim), 0)} · ${t.first}: ${h.first === "yes" ? t.yes : t.no} · BCS ${nf(num(h.bcs))}`,
        ]
      : [
          `${t.total}: ${nf(total, 0)} (${t.buffaloes} ${nf(num(s.buffaloes), 0)} · ${t.cows} ${nf(num(s.cows), 0)})`,
          `${t.milkEach}: ${nf(num(s.milk))} L · ${t.cream}: ${nf(num(s.cream), 2)} (${t.fat} ${nf(fat, 2)}%)`,
        ]),
    `${t.need} (${t.perAnimal}): ${t.dmi} ${nf(req.dmi)} kg · ${t.cp} ${nf(req.cpPct)}% · TDN ${nf(req.tdnPct)}%`,
    ...s.rows.filter((r) => num(r.kg)).map((r) => `• ${feedById(r.id)!.name[lang]}: ${nf(num(r.kg))} kg`),
    `${t.cp}: ${nf(a.cpPct)}% · ${t.nel}: ${nf(a.nelS)} / ${nf(req.nelReq)} Mcal`,
    `${t.cost}: ${rs(a.cost)}`,
    ...(animals > 1 ? [`${t.herdCost} (${nf(animals, 0)} ${t.animals}): ${rs(a.cost * animals)}`] : []),
    ...(wKg ? [`${t.wanda}: ${wTiles.filter((x) => x.v !== null).map((x) => `${x.k} ${nf(x.v!, x.k === "ME" ? 0 : 2)}${x.k === "ME" ? " kcal/kg" : "%"}`).join(" · ")}`] : []),
  ].join("\n");

  return (
    <section id="balance" className={`scroll-mt-28 ${standalone ? "" : "py-6 lg:py-8"}`}>
      <div className="overflow-hidden rounded-[1.5rem] bg-white shadow-[0_8px_30px_-12px_rgba(17,28,45,0.18)]">
        {/* On its own page the page heading already names the tool. */}
        <div className={standalone ? "h-5 sm:h-8" : "p-5 sm:p-8"}>
          {!standalone && (
            <>
          <h2 className="text-[1.75rem] font-extrabold leading-tight tracking-[-0.02em] text-st-on [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:leading-[1.8] [html[lang=ur]_&]:tracking-normal">
            {t.title}
          </h2>
          <p className="mt-1 max-w-[56ch] text-st-variant">{t.lead}</p>
            </>
          )}
        </div>

        <div className="grid gap-6 px-5 pb-6 sm:px-8 lg:grid-cols-[1fr_1.15fr] lg:gap-10 lg:pb-8">
          {/* 1 — animal and daily need */}
          <div className="grid content-start gap-5">
            <StepTitle n={1} text={t.step1} />
            <p className="-mt-2 text-sm text-st-variant ur-tight">{isHf ? t.hfLead2 : t.lead2}</p>
            {isHf ? (
            <div className="grid gap-3 rounded-2xl bg-st-low p-3">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <Field label={t.hfCows} value={h.n} suffix="" onChange={(v) => setH({ n: v })} />
                <Field label={t.bw} value={h.bw} suffix="kg" onChange={(v) => setH({ bw: v })} />
                <Field label={t.milkEach} value={h.milk} suffix="L" onChange={(v) => setH({ milk: v })} />
                <Field label={t.fat} value={h.fat} suffix="%" onChange={(v) => setH({ fat: v })} />
                <Field label={t.protein} value={h.protein} suffix="%" onChange={(v) => setH({ protein: v })} />
                <Field label={t.dim} value={h.dim} suffix="" onChange={(v) => setH({ dim: v })} />
                <Field label={t.bcs} value={h.bcs} suffix="" onChange={(v) => setH({ bcs: v })} />
                <div className="min-w-0">
                  <label htmlFor={firstId} className="block truncate text-xs font-semibold text-st-variant ur-tight">
                    {t.first}
                  </label>
                  <select
                    id={firstId}
                    value={h.first}
                    onChange={(e) => setH({ first: e.target.value === "yes" ? "yes" : "no" })}
                    className={`${inputClass} mt-1`}
                  >
                    <option value="no">{t.no}</option>
                    <option value="yes">{t.yes}</option>
                  </select>
                </div>
              </div>
            </div>
            ) : (
            <div className="grid gap-3 rounded-2xl bg-st-low p-3">
              <div className="grid grid-cols-3 gap-2.5">
                <Field label={t.buffaloes} value={s.buffaloes} suffix="" onChange={(v) => set({ buffaloes: v })} />
                <Field label={t.cows} value={s.cows} suffix="" onChange={(v) => set({ cows: v })} />
                <div className="min-w-0">
                  <p className="block truncate text-xs font-semibold text-st-variant ur-tight">{t.total}</p>
                  <p aria-live="polite" className="latin mt-1 flex h-12 items-center rounded-2xl bg-st-primary-fixed px-3 text-lg font-extrabold text-st-primary">
                    {nf(total, 0)}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Field label={t.milkEach} value={s.milk} suffix="L" onChange={(v) => set({ milk: v })} />
                <div className="min-w-0">
                  <Field label={t.cream} value={s.cream} suffix="" onChange={(v) => set({ cream: v })} />
                  <p className="mt-1 text-xs text-st-variant ur-tight">
                    {t.fat}: <span className="latin font-bold text-st-on">{nf(fat, 2)}%</span> <span className="latin">(= {t.cream} ÷ 0.63)</span>
                  </p>
                </div>
              </div>
              <details className="text-sm">
                <summary className="cursor-pointer font-semibold text-st-variant ur-tight">{t.changeBw}</summary>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <Field label={`${t.bw} · ${t.buffaloes}`} value={s.bufBw} suffix="kg" onChange={(v) => set({ bufBw: v })} />
                  <Field label={`${t.bw} · ${t.cows}`} value={s.cowBw} suffix="kg" onChange={(v) => set({ cowBw: v })} />
                </div>
              </details>
            </div>
            )}
            <div className="rounded-[1.25rem] bg-st-primary p-5 text-white">
              <p className="text-xs font-bold uppercase tracking-[0.04em] text-st-on-primary-c [html[lang=ur]_&]:text-sm [html[lang=ur]_&]:normal-case">
                {t.need} · <span className="normal-case">{t.perAnimal}</span>
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {[
                  { k: "DM", l: t.dmi, v: nf(req.dmi), u: "kg" },
                  { k: "CP", l: t.cp, v: nf(req.cpPct), u: "%" },
                  { k: "TDN", l: short(t.tdn), v: nf(req.tdnPct), u: "%" },
                  { k: "ME", l: short(t.me), v: nf(req.meKcal, 0), u: "kcal/kg" },
                  { k: "Fat", l: t.fatLim, v: `≤${LIMITS.fatMax}`, u: "%" },
                  { k: "NDF", l: short(t.ndf), v: `≥${LIMITS.ndfMin}`, u: "%" },
                ].map((m) => (
                  <Tile key={m.k} {...m} />
                ))}
              </dl>
              <details className="mt-3 border-t border-white/15 pt-3">
                <summary className="cursor-pointer text-sm font-semibold text-st-on-primary-c ur-tight">{t.tech}</summary>
                <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <Tile k="ADF" l={short(t.adf)} v={`≥${LIMITS.adfMin}`} u="%" />
                  <Tile k="CF" l={t.cfNote} v="—" u="%" />
                </dl>
                <p className="mt-2 text-[11px] leading-relaxed text-st-on-primary-c ur-tight">{isHf ? t.hfBasis : t.basis}</p>
              </details>
              {animals > 0 && (
                <div className="mt-3 grid gap-1 border-t border-white/15 pt-3 text-sm text-st-on-primary-c ur-tight">
                  {herd.each
                    .filter((g) => g.count > 0)
                    .map((g) => (
                      <p key={g.key}>
                        {g.name}:{" "}
                        <span className="latin font-bold text-white">
                          {nf(g.req.dmi)} kg · CP {nf(g.req.cpPct)}% · TDN {nf(g.req.tdnPct)}%
                        </span>
                      </p>
                    ))}
                  <p>
                    {t.herd} ({nf(animals, 0)} {t.animals}):{" "}
                    <span className="latin font-bold text-white">{nf(req.dmi * animals, 0)} kg</span> {t.perDay}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 2 — ration */}
          <div className="grid content-start gap-4">
            <StepTitle n={2} text={t.step2} />
            {formulas.length > 0 && (
              <div>
                <label htmlFor={formulaId} className="block text-sm font-semibold text-st-variant ur-tight">
                  {t.formulas}
                </label>
                <select
                  id={formulaId}
                  value=""
                  onChange={(e) => loadFormula(e.target.value)}
                  className="mt-1.5 h-12 w-full rounded-2xl border border-st-outline-v bg-st-primary-fixed px-3 font-semibold text-st-primary focus:border-st-primary focus:outline-none focus:ring-2 focus:ring-st-primary"
                >
                  <option value="">{t.pick}</option>
                  {formulas.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name[lang]}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <p className="-mt-2 text-sm text-st-variant ur-tight">{t.ration}</p>
            <ul className="grid gap-2.5">
              {s.rows.map((r, i) => {
                const f = feedById(r.id)!;
                const share = a.asFed ? (num(r.kg) / a.asFed) * 100 : 0;
                const missing = !(valOf(r, "dm") > 0 && valOf(r, "tdn") > 0);
                return (
                  <li key={r.id} className="rounded-2xl bg-st-low p-3">
                    <div className="flex items-center gap-2">
                      <span className="min-w-0 flex-1 truncate font-bold text-st-on [html[lang=ur]_&]:leading-[1.9]">{f.id==="berseem"?(lang === "ar" ? "علف أخضر · " : lang==="ur"?"سبز چارہ · ":"Green fodder · "):f.id==="dairy-feed"?(lang === "ar" ? "علف مركز · " : lang==="ur"?"ونڈا · ":"Wanda · "):""}{f.name[lang]}</span>
                      {f.forage && (
                        <span className="rounded-full bg-st-primary-fixed px-2 py-0.5 text-[11px] font-bold text-st-primary">{t.farm}</span>
                      )}
                      <button
                        type="button"
                        onClick={() => update({ ...s, rows: s.rows.filter((_, j) => j !== i) })}
                        aria-label={`${t.remove}: ${f.name[lang]}`}
                        className="grid size-9 shrink-0 place-items-center rounded-full text-st-outline hover:bg-white hover:text-st-error"
                      >
                        <MinusIcon className="size-4" />
                      </button>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <MiniField label="kg" value={r.kg} onChange={(v) => setRow(i, { kg: v })} placeholder="0" />
                      <MiniField label={t.price} value={r.price !== "" ? r.price : f.price ? String(f.price) : ""} onChange={(v) => setRow(i, { price: v })} />
                    </div>
                    {missing && <p className="mt-2 rounded-xl bg-st-secondary-fixed px-2.5 py-1.5 text-xs text-st-secondary ur-tight">{t.noval}</p>}
                    <details open={missing} className="mt-2 text-sm">
                      <summary className="cursor-pointer font-semibold text-st-variant ur-tight">{t.values}</summary>
                      <div className="mt-1.5 grid grid-cols-4 gap-2 sm:grid-cols-7">
                        {(["dm", "cp", "tdn", "ndf", "adf", "cf", "fat"] as const).map((k) => (
                          <MiniField
                            key={k}
                            label={`${k === "fat" ? "Fat" : k.toUpperCase()} %`}
                            value={r[k] !== undefined ? r[k]! : f[k] !== undefined && (f[k] || k === "cf" || k === "fat" || k === "adf") ? String(f[k]) : ""}
                            onChange={(v) => setRow(i, { [k]: v })}
                          />
                        ))}
                      </div>
                    </details>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-st-highest">
                      <div className="h-full rounded-full bg-st-primary-c transition-[width] duration-500" style={{ width: `${share}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>

            <div>
              <label htmlFor={addId} className="block text-sm font-semibold text-st-variant ur-tight">
                {t.add}
              </label>
              <select
                id={addId}
                value=""
                onChange={(e) => {
                  if (!e.target.value) return;
                  const f = feedById(e.target.value)!;
                  update({ ...s, rows: [...s.rows, { id: f.id, kg: "", price: "" }] });
                }}
                className="mt-1.5 h-12 w-full rounded-2xl border border-st-outline-v bg-white px-3 font-semibold text-st-on focus:border-st-primary focus:outline-none focus:ring-2 focus:ring-st-primary"
              >
                <option value="">{t.pick}</option>
                {FEED_GROUPS.map((g) => {
                  const list = free.filter((f) => (f.cat ?? (f.forage ? "farm" : "grains")) === g.id);
                  const waiting = g.id === "sa" ? soon : [];
                  return (
                    (list.length > 0 || waiting.length > 0) && (
                      <optgroup key={g.id} label={g[lang]}>
                        {list.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name[lang]}
                          </option>
                        ))}
                        {waiting.map((f) => (
                          <option key={f.id} value={f.id} disabled>
                            {f.name[lang]} · {t.soon}
                          </option>
                        ))}
                      </optgroup>
                    )
                  );
                })}
              </select>
            </div>

            <ul className="grid gap-2 sm:grid-cols-2">
              {soon.map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-2 rounded-2xl border border-dashed border-st-outline-v px-3 py-2.5">
                  <span className="font-bold text-st-on">{f.id==="berseem"?(lang === "ar" ? "علف أخضر · " : lang==="ur"?"سبز چارہ · ":"Green fodder · "):f.id==="dairy-feed"?(lang === "ar" ? "علف مركز · " : lang==="ur"?"ونڈا · ":"Wanda · "):""}{f.name[lang]}</span>
                  <span className="rounded-full bg-st-secondary-fixed px-2 py-0.5 text-[11px] font-bold text-st-secondary">{t.soon}</span>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-[1fr_auto] gap-2">
              <button
                type="button"
                onClick={findCheapest}
                className="h-12 rounded-full bg-st-primary px-5 font-bold text-white hover:bg-st-primary-c"
              >
                {t.auto}
              </button>
              <button
                type="button"
                onClick={() => {
                  update({ ...s, rows: s.rows.map((r) => ({ ...r, kg: "" })) });
                  setNote(null);
                }}
                className="h-12 rounded-full border border-st-outline-v px-5 font-bold text-st-variant hover:bg-st-low"
              >
                {t.clear}
              </button>
            </div>
            {note && (
              <p role="status" className={`rounded-xl px-3 py-2 text-sm ur-tight ${note.warn ? "bg-[#ffdad6] text-st-error" : "bg-st-primary-fixed text-st-primary"}`}>
                {note.text}
              </p>
            )}
          </div>
        </div>

        {/* 3 — result */}
        <div className="border-t border-st-outline-v/60 bg-st-surface px-5 py-6 sm:px-8 lg:py-8">
          <StepTitle n={3} text={t.step3} />
          {a.dmKg ? (
            <div className="mt-4 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
              <ul className="grid grid-cols-2 content-start gap-3 sm:grid-cols-3">
                {checks.map((k) => (
                  <Donut key={k.label} {...k} tone={stRing[k.st]} text={stText[k.st]} />
                ))}
              </ul>
              <div className="grid content-start gap-3">
                <dl className="grid grid-cols-2 gap-3">
                  <Metric label={t.asFed} value={`${nf(a.asFed)} kg`} />
                  {milk > 0 && <Metric label={t.perLitre} value={rs(a.cost / milk)} />}
                  {animals > 1 && <Metric label={`${t.herdFeed} · ${nf(animals, 0)} ${t.animals}`} value={`${nf(a.asFed * animals, 0)} kg`} />}
                </dl>
                <div className="rounded-[1.25rem] bg-st-primary p-5 text-white">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-st-on-primary-c ur-tight">{t.cost}</span>
                    <span className="latin text-[1.75rem] font-extrabold leading-none tracking-[-0.03em]">{rs(a.cost)}</span>
                  </div>
                  {animals > 1 && (
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/15 pt-3">
                      <span className="text-sm text-st-on-primary-c ur-tight">{t.herdCost}</span>
                      <span className="latin text-xl font-extrabold">{rs(a.cost * animals)}</span>
                    </div>
                  )}
                </div>
                <a
                  href={whatsappLink(message, wa)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 items-center justify-center gap-2 rounded-full bg-st-secondary-c font-bold text-st-on hover:brightness-95"
                >
                  <WhatsAppIcon className="size-5" />
                  {c.share}
                </a>
              </div>
              <div className="grid gap-3 sm:grid-cols-3 lg:col-span-2">
                <Pie title={t.pieMix} items={parts.map((x) => ({ name: x.name, v: x.kg }))} unit="kg" fmt={(v) => nf(v)} />
                <Pie title={t.pieCost} items={parts.map((x) => ({ name: x.name, v: x.cost }))} unit="Rs" fmt={(v) => Math.round(v).toLocaleString("en-PK")} />
                <Pie
                  title={t.pieDm}
                  items={[
                    { name: t.forage, v: forageDm },
                    { name: t.conc, v: a.dmKg - forageDm },
                  ]}
                  unit="kg"
                  fmt={(v) => nf(v)}
                />
              </div>
              {wKg > 0 && (
                <div className="rounded-[1.25rem] bg-white p-4 shadow-[0_1px_2px_rgba(17,28,45,0.06)] sm:p-5 lg:col-span-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h4 className="text-lg font-bold text-st-on [html[lang=ur]_&]:leading-[1.9]">{t.wanda}</h4>
                    <span className="text-sm text-st-variant ur-tight">
                      {t.wKg}: <b className="latin text-st-on">{nf(wKg)} kg</b>
                    </span>
                  </div>
                  <p className="text-xs text-st-variant ur-tight">{t.wLead}</p>
                  <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {wTiles.map((x) => (
                      <div key={x.k} className="flex flex-col-reverse rounded-xl bg-st-primary-fixed px-2.5 py-2.5 text-center">
                        {pala && x.p !== undefined && (
                          <span className="mt-1 text-[11px] text-st-variant ur-tight">
                            {t.wPala}: <span className="latin font-semibold">{nf(x.p, x.k === "ME" ? 0 : 2)}</span>
                          </span>
                        )}
                        <dt className="text-xs text-st-variant ur-tight">
                          <span className="latin block font-bold text-st-primary">
                            {x.k} ({x.unit})
                          </span>
                          {x[lang]}
                        </dt>
                        <dd className="latin text-[1.35rem] font-extrabold leading-tight tracking-[-0.02em] text-st-on">
                          {x.v === null ? "—" : nf(x.v, x.k === "ME" ? 0 : 2)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {wMissing.length > 0 && (
                    <p className="mt-2 rounded-xl bg-st-secondary-fixed px-2.5 py-1.5 text-xs text-st-secondary ur-tight">
                      {t.wMiss} {wMissing.join("، ")}
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl bg-white p-5 text-center text-st-variant ur-tight">{t.empty}</p>
          )}
        </div>
      </div>
    </section>
  );
}

// Chart colours: SA greens for forage-like slices, oranges after them.
const PIE_COLORS = ["#00513d", "#1d9e75", "#5dcaa5", "#ef9f27", "#ba7517", "#854f0b", "#9fe1cb", "#f5c4b3", "#3b6d11", "#633806"];

type Slice = { name: string; v: number };

/** A pie chart with a legend: share, value and unit of each slice. */
function Pie({ title, items, unit, fmt }: { title: string; items: Slice[]; unit: string; fmt: (v: number) => string }) {
  const list = items.filter((x) => x.v > 0);
  const total = list.reduce((t, x) => t + x.v, 0);
  if (!total) return null;
  let a0 = -Math.PI / 2;
  const pt = (a: number) => `${(50 + 42 * Math.cos(a)).toFixed(2)} ${(50 + 42 * Math.sin(a)).toFixed(2)}`;
  const label = list.map((x) => `${x.name} ${Math.round((x.v / total) * 100)}%`).join(", ");
  return (
    <figure className="rounded-[1.25rem] bg-white p-4 shadow-[0_1px_2px_rgba(17,28,45,0.06)]">
      <figcaption className="text-sm font-bold text-st-on ur-tight">{title}</figcaption>
      <div className="mt-3 flex items-center gap-4 sm:flex-col sm:items-stretch">
        <svg viewBox="0 0 100 100" role="img" aria-label={`${title}: ${label}`} className="size-28 shrink-0 sm:mx-auto sm:size-36">
          {list.length === 1 ? (
            <circle cx="50" cy="50" r="42" fill={PIE_COLORS[0]} />
          ) : (
            list.map((x, i) => {
              const a1 = a0 + (2 * Math.PI * x.v) / total;
              const d = `M50 50 L${pt(a0)} A42 42 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${pt(a1)}Z`;
              a0 = a1;
              return <path key={x.name + i} d={d} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="#fff" strokeWidth="1" />;
            })
          )}
        </svg>
        <ul className="grid min-w-0 flex-1 gap-1 text-xs">
          {list.map((x, i) => (
            <li key={x.name + i} className="flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
              <span className="min-w-0 flex-1 truncate text-st-on ur-tight">{x.name}</span>
              <span className="latin shrink-0 text-st-variant">
                <b className="font-bold text-st-on">{Math.round((x.v / total) * 100)}%</b> · {fmt(x.v)} {unit}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

/** A donut showing how much of a need the ration meets. */
function Donut({ label, have, need, unit, st, tone, text, decimals = 1 }: {
  label: string; have: number; need: number; unit: string; st: Status;
  tone: string; text: string; decimals?: number;
}) {
  const pct = need ? (have / need) * 100 : 0;
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <li className="flex flex-col items-center rounded-2xl bg-white p-3 text-center shadow-[0_1px_2px_rgba(17,28,45,0.06)]">
      <svg viewBox="0 0 84 84" role="img" aria-label={`${label}: ${Math.round(pct)}%, ${text}`} className="size-20 sm:size-24">
        <circle cx="42" cy="42" r={r} fill="none" strokeWidth="10" className="stroke-st-highest" />
        <circle
          cx="42" cy="42" r={r} fill="none" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${(c * Math.min(pct, 100)) / 100} ${c}`}
          transform="rotate(-90 42 42)"
          className={`${tone} transition-[stroke-dasharray] duration-500`}
        />
        <text x="42" y="47" textAnchor="middle" className="fill-st-on text-[15px] font-extrabold">
          {Math.round(pct)}%
        </text>
      </svg>
      <span className="mt-1 text-xs font-semibold leading-snug text-st-on ur-tight">{label}</span>
      <span className="latin mt-0.5 text-[11px] text-st-variant">
        {nf(have, decimals)} / {nf(need, decimals)} {unit}
      </span>
      <span className={`mt-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${st === "ok" ? "bg-st-primary-fixed text-st-primary" : st === "low" ? "bg-[#ffdad6] text-st-error" : "bg-st-secondary-fixed text-st-secondary"}`}>
        {text}
      </span>
    </li>
  );
}

// "TDN · Total Digestible Nutrients" -> "Total Digestible Nutrients"
const short = (label: string) => label.split(" · ").pop() ?? label;

function Tile({ k, l, v, u }: { k: string; l: string; v: string; u: string }) {
  return (
    <div className="flex flex-col-reverse rounded-xl bg-st-primary-c px-3 py-3">
      <dt className="mt-1 text-[11px] leading-snug text-st-on-primary-c ur-tight">
        <span className="latin font-bold text-white">{k}</span> {l}
      </dt>
      <dd className="latin text-[1.45rem] font-extrabold leading-none tracking-[-0.03em]">
        {v}
        <span className="ms-1 text-xs font-semibold text-st-primary-fixed-dim">{u}</span>
      </dd>
    </div>
  );
}

function StepTitle({ n, text }: { n: number; text: string }) {
  return (
    <h3 className="flex items-center gap-2.5 text-lg font-bold text-st-on">
      <span className="latin grid size-7 place-items-center rounded-full bg-st-primary text-sm font-extrabold text-white">{n}</span>
      {text}
    </h3>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse rounded-2xl bg-white p-3.5 shadow-[0_1px_2px_rgba(17,28,45,0.06)]">
      <dt className="mt-1 text-xs text-st-variant ur-tight">{label}</dt>
      <dd className="latin text-xl font-extrabold tracking-[-0.02em] text-st-on">{value}</dd>
    </div>
  );
}

function Field({ label, value, suffix, onChange }: { label: string; value: string; suffix: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block truncate text-xs font-semibold text-st-variant ur-tight">
        {label}
      </label>
      <div className="relative mt-1">
        <input
          id={id}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))}
          className={`${inputClass} pe-9`}
        />
        <span className="latin pointer-events-none absolute inset-y-0 end-2.5 flex items-center text-xs text-st-outline">{suffix}</span>
      </div>
    </div>
  );
}

function MiniField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block truncate text-[11px] font-semibold text-st-variant ur-tight">
        {label}
      </label>
      <input
        id={id}
        inputMode="decimal"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))}
        className="latin mt-0.5 h-10 w-full min-w-0 rounded-xl border border-st-outline-v bg-white px-2.5 font-semibold text-st-on placeholder:font-normal placeholder:text-st-outline focus:border-st-primary focus:outline-none focus:ring-2 focus:ring-st-primary"
      />
    </div>
  );
}
