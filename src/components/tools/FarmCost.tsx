"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { whatsappLink, type PublicLang } from "@/lib/site";
import { FARM_TEXT } from "@/lib/farm-cost-text";
import { FEED_GROUPS } from "@/lib/abtrader";
import { useCatalog, useSettings } from "../CatalogProvider";
import { MinusIcon, WhatsAppIcon } from "../Icons";

// Farm feed & cost (باڑے کا حساب), Saqib Fooders' method: each group's daily
// wanda (bags × kg × rate), daily or monthly running costs (monthly ÷ 30),
// animal replacement (animals a month × (fresh − old price) ÷ 30), and milk.
// Cost per animal = total daily cost ÷ milking animals. Saved on the phone.

const KEY = "sa-farm-v1";
type Per = "day" | "month";
type Unit = "man" | "kg";
type Item = { key: string; feed: string; name: string; bags: string; kg: string; price: string };
type Group = { key: string; name: string; animals: string; items: Item[] };
type Cost = { key: string; id: string; name: string; amount: string; per: Per };
type State = {
  milking: string;
  dry: string;
  groups: Group[];
  costs: Cost[];
  repN: string;
  repOld: string;
  repNew: string;
  milk: string;
  milkUnit: Unit;
  rate: string;
  rateUnit: Unit;
  manKg: string;
};

// Saqib Fooders' cost list, in his order; he counts each one per day.
const COSTS: [string, Per][] = (
  ["kuttar", "bosa", "silage", "medical", "boston", "rent", "labour", "kitchen", "mobile", "car", "generator", "masla", "oil", "others", "motility"] as const
).map((id) => [id, "day"]);
// Ids used before the list above, mapped to their new names.
const OLD_IDS: Record<string, string> = { bhoosa: "bosa", medicine: "medical", fuel: "oil", other: "others" };

// Brings a saved cost list up to the current one: renames old ids, adds any
// missing items in order, keeps the farmer's own costs at the end.
function upgradeCosts(saved: Cost[]): Cost[] {
  const byId = new Map<string, Cost>();
  saved.forEach((c) => {
    if (!c.id) return;
    const id = OLD_IDS[c.id] ?? c.id;
    if (!byId.has(id)) byId.set(id, { ...c, id });
  });
  const known = COSTS.map(([id, per]) => byId.get(id) ?? { key: newKey(), id, name: "", amount: "", per });
  return [...known, ...saved.filter((c) => !c.id)];
}

let seq = 0;
const newKey = () => `k${Date.now().toString(36)}${(seq++).toString(36)}`;
const val = (v: string) => {
  const n = parseFloat(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};
const rs = (v: number) => `${v < 0 ? "−" : ""}Rs ${Math.round(Math.abs(v)).toLocaleString("en-PK")}`;
const nf = (v: number, d = 1) => v.toLocaleString("en-PK", { maximumFractionDigits: d });
// Digits and one decimal point only; whole numbers where asked.
const clean = (v: string, whole = false) => {
  const s = v.replace(/[^0-9.]/g, "");
  if (whole) return s.replace(/\./g, "").slice(0, 7);
  const [a, ...b] = s.split(".");
  return (b.length ? `${a}.${b.join("")}` : a).slice(0, 10);
};

export function FarmCost({ lang }: { lang: PublicLang }) {
  const wa = useSettings().whatsapp;
  const t = FARM_TEXT[lang];
  const { feeds } = useCatalog();
  const shop = feeds.filter((f) => !f.forage && !f.soon && f.price > 0);
  const feedOf = (id: string) => shop.find((f) => f.id === id);

  const makeItem = (id: string): Item => {
    const f = feedOf(id);
    const kg = f?.bag ?? 40;
    return { key: newKey(), feed: id, name: "", bags: "", kg: String(kg), price: f ? String(Math.round(f.price * kg)) : "" };
  };
  const makeGroup = (i: number, ids: string[]): Group => ({
    key: newKey(),
    name: t.groupNames[Math.min(i, 2)] + (i >= 2 ? ` ${i + 1}` : ""),
    animals: "",
    items: ids.filter((id) => feedOf(id)).map(makeItem),
  });
  const fresh = (): State => ({
    milking: "",
    dry: "",
    groups: [makeGroup(0, ["dairy-feed", "makai", "chokar"])],
    costs: COSTS.map(([id, per]) => ({ key: newKey(), id, name: "", amount: "", per })),
    repN: "",
    repOld: "",
    repNew: "",
    milk: "",
    milkUnit: "man",
    rate: "",
    rateUnit: "man",
    manKg: "40",
  });

  const [s, setS] = useState<State | null>(null);
  // "Enter this" shows only after the farmer has left a required box empty.
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (k: string) => () => setTouched((x) => (x[k] ? x : { ...x, [k]: true }));
  useEffect(() => {
    let saved: State | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || "null");
    } catch {}
    setS(saved && Array.isArray(saved.groups) && Array.isArray(saved.costs) ? { ...saved, costs: upgradeCosts(saved.costs) } : fresh());
    // fresh() needs the catalogue, which is ready on first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const save = (next: State) => {
    setS(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };
  if (!s) return <div className="h-96 animate-pulse rounded-[1.5rem] bg-white/60" />;

  const set = <K extends keyof State>(k: K, v: State[K]) => save({ ...s, [k]: v });
  const setGroup = (gi: number, patch: Partial<Group>) => set("groups", s.groups.map((g, i) => (i === gi ? { ...g, ...patch } : g)));
  const setItem = (gi: number, ii: number, patch: Partial<Item>) =>
    setGroup(gi, { items: s.groups[gi].items.map((it, i) => (i === ii ? { ...it, ...patch } : it)) });
  const setCost = (ci: number, patch: Partial<Cost>) => set("costs", s.costs.map((c, i) => (i === ci ? { ...c, ...patch } : c)));

  // ---- maths ----
  const milking = val(s.milking);
  const total = milking + val(s.dry);
  const manKg = val(s.manKg) || 40;
  const groups = s.groups.map((g) => {
    const kg = g.items.reduce((a, it) => a + val(it.bags) * val(it.kg), 0);
    const cost = g.items.reduce((a, it) => a + val(it.bags) * val(it.price), 0);
    return { kg, cost, per: val(g.animals) ? kg / val(g.animals) : 0 };
  });
  const wandaKg = groups.reduce((a, g) => a + g.kg, 0);
  const wandaCost = groups.reduce((a, g) => a + g.cost, 0);
  const fed = s.groups.reduce((a, g) => a + val(g.animals), 0);
  const running = s.costs.reduce((a, c) => a + (c.per === "month" ? val(c.amount) / 30 : val(c.amount)), 0);
  const repGap = Math.max(0, val(s.repNew) - val(s.repOld));
  const replace = (val(s.repN) * repGap) / 30;
  const daily = wandaCost + running + replace;
  const milkKg = s.milkUnit === "man" ? val(s.milk) * manKg : val(s.milk);
  const ratePerKg = s.rateUnit === "man" ? val(s.rate) / manKg : val(s.rate);
  const income = milkKg * ratePerKg;
  const profit = income - daily;

  // ---- checks ----
  const err: Record<string, string> = {};
  const warn: string[] = [];
  const isWhole = (v: string) => v === "" || /^\d+$/.test(v);
  if (!milking) err.milking = t.eReq;
  else if (milking > 20000) err.milking = t.eMax;
  if (val(s.dry) > 20000) err.dry = t.eMax;
  s.groups.forEach((g, gi) => {
    const used = g.items.some((it) => val(it.bags) > 0);
    if (!g.name.trim()) err[`g${gi}name`] = t.eName;
    if (used && !val(g.animals)) err[`g${gi}animals`] = t.eGroupAnimals;
    g.items.forEach((it, ii) => {
      const k = `g${gi}i${ii}`;
      if (!it.feed && !it.name.trim() && val(it.bags)) err[`${k}name`] = t.eName;
      if (val(it.bags) > 500) err[`${k}bags`] = t.eMax;
      if (val(it.bags) && (val(it.kg) < 1 || val(it.kg) > 100)) err[`${k}kg`] = t.eKg;
      if (val(it.bags) && !val(it.price)) err[`${k}price`] = t.ePrice;
    });
  });
  s.costs.forEach((c, ci) => {
    if (c.id === "" && val(c.amount) && !c.name.trim()) err[`c${ci}name`] = t.eName;
  });
  if (!isWhole(s.repN)) err.repN = t.eWhole;
  if (val(s.repN) && total && val(s.repN) > total) err.repN = t.eRepMore;
  if (val(s.repN) && (!val(s.repOld) || !val(s.repNew))) err.rep = t.eRepPrice;
  if (val(s.repOld) && val(s.repNew) && val(s.repNew) < val(s.repOld)) warn.push(t.wRepCheap);
  if (!val(s.milk)) err.milk = t.eReq;
  if (!val(s.rate)) err.rate = t.eReq;
  if ((s.milkUnit === "man" || s.rateUnit === "man") && (val(s.manKg) < 30 || val(s.manKg) > 45)) err.manKg = "30 – 45";
  if (fed && total && fed > total) warn.push(t.wGroups);
  if (milking && milkKg / milking > 40) warn.push(t.wMilkHigh);
  if (!wandaKg && milking) warn.push(t.wNoWanda);

  const missing = [
    err.milking && t.milking,
    err.milk && t.milk,
    err.rate && t.rate,
    err.manKg && t.manKg,
    ...s.groups.flatMap((g, gi) => [
      err[`g${gi}name`] && t.group,
      err[`g${gi}animals` ] && `${g.name || t.group}: ${t.groupAnimals}`,
      ...g.items.flatMap((it, ii) => {
        const k = `g${gi}i${ii}`;
        const nm = it.feed ? feedOf(it.feed)?.name[lang] ?? it.feed : it.name || t.item;
        return [err[`${k}name`] && `${t.itemName}`, err[`${k}price`] && `${nm}: ${t.priceBag}`, err[`${k}kg`] && `${nm}: ${t.kgBag}`, err[`${k}bags`] && `${nm}: ${t.bags}`];
      }),
    ]),
    ...s.costs.map((c, ci) => err[`c${ci}name`] && t.costName),
    (err.repN || err.rep) && t.s4,
  ].filter(Boolean) as string[];
  const ready = missing.length === 0;
  const shown = (k: string) => (err[k] === t.eReq && !touched[k] ? undefined : err[k]);

  const nameOf = (it: Item) => (it.feed ? feedOf(it.feed)?.name[lang] ?? it.name : it.name);
  const message = [
    `*SA Dairies & Feeds | ${t.msg}*`,
    `${t.milking}: ${milking} · ${t.totalAnimals}: ${total}`,
    ...s.groups.map((g, gi) => `• ${g.name} (${val(g.animals)}): ${nf(groups[gi].kg)} kg · ${nf(groups[gi].per)} kg ${t.gPer}`),
    `${t.totalCost}: ${rs(daily)}`,
    `${t.costAnimal}: ${rs(milking ? daily / milking : 0)}`,
    `${t.costKg}: ${rs(milkKg ? daily / milkKg : 0)}`,
    `${t.income}: ${rs(income)}`,
    `${profit >= 0 ? t.profitDay : t.lossDay}: ${rs(profit)}`,
  ].join("\n");

  const addable = (g: Group) => shop.filter((f) => !g.items.some((it) => it.feed === f.id));

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-6">
      <div className="grid gap-4">
        {/* 1 — animals */}
        <Card n={1} title={t.s1}>
          <div className="grid grid-cols-2 gap-3">
            <Num label={t.milking} value={s.milking} whole onChange={(v) => set("milking", v)} onBlur={touch("milking")} error={shown("milking")} required />
            <Num label={t.dry} value={s.dry} whole onChange={(v) => set("dry", v)} error={err.dry} />
          </div>
          <Pill label={t.totalAnimals} value={nf(total, 0)} />
        </Card>

        {/* 2 — wanda by group */}
        <Card n={2} title={t.s2} lead={t.s2lead}>
          <div className="grid gap-3">
            {s.groups.map((g, gi) => (
              <div key={g.key} className="rounded-2xl border border-st-outline-v/70 bg-st-low/60 p-3">
                <div className="grid grid-cols-[1fr_7.5rem] gap-2">
                  <Text label={t.group} value={g.name} onChange={(v) => setGroup(gi, { name: v })} error={err[`g${gi}name`]} />
                  <Num label={t.groupAnimals} value={g.animals} whole onChange={(v) => setGroup(gi, { animals: v })} error={err[`g${gi}animals`]} />
                </div>
                <ul className="mt-3 grid gap-2">
                  {g.items.map((it, ii) => {
                    const k = `g${gi}i${ii}`;
                    return (
                      <li key={it.key} className="rounded-xl bg-white p-2.5 shadow-[0_1px_2px_rgba(17,28,45,0.06)]">
                        <div className="flex items-center gap-2">
                          {it.feed ? (
                            <span className="min-w-0 flex-1 truncate font-bold text-st-on [html[lang=ur]_&]:leading-[1.9]">{nameOf(it)}</span>
                          ) : (
                            <div className="min-w-0 flex-1">
                              <Text label={t.itemName} value={it.name} onChange={(v) => setItem(gi, ii, { name: v })} error={err[`${k}name`]} small />
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => setGroup(gi, { items: g.items.filter((_, j) => j !== ii) })}
                            aria-label={`${t.remove}: ${nameOf(it) || t.item}`}
                            className="grid size-9 shrink-0 place-items-center rounded-full text-st-outline hover:bg-st-low hover:text-st-error"
                          >
                            <MinusIcon className="size-4" />
                          </button>
                        </div>
                        <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-[9rem_1fr_1fr]">
                          <div className="col-span-2 sm:col-span-1">
                            <Stepper label={t.bags} value={it.bags} onChange={(v) => setItem(gi, ii, { bags: v })} error={err[`${k}bags`]} wide />
                          </div>
                          <Num label={t.kgBag} value={it.kg} onChange={(v) => setItem(gi, ii, { kg: v })} error={err[`${k}kg`]} small />
                          <Num label={t.priceBag} value={it.price} whole onChange={(v) => setItem(gi, ii, { price: v })} error={err[`${k}price`]} small prefix="Rs" />
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <AddSelect
                  label={t.addItem}
                  pick={t.pickItem}
                  own={t.ownItem}
                  lang={lang}
                  options={addable(g)}
                  onPick={(id) => setGroup(gi, { items: [...g.items, id ? makeItem(id) : { key: newKey(), feed: "", name: "", bags: "", kg: "40", price: "" }] })}
                />
                <dl className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
                  <Mini label={t.gKg} value={`${nf(groups[gi].kg)} kg`} />
                  <Mini label={t.gPer} value={`${nf(groups[gi].per)} kg`} />
                  <Mini label={t.gCost} value={rs(groups[gi].cost)} />
                </dl>
                {s.groups.length > 1 && (
                  <button
                    type="button"
                    onClick={() => set("groups", s.groups.filter((_, j) => j !== gi))}
                    className="mt-2 text-sm font-semibold text-st-error underline-offset-4 hover:underline ur-tight"
                  >
                    {t.removeGroup}
                  </button>
                )}
              </div>
            ))}
            {s.groups.length < 6 && (
              <button
                type="button"
                onClick={() => set("groups", [...s.groups, makeGroup(s.groups.length, s.groups.length === 1 ? ["dairy-feed", "makai", "chokar"] : [])])}
                className="h-12 rounded-2xl border-[1.5px] border-dashed border-st-primary font-bold text-st-primary hover:bg-st-primary-fixed ur-tight"
              >
                {t.addGroup}
              </button>
            )}
          </div>
        </Card>

        {/* 3 — running costs */}
        <Card n={3} title={t.s3} lead={t.s3lead}>
          <ul className="grid gap-2.5">
            {s.costs.map((c, ci) => (
              <li key={c.key} className="grid grid-cols-[1fr_auto] items-end gap-2">
                {c.id ? (
                  <Num
                    label={t.costs[c.id as keyof typeof t.costs] ?? c.id}
                    value={c.amount}
                    whole
                    onChange={(v) => setCost(ci, { amount: v })}
                    prefix="Rs"
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Text label={t.costName} value={c.name} onChange={(v) => setCost(ci, { name: v })} error={err[`c${ci}name`]} />
                    <Num label="Rs" value={c.amount} whole onChange={(v) => setCost(ci, { amount: v })} />
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Toggle
                    value={c.per}
                    options={[
                      { value: "day", label: t.day },
                      { value: "month", label: t.month },
                    ]}
                    onChange={(v) => setCost(ci, { per: v })}
                  />
                  {!c.id && (
                    <button
                      type="button"
                      onClick={() => set("costs", s.costs.filter((_, j) => j !== ci))}
                      aria-label={`${t.remove}: ${c.name || t.costName}`}
                      className="grid size-9 place-items-center rounded-full text-st-outline hover:bg-st-low hover:text-st-error"
                    >
                      <MinusIcon className="size-4" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {s.costs.length < 30 && (
            <button
              type="button"
              onClick={() => set("costs", [...s.costs, { key: newKey(), id: "", name: "", amount: "", per: "day" }])}
              className="mt-3 h-11 w-full rounded-2xl border-[1.5px] border-dashed border-st-primary font-bold text-st-primary hover:bg-st-primary-fixed ur-tight"
            >
              {t.addCost}
            </button>
          )}
          <Pill label={`${t.running} (${t.day})`} value={rs(running)} />
        </Card>

        {/* 4 — replacement */}
        <Card n={4} title={t.s4} lead={t.s4lead}>
          <div className="grid gap-3">
            <Stepper label={t.repN} value={s.repN} onChange={(v) => set("repN", v)} error={err.repN} wide />
            <div className="grid grid-cols-2 gap-3">
              <Num label={t.repOld} value={s.repOld} whole onChange={(v) => set("repOld", v)} prefix="Rs" />
              <Num label={t.repNew} value={s.repNew} whole onChange={(v) => set("repNew", v)} prefix="Rs" />
            </div>
            {err.rep && <Err text={err.rep} />}
          </div>
          <Pill label={t.repPer} value={rs(milking ? replace / milking : 0)} />
        </Card>

        {/* 5 — milk */}
        <Card n={5} title={t.s5}>
          <div className="grid gap-3">
            <div className="grid grid-cols-[1fr_auto] items-end gap-2">
              <Num label={t.milk} value={s.milk} onChange={(v) => set("milk", v)} onBlur={touch("milk")} error={shown("milk")} required />
              <Toggle value={s.milkUnit} options={[{ value: "man", label: t.man }, { value: "kg", label: t.kg }]} onChange={(v) => set("milkUnit", v)} />
            </div>
            <div className="grid grid-cols-[1fr_auto] items-end gap-2">
              <Num label={t.rate} value={s.rate} onChange={(v) => set("rate", v)} onBlur={touch("rate")} error={shown("rate")} required prefix="Rs" />
              <Toggle value={s.rateUnit} options={[{ value: "man", label: t.perMan }, { value: "kg", label: t.perKg }]} onChange={(v) => set("rateUnit", v)} />
            </div>
            {(s.milkUnit === "man" || s.rateUnit === "man") && (
              <div className="max-w-[12rem]">
                <Num label={t.manKg} value={s.manKg} onChange={(v) => set("manKg", v)} error={err.manKg} />
              </div>
            )}
          </div>
          {milking > 0 && milkKg > 0 && <Pill label={t.milkAvg} value={`${nf(milkKg / milking)} kg`} />}
        </Card>
      </div>

      {/* result */}
      <aside className="lg:sticky lg:top-24">
        <div className="rounded-[1.5rem] bg-st-primary p-5 text-white shadow-[0_14px_30px_-18px_rgba(0,54,42,0.6)]">
          <h2 className="flex items-center gap-2 text-lg font-bold [html[lang=ur]_&]:leading-[1.9]">
            <span className="latin grid size-7 place-items-center rounded-full bg-st-secondary-c text-sm font-extrabold text-st-on">6</span>
            {t.result}
          </h2>
          {ready ? (
            <>
              <div className={`mt-3 rounded-2xl px-4 py-3 ${profit >= 0 ? "bg-st-secondary-c text-st-on" : "bg-[#ffdad6] text-st-error"}`}>
                <p className="text-sm font-bold ur-tight">{profit >= 0 ? t.profitDay : t.lossDay}</p>
                <p className="latin text-[2rem] font-extrabold leading-tight tracking-[-0.03em]">{rs(profit)}</p>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2">
                <Big label={t.costAnimal} value={rs(daily / milking)} />
                <Big label={t.costKg} value={rs(daily / milkKg)} />
                <Big label={t.costMan} value={rs((daily / milkKg) * manKg)} />
                <Big label={t.milkAvg} value={`${nf(milkKg / milking)} kg`} />
                <Big label={t.wandaAvg} value={`${nf(fed ? wandaKg / fed : wandaKg / milking)} kg`} />
                <Big label={t.profitAnimal} value={rs(profit / milking)} />
                <Big label={t.income} value={rs(income)} />
                <Big label={t.totalCost} value={rs(daily)} />
                <Big label={t.profitMonth} value={rs(profit * 30)} wide />
              </dl>
              {daily > 0 && (
                <div className="mt-4">
                  <p className="text-xs text-st-on-primary-c ur-tight">{t.split}</p>
                  <div className="mt-1.5 flex h-3 overflow-hidden rounded-full bg-white/10">
                    <span className="bg-st-secondary-c" style={{ width: `${(wandaCost / daily) * 100}%` }} />
                    <span className="bg-st-primary-fixed" style={{ width: `${(running / daily) * 100}%` }} />
                    <span className="bg-orange" style={{ width: `${(replace / daily) * 100}%` }} />
                  </div>
                  <ul className="mt-2 grid gap-1 text-xs ur-tight">
                    <Key dot="bg-st-secondary-c" label={t.wanda} value={`${rs(wandaCost)} · ${nf((wandaCost / daily) * 100, 0)}%`} />
                    <Key dot="bg-st-primary-fixed" label={t.running} value={`${rs(running)} · ${nf((running / daily) * 100, 0)}%`} />
                    <Key dot="bg-orange" label={t.replace} value={`${rs(replace)} · ${nf((replace / daily) * 100, 0)}%`} />
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="mt-3 rounded-2xl bg-white/10 p-4">
              <p className="text-sm font-bold ur-tight">{t.need}</p>
              <ul className="mt-2 grid list-disc gap-1 ps-5 text-sm text-st-on-primary-c ur-tight">
                {[...new Set(missing)].map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          {warn.length > 0 && (
            <ul className="mt-3 grid gap-1.5">
              {warn.map((w) => (
                <li key={w} className="rounded-xl bg-st-secondary-fixed px-3 py-2 text-xs font-semibold text-st-secondary ur-tight">
                  {w}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-3 grid gap-2">
          {ready && (
            <a
              href={whatsappLink(message, wa)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-st-secondary-c font-bold text-st-on hover:brightness-95"
            >
              <WhatsAppIcon className="size-5" />
              {t.share}
            </a>
          )}
          <Link
            href={`/${lang}/lab-report`}
            className="flex h-12 items-center justify-center rounded-full border-[1.5px] border-st-primary font-bold text-st-primary hover:bg-st-primary-fixed ur-tight"
          >
            {t.lab}
          </Link>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(t.resetAsk)) save(fresh());
            }}
            className="h-11 rounded-full text-sm font-semibold text-st-variant hover:bg-white ur-tight"
          >
            {t.reset}
          </button>
          <p className="text-center text-xs text-st-variant ur-tight">{t.saved}</p>
        </div>
      </aside>
    </div>
  );
}

// ---------- small parts ----------

function Card({ n, title, lead, children }: { n: number; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[1.5rem] bg-white p-4 shadow-[0_8px_30px_-16px_rgba(17,28,45,0.2)] sm:p-6">
      <h2 className="flex items-center gap-2.5 text-lg font-bold text-st-on [html[lang=ur]_&]:leading-[1.9]">
        <span className="latin grid size-7 shrink-0 place-items-center rounded-full bg-st-primary text-sm font-extrabold text-white">{n}</span>
        {title}
      </h2>
      {lead && <p className="mb-1 text-sm text-st-variant ur-tight">{lead}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Err({ text }: { text: string }) {
  return (
    <p role="alert" className="mt-1 text-xs font-semibold text-st-error ur-tight">
      {text}
    </p>
  );
}

const box = (error?: string, small?: boolean) =>
  `latin w-full min-w-0 rounded-xl border bg-white px-3 font-semibold text-st-on placeholder:font-normal placeholder:text-st-outline focus:outline-none focus:ring-2 ${
    small ? "h-11 text-base" : "h-12 text-lg"
  } ${error ? "border-st-error focus:ring-st-error" : "border-st-outline-v focus:border-st-primary focus:ring-st-primary"}`;

function Num({
  label,
  value,
  onChange,
  error,
  whole = false,
  required = false,
  small = false,
  prefix,
  onBlur,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  error?: string;
  whole?: boolean;
  required?: boolean;
  small?: boolean;
  prefix?: string;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block truncate text-xs font-semibold text-st-variant ur-tight">
        {label}
        {required && <span className="text-st-error"> *</span>}
      </label>
      <div className="relative mt-1">
        {prefix && <span className="latin pointer-events-none absolute inset-y-0 start-3 flex items-center text-sm text-st-outline">{prefix}</span>}
        <input
          id={id}
          inputMode={whole ? "numeric" : "decimal"}
          enterKeyHint="next"
          value={value}
          placeholder="0"
          aria-invalid={Boolean(error)}
          onChange={(e) => onChange(clean(e.target.value, whole))}
          onBlur={onBlur}
          className={`${box(error, small)} ${prefix ? "ps-9" : ""}`}
        />
      </div>
      {error && <Err text={error} />}
    </div>
  );
}

function Text({ label, value, onChange, error, small = false }: { label: string; value: string; onChange: (v: string) => void; error?: string; small?: boolean }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block truncate text-xs font-semibold text-st-variant ur-tight">
        {label}
      </label>
      <input
        id={id}
        value={value}
        maxLength={40}
        aria-invalid={Boolean(error)}
        onChange={(e) => onChange(e.target.value)}
        className={`${box(error, small)} mt-1 font-sans`}
      />
      {error && <Err text={error} />}
    </div>
  );
}

function Stepper({ label, value, onChange, error, wide = false }: { label: string; value: string; onChange: (v: string) => void; error?: string; wide?: boolean }) {
  const id = useId();
  const n = val(value);
  const step = (d: number) => onChange(String(Math.max(0, Math.round(n + d))));
  const btn = "grid h-11 w-10 shrink-0 place-items-center rounded-xl bg-st-primary-fixed text-xl font-bold text-st-primary active:scale-95";
  return (
    <div className={`min-w-0 ${wide ? "max-w-[15rem]" : ""}`}>
      <label htmlFor={id} className="block truncate text-xs font-semibold text-st-variant ur-tight">
        {label}
      </label>
      <div className="mt-1 flex items-center gap-1" dir="ltr">
        <button type="button" onClick={() => step(-1)} aria-label="−1" className={btn}>
          −
        </button>
        <input
          id={id}
          inputMode="numeric"
          value={value}
          placeholder="0"
          aria-invalid={Boolean(error)}
          onChange={(e) => onChange(clean(e.target.value, true))}
          className={`${box(error, true)} px-1 text-center`}
        />
        <button type="button" onClick={() => step(1)} aria-label="+1" className={btn}>
          +
        </button>
      </div>
      {error && <Err text={error} />}
    </div>
  );
}

function Toggle<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex h-11 rounded-full bg-st-low p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full px-3 text-xs font-bold transition-colors ur-tight ${value === o.value ? "bg-st-primary text-white" : "text-st-variant"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function AddSelect({
  label,
  pick,
  own,
  lang,
  options,
  onPick,
}: {
  label: string;
  pick: string;
  own: string;
  lang: PublicLang;
  options: { id: string; cat?: string; name: Record<PublicLang, string> }[];
  onPick: (id: string) => void;
}) {
  const id = useId();
  return (
    <div className="mt-2">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value="x"
        onChange={(e) => {
          if (e.target.value === "x") return;
          onPick(e.target.value === "own" ? "" : e.target.value);
        }}
        className="h-11 w-full rounded-xl border-[1.5px] border-dashed border-st-primary bg-white px-3 text-sm font-bold text-st-primary focus:outline-none focus:ring-2 focus:ring-st-primary"
      >
        <option value="x">{label}</option>
        {FEED_GROUPS.filter((g) => g.id !== "farm").map((g) => {
          const list = options.filter((f) => (f.cat ?? "grains") === g.id);
          return (
            list.length > 0 && (
              <optgroup key={g.id} label={g[lang]}>
                {list.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name[lang]}
                  </option>
                ))}
              </optgroup>
            )
          );
        })}
        <option value="own">{own}</option>
      </select>
      <span className="sr-only">{pick}</span>
    </div>
  );
}

function Pill({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-3 flex items-center justify-between rounded-xl bg-st-primary-fixed px-3 py-2 text-sm text-st-primary ur-tight">
      <span>{label}</span>
      <b className="latin text-base">{value}</b>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse rounded-lg bg-white px-1 py-1.5">
      <dt className="text-[11px] text-st-variant ur-tight">{label}</dt>
      <dd className="latin text-sm font-extrabold text-st-on">{value}</dd>
    </div>
  );
}

function Big({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`flex flex-col-reverse rounded-xl border border-white/15 bg-white/[0.07] px-3 py-2 ${wide ? "col-span-2" : ""}`}>
      <dt className="text-xs text-st-on-primary-c ur-tight">{label}</dt>
      <dd className="latin text-lg font-extrabold tracking-[-0.02em]">{value}</dd>
    </div>
  );
}

function Key({ dot, label, value }: { dot: string; label: string; value: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={`size-2.5 shrink-0 rounded-full ${dot}`} />
      <span className="flex-1">{label}</span>
      <span className="latin font-semibold">{value}</span>
    </li>
  );
}
