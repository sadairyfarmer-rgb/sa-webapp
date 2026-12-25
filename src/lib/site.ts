// Single source of truth for business facts, products and UI text.
// Phase 2 moves products and rates into Supabase so the owner can edit them.

export const LANGS = ["ur", "en"] as const;
export type Lang = (typeof LANGS)[number];

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

export const BUSINESS = {
  name: "SA Dairies & Feeds",
  phoneDisplay: "0321-3751175",
  phoneTel: "+923213751175",
  whatsapp: "923213751175",
  city: { ur: "کراچی", en: "Karachi" },
};

export const PRODUCT_KINDS = ["bag", "mat", "other"] as const;
export type ProductKind = (typeof PRODUCT_KINDS)[number];
export type ProductSpec = { label: { ur: string; en: string }; value: string };

export type Product = {
  id: string;
  price: number; // PKR per unit
  unit: { ur: string; en: string };
  name: { ur: string; en: string };
  purpose: { ur: string; en: string };
  description: { ur: string; en: string };
  specs: ProductSpec[];
  kind: ProductKind;
  /** kg per unit, for the per-kg price (bags only) */
  kg?: number;
  /** real product photo (900×1024, transparent cut-out); falls back to the drawn art */
  photo?: string;
  /** campaign poster shown on the product page */
  poster?: string;
};

export function productById(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

export const PRODUCTS: Product[] = [
  {
    id: "dairy-feed",
    price: 3700,
    unit: { ur: "بوری", en: "bag" },
    name: { ur: "ایس اے ڈیری فیڈ", en: "SA Dairy Feed" },
    purpose: { ur: "دودھ میں اضافہ", en: "More milk" },
    description: {
      ur: "دودھ کی مقدار بڑھانے کے لیے تیار کردہ متوازن خوراک، روزانہ استعمال کے لیے موزوں۔",
      en: "A balanced feed made to raise milk yield, suitable for daily use.",
    },
    specs: [{ label: { ur: "وزن", en: "Weight" }, value: "40 kg" }],
    kind: "bag",
    kg: 40,
    photo: "/products/dairy-feed-cutout.webp",
    poster: "/brand/poster-dairy-feed.webp",
  },
  {
    id: "fatty-fat",
    price: 3600,
    unit: { ur: "بوری", en: "bag" },
    name: { ur: "فیٹی فیٹ", en: "Fatty Fat" },
    purpose: { ur: "وزن / گوشت میں اضافہ", en: "Weight and meat gain" },
    description: {
      ur: "مویشیوں کا وزن اور گوشت بڑھانے کے لیے خصوصی فیڈ سپلیمنٹ۔",
      en: "A special feed supplement to build weight and meat on your animals.",
    },
    specs: [{ label: { ur: "وزن", en: "Weight" }, value: "40 kg" }],
    kind: "bag",
    kg: 40,
    photo: "/products/fatty-fat-cutout.webp",
  },
  {
    id: "cow-mat",
    price: 4800,
    unit: { ur: "عدد", en: "piece" },
    name: { ur: "کاؤ میٹ", en: "Cow Mat" },
    purpose: { ur: "فارم کا فرش", en: "Barn flooring" },
    description: {
      ur: "فارم کے فرش کے لیے مضبوط اور دیرپا ربڑ میٹ، جانوروں کے آرام کے لیے بہترین۔",
      en: "A strong, long-lasting rubber mat for the barn floor, made for animal comfort.",
    },
    specs: [
      { label: { ur: "موٹائی", en: "Thickness" }, value: "44–46 mm" },
      { label: { ur: "سائز", en: "Size" }, value: "6.5 × 4 ft" },
      { label: { ur: "وزن برداشت", en: "Carries" }, value: "800 kg" },
      { label: { ur: "میٹ کا وزن", en: "Mat weight" }, value: "13–15 kg" },
    ],
    kind: "mat",
  },
];

export function formatRs(amount: number) {
  return "Rs " + amount.toLocaleString("en-PK");
}

// Site settings, edited on /admin (Settings tab) and read with the catalogue.
// Empty text means "use the built-in wording".
export type Settings = {
  phoneDisplay: string; // as shown, e.g. 0321-3751175
  phoneTel: string; // for tel: links, e.g. +923213751175
  whatsapp: string; // for wa.me links, e.g. 923213751175
  tickerTitle: { ur: string; en: string };
  tickerText: { ur: string; en: string };
  address: { ur: string; en: string };
  hours: { ur: string; en: string };
  notice: { on: boolean; text: { ur: string; en: string } };
};

export const DEFAULT_SETTINGS: Settings = {
  phoneDisplay: BUSINESS.phoneDisplay,
  phoneTel: BUSINESS.phoneTel,
  whatsapp: BUSINESS.whatsapp,
  tickerTitle: { ur: "", en: "" },
  tickerText: { ur: "", en: "" },
  address: { ur: "", en: "" },
  hours: { ur: "", en: "" },
  notice: { on: false, text: { ur: "", en: "" } },
};

/** Pakistani number as typed (0321-3751175, +92 321 3751175, 923213751175)
 *  to international digits (923213751175), or null if it does not look like one. */
export function phoneDigits(value: string): string | null {
  let d = value.replace(/\D/g, "");
  if (d.startsWith("0092")) d = d.slice(2);
  else if (d.startsWith("0")) d = "92" + d.slice(1);
  return /^92\d{9,10}$/.test(d) ? d : null;
}

export function whatsappLink(text?: string, number: string = BUSINESS.whatsapp) {
  const base = `https://wa.me/${number}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

const ur = {
  switchTo: "English",
  nav: { products: "مصنوعات", rates: "ریٹ لسٹ", contact: "رابطہ" },
  whatsappCta: "واٹس ایپ کریں",
  hero: {
    title: "ڈیری فارمنگ کا قابلِ اعتماد ساتھی",
    tagline: "معیاری فیڈ، صحت مند ریوڑ",
    lead: "SA Dairies & Feeds ڈیری فارمرز کو دودھ اور گوشت بڑھانے والی فیڈ، اور مضبوط کاؤ میٹ فراہم کرتا ہے — براہ راست واٹس ایپ پر آرڈر کریں۔",
    call: "کال کریں",
  },
  slip: {
    title: "آپ کا آرڈر",
    qty: "تعداد",
    less: "کم کریں",
    more: "زیادہ کریں",
    total: "کل اندازاً",
    empty: "تعداد بڑھا کر مال چنیں",
    name: "آپ کا نام",
    area: "علاقہ / پتہ",
    send: "واٹس ایپ پر آرڈر بھیجیں",
    note: "آج کا ریٹ اور ڈلیوری کا وقت ہم واٹس ایپ پر تصدیق کریں گے۔ ویب سائٹ پر کوئی ادائیگی نہیں لی جاتی۔",
    msgHello: "السلام علیکم، مجھے یہ آرڈر دینا ہے:",
    msgTotal: "کل اندازاً",
    msgName: "نام",
    msgArea: "علاقہ",
  },
  products: {
    title: "ہماری مصنوعات",
    lead: "دودھ بڑھانے، وزن بڑھانے اور فارم کی بہتر دیکھ بھال کے لیے۔",
    purpose: "مقصد",
    per: "فی",
    details: "تفصیل دیکھیں",
  },
  product: {
    all: "تمام مصنوعات",
    todayRate: "آج کا ریٹ",
    perKg: "فی کلو",
    total: "کل",
    order: "آرڈر کریں",
    ring: "ORDER ON WHATSAPP",
    others: "دیگر مصنوعات",
    poster: "ایس اے فیڈ کا پوسٹر",
  },
  steps: {
    title: "آرڈر کیسے کریں",
    items: [
      "مال چنیں اور تعداد لکھیں",
      "واٹس ایپ پر آرڈر بھیجیں",
      "ہم ریٹ کی تصدیق کر کے آپ کے فارم پر ڈلیوری کریں گے",
    ],
  },
  why: {
    title: "ہم پر اعتماد کیوں کریں؟",
    lead: "ہم ڈیری فارمرز کی روزمرہ ضروریات کو سمجھتے ہیں۔",
    items: [
      { t: "معیاری اجزاء", d: "ہر بوری میں متوازن اور جانچی ہوئی ترکیب۔" },
      { t: "مناسب قیمت", d: "مارکیٹ ریٹ کے مطابق شفاف قیمتیں، کوئی چھپی ہوئی لاگت نہیں۔" },
      { t: "مفت فیڈ بیلنسنگ", d: "اپنے جانوروں کا روزانہ راشن اور سستا ترین فارمولا دیکھیں۔" },
      { t: "بروقت ترسیل", d: "تیز اور قابلِ بھروسہ ڈلیوری۔" },
    ],
    // Buttons on the feed balancing card (item 3).
    balance: { pk: "پاکستانی گائے بھینس", hf: "ایچ ایف گائے" },
  },
  videos: {
    title: "فارم سے، آپ کے لیے",
    lead: "ہماری فیڈ، ہماری مل اور وہ فارم جہاں یہ استعمال ہوتی ہے۔",
    play: "ویڈیو چلائیں",
    clips: ["فیڈ کا وقت", "ہماری فیڈ مل", "ایس اے فیڈ کی کہانی", "فارمر کی زبانی", "فارم سے مل تک"],
  },
  order: {
    cta: "واٹس ایپ پر آرڈر",
    msg: "السلام علیکم، مجھے یہ چاہیے:",
  },
  toolsBand: {
    title: "حساب خود لگائیں",
    lead: "فیڈ، کاؤ میٹ، دودھ کی آمدنی اور بل — سب ایک جگہ، مفت۔",
    open: "ٹولز کھولیں",
  },
  contact: {
    title: "رابطہ کریں",
    lead: "ریٹ پوچھیں، آرڈر دیں یا مشورہ لیں — واٹس ایپ یا کال پر۔",
    phone: "فون / واٹس ایپ",
    city: "شہر",
  },
  rates: {
    title: "ریٹ لسٹ",
    lead: "ریٹ روزانہ بدل سکتے ہیں۔ آرڈر سے پہلے واٹس ایپ یا کال پر تصدیق کریں۔",
    item: "مال",
    unit: "یونٹ",
    price: "قیمت",
    share: "واٹس ایپ پر شیئر کریں",
    print: "پرنٹ کریں",
    order: "آرڈر کریں",
    shareText: "SA Dairies & Feeds — ریٹ لسٹ",
  },
  footer: { rights: "جملہ حقوق محفوظ ہیں" },
};

const en: typeof ur = {
  switchTo: "اردو",
  nav: { products: "Products", rates: "Rate list", contact: "Contact" },
  whatsappCta: "WhatsApp us",
  hero: {
    title: "Your trusted partner in dairy farming",
    tagline: "Quality Feed, Healthy Herds",
    lead: "SA Dairies & Feeds supplies dairy farmers with feed that raises milk and meat, and strong cow mats. Order directly on WhatsApp.",
    call: "Call",
  },
  slip: {
    title: "Your order",
    qty: "Quantity",
    less: "Decrease",
    more: "Increase",
    total: "Estimated total",
    empty: "Add a quantity to start your order",
    name: "Your name",
    area: "Area / address",
    send: "Send order on WhatsApp",
    note: "We confirm today's rate and delivery time on WhatsApp. No payment is taken on the website.",
    msgHello: "Assalam o Alaikum, I would like to order:",
    msgTotal: "Estimated total",
    msgName: "Name",
    msgArea: "Area",
  },
  products: {
    title: "Our products",
    lead: "For more milk, more weight and a better-kept farm.",
    purpose: "Purpose",
    per: "per",
    details: "See details",
  },
  product: {
    all: "All products",
    todayRate: "Today's rate",
    perKg: "per kg",
    total: "Total",
    order: "Order now",
    ring: "ORDER ON WHATSAPP",
    others: "Other products",
    poster: "SA Feed poster",
  },
  steps: {
    title: "How to order",
    items: [
      "Pick your items and set the quantity",
      "Send the order on WhatsApp",
      "We confirm the rate and deliver to your farm",
    ],
  },
  why: {
    title: "Why farmers trust us",
    lead: "We understand the daily needs of dairy farmers.",
    items: [
      { t: "Quality ingredients", d: "A balanced, tested mix in every bag." },
      { t: "Fair prices", d: "Transparent prices in line with the market, no hidden costs." },
      { t: "Free feed balancing", d: "See your animals' daily ration and the cheapest formula." },
      { t: "On-time delivery", d: "Fast, dependable delivery." },
    ],
    // Buttons on the feed balancing card (item 3).
    balance: { pk: "Pakistani cows & buffaloes", hf: "HF cows" },
  },
  videos: {
    title: "From the farm, for you",
    lead: "Our feed, our mill, and the farms where it does its work.",
    play: "Play video",
    clips: ["Feeding time", "At our feed mill", "The SA Feed story", "A farmer's word", "From the farm to the mill"],
  },
  order: {
    cta: "Order on WhatsApp",
    msg: "Assalam o Alaikum, I would like:",
  },
  toolsBand: {
    title: "Do the maths yourself",
    lead: "Feed, cow mats, milk income and bills — all in one place, free.",
    open: "Open the tools",
  },
  contact: {
    title: "Get in touch",
    lead: "Ask a rate, place an order or get advice, on WhatsApp or by phone.",
    phone: "Phone / WhatsApp",
    city: "City",
  },
  rates: {
    title: "Rate list",
    lead: "Rates can change daily. Please confirm on WhatsApp or by phone before ordering.",
    item: "Item",
    unit: "Unit",
    price: "Price",
    share: "Share on WhatsApp",
    print: "Print",
    order: "Order now",
    shareText: "SA Dairies & Feeds — Rate list",
  },
  footer: { rights: "All rights reserved" },
};

export const DICT: Record<Lang, typeof ur> = { ur, en };
export type Dict = typeof ur;

export function dirOf(lang: Lang) {
  return lang === "ur" ? "rtl" : "ltr";
}
