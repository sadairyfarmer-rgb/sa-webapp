// Formulas for the calf starter and Qurbani animal tools, as agreed with the
// owner (Dec 2026). Change numbers here only with the owner's say-so.

/* ---------------- Calf starter (birth to 4 months) ---------------- */

export const CALF = {
  /** milk a day = 10% of body weight (litres), weeks 1–8 */
  milkShare: 0.1,
  weanWeek: 8,
  /** starter kg/day by week (free choice) until weaning */
  starterByWeek: [
    { upTo: 2, kg: 0.1 },
    { upTo: 4, kg: 0.3 },
    { upTo: 6, kg: 0.6 },
    { upTo: 8, kg: 1.0 },
  ],
  /** wean when the calf eats this much starter for 3 days in a row */
  weanKg: 1.0,
  /** after weaning: starter = 2% of body weight, plus good fodder free choice */
  afterShare: 0.02,
  lastWeek: 17, // about 4 months
  /** starter quality: lab values of the mix, % of dry matter */
  quality: { cp: [18, 20], tdn: [75, 80], ndf: [15, 25], fat: [3, 5] } as Record<"cp" | "tdn" | "ndf" | "fat", [number, number]>,
};

export type CalfPlan = { milkL: number; starterKg: number; weaned: boolean; tooOld: boolean };

export function calfPlan(week: number, bw: number): CalfPlan {
  const w = Math.max(1, Math.ceil(week || 1));
  if (w <= CALF.weanWeek) {
    const step = CALF.starterByWeek.find((s) => w <= s.upTo) ?? CALF.starterByWeek[CALF.starterByWeek.length - 1];
    return { milkL: CALF.milkShare * bw, starterKg: step.kg, weaned: false, tooOld: false };
  }
  return { milkL: 0, starterKg: CALF.afterShare * bw, weaned: true, tooOld: w > CALF.lastWeek };
}

/* ---------------- Qurbani animal, desi, above 150 kg (NRC 2000 beef) ---------------- */

export const QURBANI = {
  minWeight: 150,
  /** desi bulls realistically gain 0.5–1.0 kg/day; warn above */
  gainWarn: 1.0,
  dmShare: 0.025, // dry matter = 2.5% of body weight
  /** protein % of dry matter: 14% below 250 kg, 12% from 250 kg */
  cpLight: 14,
  cpHeavy: 12,
  cpSwitchKg: 250,
  /** wanda (concentrate) 1.0–1.5% of body weight, as fed */
  wandaShare: [0.01, 0.015] as [number, number],
};

/** NRC 2000 diet NEm and NEg (Mcal/kg DM) from ME (Mcal/kg DM). */
const neM = (me: number) => 1.37 * me - 0.138 * me ** 2 + 0.0105 * me ** 3 - 1.12;
const neG = (me: number) => 1.42 * me - 0.174 * me ** 2 + 0.0122 * me ** 3 - 1.65;

export type QurbaniNeed = {
  gain: number; // kg/day needed
  dmi: number; // kg DM/day
  nemReq: number; // Mcal/day
  negReq: number; // Mcal/day
  me: number | null; // ration ME, Mcal/kg DM (null = cannot be reached with this intake)
  meKcal: number | null;
  tdn: number | null; // %
  meDay: number | null; // Mcal/day
  cpPct: number;
  cpKg: number;
  wandaKg: [number, number];
};

export function qurbaniNeed({ bw, target, days }: { bw: number; target: number; days: number }): QurbaniNeed {
  const gain = days > 0 && target > bw ? (target - bw) / days : 0;
  const dmi = QURBANI.dmShare * bw;
  const sbw = 0.96 * bw;
  const w75 = Math.pow(sbw, 0.75);
  const nemReq = 0.077 * w75;
  const negReq = gain > 0 ? 0.0635 * w75 * Math.pow(0.96 * gain, 1.097) : 0;

  // The ration's ME must let this much dry matter cover maintenance and gain:
  // NEm_req / NEm(ME) + NEg_req / NEg(ME) = DMI. Feed needed falls as ME rises,
  // so bisect between a poor and a very rich ration.
  const feedNeeded = (me: number) => nemReq / neM(me) + (negReq > 0 ? negReq / neG(me) : 0);
  let me: number | null = null;
  const lo0 = 1.9, hi0 = 3.3; // TDN about 53% to 91%
  if (dmi > 0 && feedNeeded(hi0) <= dmi) {
    let lo = lo0, hi = hi0;
    if (feedNeeded(lo) <= dmi) me = lo;
    else {
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (feedNeeded(mid) > dmi) lo = mid;
        else hi = mid;
      }
      me = hi;
    }
  }
  // TDN from ME: DE = ME ÷ 0.82, TDN (kg) = DE ÷ 4.409.
  const tdn = me === null ? null : (me / 0.82 / 4.409) * 100;
  const cpPct = bw < QURBANI.cpSwitchKg ? QURBANI.cpLight : QURBANI.cpHeavy;
  return {
    gain,
    dmi,
    nemReq,
    negReq,
    me,
    meKcal: me === null ? null : Math.round(me * 1000),
    tdn,
    meDay: me === null ? null : me * dmi,
    cpPct,
    cpKg: (cpPct / 100) * dmi,
    wandaKg: [QURBANI.wandaShare[0] * bw, QURBANI.wandaShare[1] * bw],
  };
}
