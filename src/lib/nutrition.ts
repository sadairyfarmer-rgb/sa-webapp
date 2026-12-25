// Dairy ration maths (ported from abtrader.pk/balancing). Typical textbook
// estimates (NRC-style rules of thumb), good for planning; for exact rations
// use lab values and a nutritionist.
//
// Feed values: dm = % dry matter as fed; cp, tdn, ndf = % of dry matter.
// price = Rs per kg as fed (the farmer can change it in the tool).

import type { Lang } from "./site";
import { buildFeeds } from "./abtrader";
import { ABT_ITEMS, ABT_REPORTS } from "./abtrader-snapshot";

export type Feed = {
  id: string;
  name: Record<Lang, string>;
  forage?: boolean;
  /** picker group: sa, farm, pala, grains, byproducts, protein, additives */
  cat?: string;
  /** crude fibre and fat %, from a lab report when there is one */
  cf?: number;
  fat?: number;
  /** acid detergent fibre %, when known */
  adf?: number;
  /** kg in one bag, as the shop sells it */
  bag?: number;
  /** SA products whose values are not published yet */
  soon?: boolean;
  dm: number;
  cp: number;
  tdn: number;
  ndf: number;
  price: number;
};

// Built-in list for when nothing live can be read: the farm forages, the
// abtrader.pk snapshot (lab values win) and the SA products. The live list
// is built the same way from abtrader.pk in catalog.ts.
export const FEEDS: Feed[] = buildFeeds(ABT_ITEMS, ABT_REPORTS);

export const feedById = (id: string) => FEEDS.find((f) => f.id === id);

/** Net energy for lactation, Mcal per kg dry matter. */
export const nel = (tdn: number) => (tdn > 0 ? Math.max(0, 0.0245 * tdn - 0.12) : 0);

export type Requirement = {
  dmi: number;
  nelReq: number;
  cpPct: number;
  cpKg: number;
  /** TDN % of dry matter the ration should reach */
  tdnPct: number;
  /** ME, kcal per kg of dry matter */
  meKcal: number;
  ndfMin: number;
  forageMin: number;
};

/** Fixed ration limits, % of dry matter, the same for cows and buffaloes. */
export const LIMITS = { ndfMin: 28, adfMin: 19, fatMax: 6 };

export type Animal = "cow" | "buffalo";
export type Group = { animal: Animal; count: number; bw: number; milk: number; fat: number };

/** TDN % from NEL Mcal per kg DM (inverse of nel()). */
const tdnFromNel = (nelPerKg: number) => (nelPerKg + 0.12) / 0.0245;
/** ME kcal per kg DM from TDN %: DE = 0.04409 × TDN Mcal, ME = 0.82 × DE. */
const meFromTdn = (tdn: number) => tdn * 0.04409 * 0.82 * 1000;

/**
 * Daily need of one animal.
 * Cow (desi / crossbred): DMI = 2.5% BW + 0.1 × milk (max 4% BW), which gives
 * 2.7% BW at 500 kg and 12 L, as in Sahiwal trials (Faisalabad 2008);
 * NRC energy (0.08 × BW^0.75 + milk × (0.3512 + 0.0962 × fat)) and CP by milk.
 * Buffalo (riverine): DMI from the Sindh 2023 Kundi trial (Biosight; 13.65 kg
 * on a normal ration at about 7.7 L), taken as a 550 kg buffalo's intake,
 * i.e. 2.48% BW scaled with weight; TDN and CP in kg from Paul, Mandal & Pathak 2002
 * (J Dairy Res 69:173): 35.3 g TDN and 5.43 g CP per kg BW^0.75, plus 406 g TDN
 * and 90.3 g CP per kg of 6% fat-corrected milk; CP at least 12% of DM.
 */
export function requirementFor({ animal, bw, milk, fat }: Omit<Group, "count">): Requirement {
  const buffalo = animal === "buffalo";
  bw = bw || (buffalo ? 550 : 500);
  milk = milk || 0;
  fat = fat || (buffalo ? 7 : 4.5);
  const w = Math.pow(bw, 0.75);
  let dmi: number, nelReq: number, cpPct: number, tdnPct: number;
  if (buffalo) {
    dmi = (13.65 / 550) * bw;
    const fcm6 = (milk * (0.4 + 0.15 * fat)) / 1.3;
    const tdnKg = 0.0353 * w + 0.406 * fcm6;
    const cpKg = 0.00543 * w + 0.0903 * fcm6;
    tdnPct = (tdnKg / dmi) * 100;
    cpPct = Math.max(12, (cpKg / dmi) * 100);
    nelReq = dmi * nel(tdnPct);
  } else {
    dmi = Math.min(0.04 * bw, 0.025 * bw + 0.1 * milk);
    nelReq = 0.08 * w + milk * (0.3512 + 0.0962 * fat);
    cpPct = milk <= 10 ? 13 : milk <= 20 ? 15 : milk <= 30 ? 16.5 : 17.5;
    tdnPct = tdnFromNel(nelReq / dmi);
  }
  return {
    dmi, nelReq, cpPct, tdnPct,
    cpKg: (cpPct / 100) * dmi,
    meKcal: meFromTdn(tdnPct),
    ndfMin: (LIMITS.ndfMin / 100) * dmi,
    forageMin: 0.4 * dmi,
  };
}

export type HfInput = {
  bw: number;
  milk: number;
  fat: number;
  /** milk true protein % */
  protein: number;
  /** days since calving */
  dim: number;
  /** first lactation (heifer that calved once) */
  first: boolean;
  /** body condition score, 1–5 */
  bcs: number;
};

/**
 * Daily need of one Holstein Friesian (HF) cow.
 * DMI: NASEM 2021 animal-based equation (de Souza et al. 2019, J Dairy Sci
 * 102:7948): [(3.7 + 5.7P) + 0.305 × milk NEL + 0.022 × BW + (−0.689 − 1.87P) × BCS]
 * × [1 − (0.212 + 0.136P) × e^(−0.053 × DIM)], P = 1 after the first lactation.
 * Energy: NRC 2001, maintenance 0.08 × BW^0.75 and milk NEL per kg
 * 0.0929 × fat + 0.0547 × protein + 0.0395 × lactose (4.85%).
 * CP by milk: 15 / 16 / 17 / 18% (extension tables, 15–18% for high yield).
 */
export function hfRequirement({ bw, milk, fat, protein, dim, first, bcs }: HfInput): Requirement {
  bw = bw || 600;
  milk = milk || 0;
  fat = fat || 3.6;
  protein = protein || 3.2;
  bcs = bcs || 3;
  dim = Math.max(0, dim);
  const P = first ? 0 : 1;
  const milkE = milk * (0.0929 * fat + 0.0547 * protein + 0.0395 * 4.85);
  const base = 3.7 + 5.7 * P + 0.305 * milkE + 0.022 * bw + (-0.689 - 1.87 * P) * bcs;
  const lag = 1 - (0.212 + 0.136 * P) * Math.exp(-0.053 * dim);
  // Keep a floor for odd inputs (very low weight or score).
  const dmi = Math.max(0.015 * bw, base * lag);
  const nelReq = 0.08 * Math.pow(bw, 0.75) + milkE;
  const cpPct = milk <= 20 ? 15 : milk <= 30 ? 16 : milk <= 40 ? 17 : 18;
  const tdnPct = tdnFromNel(nelReq / dmi);
  return {
    dmi, nelReq, cpPct, tdnPct,
    cpKg: (cpPct / 100) * dmi,
    meKcal: meFromTdn(tdnPct),
    ndfMin: (LIMITS.ndfMin / 100) * dmi,
    forageMin: 0.4 * dmi,
  };
}

/** Need of the average animal in a herd of cows and buffaloes, plus herd totals. */
export function herdRequirement(groups: Group[]) {
  const live = groups.filter((g) => g.count > 0);
  const each = groups.map((g) => ({ ...g, req: requirementFor(g) }));
  const n = live.reduce((t, g) => t + g.count, 0);
  if (!n) {
    const req = requirementFor(groups[0] ?? { animal: "cow" as const, bw: 500, milk: 0, fat: 4.5 });
    return { req, each, count: 0, milk: 0 };
  }
  const avg = (f: (r: Requirement, g: Group) => number) =>
    each.filter((g) => g.count > 0).reduce((t, g) => t + f(g.req, g) * g.count, 0) / n;
  const dmi = avg((r) => r.dmi);
  const nelReq = avg((r) => r.nelReq);
  const cpKg = avg((r) => r.cpKg);
  const tdnPct = (avg((r) => (r.tdnPct / 100) * r.dmi) / dmi) * 100;
  const req: Requirement = {
    dmi, nelReq, cpKg, tdnPct,
    cpPct: (cpKg / dmi) * 100,
    meKcal: meFromTdn(tdnPct),
    ndfMin: (LIMITS.ndfMin / 100) * dmi,
    forageMin: 0.4 * dmi,
  };
  return { req, each, count: n, milk: avg((_, g) => g.milk) };
}

export type Row = { id: string; kg: number; dm: number; cp: number; tdn: number; ndf: number; price: number; forage?: boolean };

export function analyze(rows: Row[], req: Requirement) {
  let dmKg = 0, cpKg = 0, nelS = 0, ndfKg = 0, forKg = 0, cost = 0, asFed = 0;
  for (const r of rows) {
    const kg = r.kg || 0;
    if (!kg) continue;
    const dm = (kg * (r.dm || 0)) / 100;
    dmKg += dm;
    asFed += kg;
    cpKg += (dm * (r.cp || 0)) / 100;
    ndfKg += (dm * (r.ndf || 0)) / 100;
    nelS += dm * nel(r.tdn || 0);
    if (r.forage) forKg += dm;
    cost += kg * (r.price || 0);
  }
  return {
    asFed, dmKg, cpKg, nelS, ndfKg, forKg, cost,
    cpPct: dmKg ? (cpKg / dmKg) * 100 : 0,
    ndfPct: dmKg ? (ndfKg / dmKg) * 100 : 0,
    forPct: dmKg ? (forKg / dmKg) * 100 : 0,
    dmiPct: req.dmi ? (dmKg / req.dmi) * 100 : 0,
    nelPct: req.nelReq ? (nelS / req.nelReq) * 100 : 0,
  };
}

/* ---------- least-cost optimiser: two-phase simplex (Bland's rule) ---------- */
type Constraint = { a: number[]; op: "=" | ">=" | "<="; b: number };

// minimise c·x subject to rows and x >= 0. Returns x or null.
export function simplex(c: number[], rows: Constraint[]): number[] | null {
  const n = c.length, m = rows.length, EPS = 1e-9;
  let nSlack = 0, nArt = 0;
  const R = rows.map((r) => {
    let a = r.a.slice(), b = r.b, op = r.op;
    if (b < 0) {
      a = a.map((v) => -v);
      b = -b;
      op = op === "<=" ? ">=" : op === ">=" ? "<=" : "=";
    }
    return { a, b, op };
  });
  R.forEach((r) => {
    if (r.op !== "=") nSlack++;
    if (r.op !== "<=") nArt++;
  });
  const W = n + nSlack + nArt + 1;
  const T = R.map(() => new Array<number>(W).fill(0));
  const basis = new Array<number>(m);
  let si = n, ai = n + nSlack;
  const artCols: number[] = [];
  R.forEach((r, i) => {
    r.a.forEach((v, j) => (T[i][j] = v));
    T[i][W - 1] = r.b;
    if (r.op === "<=") {
      T[i][si] = 1;
      basis[i] = si++;
    } else if (r.op === ">=") {
      T[i][si++] = -1;
      T[i][ai] = 1;
      basis[i] = ai;
      artCols.push(ai++);
    } else {
      T[i][ai] = 1;
      basis[i] = ai;
      artCols.push(ai++);
    }
  });
  const run = (obj: number[], allowed: (j: number) => boolean) => {
    for (let it = 0; it < 5000; it++) {
      let enter = -1;
      for (let j = 0; j < W - 1; j++) {
        if (!allowed(j) || basis.includes(j)) continue;
        let z = 0;
        for (let i = 0; i < m; i++) z += obj[basis[i]] * T[i][j];
        if (obj[j] - z < -EPS) {
          enter = j;
          break;
        }
      }
      if (enter < 0) return true;
      let leave = -1, best = Infinity;
      for (let i = 0; i < m; i++)
        if (T[i][enter] > EPS) {
          const q = T[i][W - 1] / T[i][enter];
          if (q < best - EPS || (Math.abs(q - best) <= EPS && leave >= 0 && basis[i] < basis[leave])) {
            best = q;
            leave = i;
          }
        }
      if (leave < 0) return false; // unbounded
      const p = T[leave][enter];
      for (let j = 0; j < W; j++) T[leave][j] /= p;
      for (let i = 0; i < m; i++)
        if (i !== leave) {
          const f = T[i][enter];
          if (Math.abs(f) > EPS) for (let j = 0; j < W; j++) T[i][j] -= f * T[leave][j];
        }
      basis[leave] = enter;
    }
    return false;
  };
  const isArt = (j: number) => j >= n + nSlack;
  if (nArt) {
    const o1 = new Array<number>(W - 1).fill(0);
    artCols.forEach((j) => (o1[j] = 1));
    run(o1, () => true);
    let infeas = 0;
    for (let i = 0; i < m; i++) if (isArt(basis[i])) infeas += T[i][W - 1];
    if (infeas > 1e-6) return null;
    // drive any remaining zero-level artificials out of the basis
    for (let i = 0; i < m; i++)
      if (isArt(basis[i])) {
        for (let j = 0; j < n + nSlack; j++)
          if (Math.abs(T[i][j]) > EPS) {
            const p = T[i][j];
            for (let k = 0; k < W; k++) T[i][k] /= p;
            for (let r = 0; r < m; r++)
              if (r !== i) {
                const f = T[r][j];
                for (let k = 0; k < W; k++) T[r][k] -= f * T[i][k];
              }
            basis[i] = j;
            break;
          }
      }
  }
  const o2 = new Array<number>(W - 1).fill(0);
  c.forEach((v, j) => (o2[j] = v));
  if (!run(o2, (j) => !isArt(j))) return null;
  const x = new Array<number>(n).fill(0);
  for (let i = 0; i < m; i++) if (basis[i] < n) x[basis[i]] = T[i][W - 1];
  return x;
}

/** Cheapest mix that meets the requirement. Returns { id: kg as fed } or null. */
// Energy may go at most this far over the need. 1.08 is where the result
// marks energy "High"; if no ration fits, the looser caps are tried in turn,
// so the finder still answers (Infinity = the old no-cap behaviour).
export const ENERGY_CAPS = [1.08, 1.15, Infinity];

export function leastCost(
  cands: Row[],
  req: Requirement,
  { maxShare = 0.3, forageMax = 0.6 } = {},
): Record<string, number> | null {
  for (const cap of ENERGY_CAPS) {
    const sol = leastCostCapped(cands, req, { maxShare, forageMax, energyMax: cap });
    if (sol) return sol;
  }
  return null;
}

function leastCostCapped(
  cands: Row[],
  req: Requirement,
  { maxShare, forageMax, energyMax }: { maxShare: number; forageMax: number; energyMax: number },
): Record<string, number> | null {
  const k = cands.filter((x) => x.dm > 0 && x.tdn > 0 && x.price > 0);
  if (!k.length) return null;
  const D = req.dmi;
  const rows: Constraint[] = [
    { a: k.map(() => 1), op: "=", b: D },
    { a: k.map((x) => nel(x.tdn)), op: ">=", b: req.nelReq },
    ...(Number.isFinite(energyMax) ? [{ a: k.map((x) => nel(x.tdn)), op: "<=" as const, b: req.nelReq * energyMax }] : []),
    { a: k.map((x) => x.cp / 100), op: ">=", b: req.cpKg },
    { a: k.map((x) => x.ndf / 100), op: ">=", b: req.ndfMin },
    { a: k.map((x) => (x.forage ? 1 : 0)), op: ">=", b: req.forageMin },
    { a: k.map((x) => (x.forage ? 1 : 0)), op: "<=", b: forageMax * D },
  ];
  k.forEach((x, i) => {
    const a = k.map(() => 0);
    a[i] = 1;
    rows.push({ a, op: "<=", b: (x.forage ? forageMax : maxShare) * D });
  });
  const sol = simplex(k.map((x) => x.price / (x.dm / 100)), rows); // Rs per kg dry matter
  if (!sol) return null;
  const out: Record<string, number> = {};
  k.forEach((x, i) => {
    if (sol[i] > 1e-4) out[x.id] = Math.round((sol[i] / (x.dm / 100)) * 10) / 10;
  });
  return out;
}
