import type { PublicLang } from "./site";

// The values farmers check when balancing feed, in Saqib Fooders' order and
// with his names. ME in kcal/kg; the rest in %.
export const NUTRIENTS = [
  { k: "ME", ar: "الطاقة الممثلة", en: "Metabolizable Energy", ur: "قابلِ استعمال توانائی", unit: "kcal/kg" },
  { k: "Fat", ar: "الدهن الخام", en: "Crude Fat", ur: "چکنائی", unit: "%" },
  { k: "CF", ar: "الألياف الخام", en: "Crude Fibre", ur: "خام ریشہ", unit: "%" },
  { k: "CP", ar: "البروتين الخام", en: "Crude Protein", ur: "خام پروٹین", unit: "%" },
  { k: "DM", ar: "المادة الجافة", en: "Dry Matter", ur: "خشک مادہ", unit: "%" },
  { k: "ADF", ar: "الألياف غير الذائبة في المنظف الحمضي", en: "Acid Detergent Fibre", ur: "تیزابی محلول میں غیر حل پذیر ریشہ", unit: "%" },
  { k: "NDF", ar: "الألياف غير الذائبة في المنظف المتعادل", en: "Neutral Detergent Fibre", ur: "غیر جانبدار محلول میں غیر حل پذیر ریشہ", unit: "%" },
  { k: "TDN", ar: "مجموع العناصر الغذائية المهضومة", en: "Total Digestible Nutrients", ur: "مجموعی قابلِ ہضم غذائی اجزاء", unit: "%" },
] as const satisfies readonly ({ k: string; unit: string } & Record<PublicLang, string>)[];

export type NutrientKey = (typeof NUTRIENTS)[number]["k"];

/** ME in kcal per kg from TDN %: DE = 0.04409 × TDN Mcal, ME = 0.82 × DE. */
export const meKcal = (tdn: number) => Math.round(tdn * 0.04409 * 0.82 * 1000);
