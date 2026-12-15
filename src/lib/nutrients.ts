import type { Lang } from "./site";

// The values farmers check when balancing feed, in Saqib Fooders' order and
// with his names. ME in kcal/kg; the rest in %.
export const NUTRIENTS = [
  { k: "ME", en: "Metabolizable Energy", ur: "قابلِ استعمال توانائی", unit: "kcal/kg" },
  { k: "Fat", en: "Crude Fat", ur: "چکنائی", unit: "%" },
  { k: "CF", en: "Crude Fibre", ur: "خام ریشہ", unit: "%" },
  { k: "CP", en: "Crude Protein", ur: "خام پروٹین", unit: "%" },
  { k: "DM", en: "Dry Matter", ur: "خشک مادہ", unit: "%" },
  { k: "ADF", en: "Acid Detergent Fibre", ur: "تیزابی محلول میں غیر حل پذیر ریشہ", unit: "%" },
  { k: "NDF", en: "Neutral Detergent Fibre", ur: "غیر جانبدار محلول میں غیر حل پذیر ریشہ", unit: "%" },
  { k: "TDN", en: "Total Digestible Nutrients", ur: "مجموعی قابلِ ہضم غذائی اجزاء", unit: "%" },
] as const satisfies readonly ({ k: string; unit: string } & Record<Lang, string>)[];

export type NutrientKey = (typeof NUTRIENTS)[number]["k"];

/** ME in kcal per kg from TDN %: DE = 0.04409 × TDN Mcal, ME = 0.82 × DE. */
export const meKcal = (tdn: number) => Math.round(tdn * 0.04409 * 0.82 * 1000);
