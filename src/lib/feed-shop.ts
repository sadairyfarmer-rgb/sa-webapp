import type { PublicLang } from "./site";



// A dated cash list, separate from SA's admin prices and the per-kg calculator data.
// Update the date and rates together. A missing quote must never become a free item.
export const RATE_SOURCE = "https://abtrader.pk/rates";
export const RATE_DATE = "2026-12-21";
export const rateDate = (lang: PublicLang) => new Intl.DateTimeFormat(lang === "ur" ? "ur-PK" : lang === "ar" ? "ar-EG" : "en-GB", {
  day: "numeric", month: "long", year: "numeric", numberingSystem: "latn", timeZone: "Asia/Karachi",
}).format(new Date(RATE_DATE));

export const groups = {
  grains: { ar: "الحبوب والأعلاف", ur: "اناج اور چارہ", en: "Grain & forage" },
  bran: { ar: "النخالة والقشور", ur: "چوکر اور چورا", en: "Bran & husks" },
  feed: { ar: "أكياس العلف", ur: "پالا اور فیڈ", en: "Bagged feed" },
  meals: { ar: "الكسب", ur: "کھل اور میل", en: "Oil cakes & meals" },
  supplements: { ar: "المكملات", ur: "سپلیمنٹ", en: "Supplements" },
  mats: { ar: "الحصائر", ur: "کاؤ میٹ", en: "Cow mats" },
} as const;

export type Group = keyof typeof groups;
export const groupIds = Object.keys(groups) as Group[];
type Unit = "kg" | "piece" | 34 | 40 | 48; // a number is the weight of one bag in kg
export type ShopItem = {
  id: string;
  ur: string;
  en: string;
  ar: string;
  aliases: string;
  price: number | null;
  unit: Unit;
  group: Group;
};

const item = (group: Group, id: string, ur: string, en: string, ar: string, aliases: string, price: number | null, unit: Unit = "kg"): ShopItem =>
  ({ group, id, ur, en, ar, aliases, price, unit });

export const stock: ShopItem[] = [
  item("grains", "gandum", "گندم", "Wheat", "قمح", "gandum gandam", 160),
  item("grains", "gandum-dalya", "گندم دلیہ", "Cracked wheat", "قمح مجروش", "gandum dalya daliya", 165),
  item("grains", "makai", "مکئی", "Maize", "ذرة صفراء", "makai makki corn مکئ", 72.5),
  item("grains", "makai-dalya", "مکئی دلیہ", "Cracked maize", "ذرة مجروشة", "makai dalya daliya corn makki", 77),
  item("grains", "makai-powder", "مکئی پاؤڈر", "Ground maize", "ذرة مطحونة", "makai powder corn makki", 82),
  item("grains", "maize-gluten-30", "مکئی گلوٹن 30 فیصد", "Maize gluten 30%", "علف جلوتين الذرة 30٪", "makai corn gluten feed", 87),
  item("grains", "rice-polish", "رائس پالش", "Rice polish", "رجيع الأرز", "chawal bran پالیش چاول", 84),
  item("grains", "chuna", "چاول کا چونا", "Rice chuna", "تشونا الأرز", "chawal choona", 68),
  item("grains", "masoor", "مسور", "Red lentils", "عدس أحمر", "masoor masur مصور", null),
  item("grains", "mongi", "مونگی", "Mung beans", "فاصوليا المونج", "mongi moongi green gram مونگ", null),
  item("grains", "rhodes-grass", "روڈز گراس", "Rhodes grass", "حشيشة الرودس", "roads rod grass روڈ گراس", 35),

  item("bran", "chokar", "گندم کا چوکر", "Wheat bran", "نخالة القمح", "chokar choker", 2850, 34),
  item("bran", "macroni", "میکرونی سویاں", "Macaroni & vermicelli", "معكرونة وشعيرية", "macroni sawiyan", 90),
  item("bran", "kala-chora", "کالا چھوارہ", "Kala chuwara", "كالا تشوارا", "black gram husk churi chora chohara", 68),
  item("bran", "rang-last-chora", "رنگ کاٹ چھوارہ", "Rang kaat chuwara", "رانغ كات تشوارا", "chora chohara", 73),
  item("bran", "bahir-ghutli-chora", "بغیر گٹھلی کا چھوارہ", "Pitted chuwara", "تشوارا منزوع النوى", "bagair ghutli ka chuwara بغیر گھٹلی chora chohara", 80),
  item("bran", "chana-atti", "چنا آٹی", "Chickpea flour", "دقيق الحمص", "chana atti", 120),
  item("bran", "mattar-atti", "مٹر آٹی", "Pea flour", "دقيق البازلاء", "mattar atti matar", 96),
  item("bran", "mash-kutta", "ماش کٹا", "Broken black gram", "مجروش الماش الأسود", "mash kutta katta", null),
  item("bran", "moth-kutta", "موٹھ کٹا", "Broken moth bean", "مجروش فول الموث", "moth kutta katta", null),
  item("bran", "masoor-kutta", "مسور کٹا", "Broken red lentils", "مجروش العدس الأحمر", "masoor kutta katta مصور", 105),
  item("bran", "mong-kutta", "مونگ کٹا", "Broken mung beans", "مجروش المونج", "mong moong kutta katta", 105),
  item("bran", "soybean-chilka", "سویابین کا چھلکا", "Soybean hulls", "قشور فول الصويا", "soya bean chilka سویا بین", 84),
  item("bran", "mattar-chilka", "مٹر کا چھلکا", "Pea hulls", "قشور البازلاء", "mattar chilka matar", 82),

  item("feed", "sa-feed", "ایس اے پالا", "SA Pala", "علف إس إيه بالا", "sa feed dairy wanda ونڈا", 3800, 40),
  item("feed", "ndf-pala", "این ڈی ایف پالا", "NDF Pala", "علف إن دي إف بالا", "feed wanda ونڈا", 4400, 48),
  item("feed", "hdf-pala", "ایچ ڈی ایف پالا", "HDF Pala", "علف إتش دي إف بالا", "feed wanda ونڈا", null, 48),
  item("feed", "pdf-pala", "پی ڈی ایف پالا", "PDF Pala", "علف بي دي إف بالا", "feed wanda ونڈا", null, 48),
  item("feed", "fazlani-atti", "فضلانی آٹی", "Fazlani Atti", "دقيق فضلاني العلفي", "feed meal", 3350, 40),
  item("feed", "master-feed", "ماسٹر فیڈ", "Master Feed", "علف ماستر", "wanda ونڈا", 3800, 40),

  item("meals", "soybean-meal", "سویابین میل", "Soybean meal", "كسب فول الصويا", "soya bean سویا بین", 200),
  item("meals", "canola-meal", "کینولا میل", "Canola meal", "كسب الكانولا", "kanola", 130),
  item("meals", "sarso-meal", "سرسوں میل", "Mustard meal", "كسب الخردل", "sarso sarson", 110),
  item("meals", "sarso-khal", "سرسوں کی کھل", "Mustard oil cake", "كُسب الخردل المعصور", "sarso sarson khal", 97.5),
  item("meals", "sarso-cutter", "سرسوں کٹر", "Ground mustard", "مسحوق الخردل", "sarso sarson cutter powder", 100),
  item("meals", "banola-khal", "بنولہ کھل", "Cottonseed cake", "كسب بذور القطن", "banola binola khal بنولا", 110),

  item("supplements", "toxin-binder", "ٹاکسن بائنڈر", "Toxin binder", "رابط السموم الفطرية", "mycotoxin", 320),
  item("supplements", "yeast", "خمیر (ییسٹ)", "Yeast culture", "مزرعة الخميرة العلفية", "khameer یسٹ", 1800),
  item("supplements", "dcp", "ڈی سی پی", "DCP", "فوسفات ثنائي الكالسيوم", "di calcium phosphate ڈائی کیلشیم فاسفیٹ", 208),
  item("supplements", "namak", "نمک", "Salt", "ملح", "namak", 16),
  item("supplements", "soda", "فیڈ گریڈ سوڈا", "Feed grade soda", "صودا علفية", "soda", 132),
  item("supplements", "mineral-mix", "منرل مکس", "Mineral mix", "خليط المعادن", "mineral supplement", 320),
  item("supplements", "bypass-fat-99", "بائی پاس فیٹ 99 فیصد", "Bypass fat 99%", "دهون محمية 99٪", "by pass fat", 880),
  item("supplements", "bypass-fat-84", "بائی پاس فیٹ 84 فیصد", "Bypass fat 84%", "دهون محمية 84٪", "by pass fat", 720),

  item("mats", "cow-mat", "ربڑ کاؤ میٹ", "Rubber cow mat", "حصيرة مطاطية للأبقار", "dairy mats میٹ", 5200, "piece"),
];

export function arabicFeed(id: string, fallback: string) {
  return stock.find(p => p.id === id)?.ar ?? fallback;
}

export function unitLabel({ unit }: ShopItem, lang: PublicLang) {
  if (lang === "ar") return unit === "kg" ? "كجم" : unit === "piece" ? "قطعة" : `كيس (${unit} كجم)`;
  if (unit === "kg") return lang === "ur" ? "کلو" : "kg";
  if (unit === "piece") return lang === "ur" ? "عدد" : "piece";
  return lang === "ur" ? `بوری (${unit} کلو)` : `bag (${unit} kg)`;
}

export const money = (amount: number, lang: PublicLang) => {
  const value = amount.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return lang === "ar" ? `${value} روبية` : lang === "ur" ? `${value} روپے` : `Rs ${value}`;
};

export function digits(text: string) {
  return text.replace(/[۰-۹٠-٩]/g, d => String(d.charCodeAt(0) & 15)).replace(/٫/g, ".");
}

const normalize = (s: string) => digits(s).toLowerCase().replace(/[أآإ]/g, "ا").replace(/[يى]/g, "ی").replace(/ك/g, "ک")
  .replace(/[\u064B-\u065F%\s-]/g, "");

export function matches(p: ShopItem, search: string) {
  const haystack = normalize([p.ur, p.en, p.ar, p.aliases, unitLabel(p, "ur"), unitLabel(p, "ar"), unitLabel(p, "en")].join(" "));
  return search.trim().split(/\s+/).every(word => haystack.includes(normalize(word)));
}

// The editable value stays a string so intermediate input such as "0." is possible.
// Weights allow grams. A fractional bag or mat must be corrected before checkout.
export function parseQuantity(item: ShopItem, input: string) {
  const valid = item.unit === "kg" ? /^\d{0,6}(?:\.\d{0,3})?$/ : /^\d{1,6}$/;
  const raw = digits(input.trim());
  return valid.test(raw) && Number(raw) > 0 ? Number(raw) : null;
}

export type Basket = Record<string, string>;
export function summarize(basket: Basket) {
  const lines = stock.filter(p => Object.hasOwn(basket, p.id)).map(p => {
    const quantity = parseQuantity(p, basket[p.id]);
    // Integer grams and paisa avoid floating-point discrepancies between lines and subtotal.
    const paisa = quantity === null || p.price === null ? null :
      Math.round(Math.round(quantity * 1000) * Math.round(p.price * 100) / 1000);
    return { p, quantity, paisa };
  });
  const unpriced = lines.filter(({ p }) => p.price === null).length;
  const subtotal = lines.reduce((sum, line) => sum + (line.paisa ?? 0), 0) / 100;
  const valid = lines.length > 0 && lines.every(line => line.quantity !== null);
  return { lines, unpriced, subtotal, valid };
}
