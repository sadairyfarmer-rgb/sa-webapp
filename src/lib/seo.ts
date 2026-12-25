import type { Metadata } from "next";
import type { Lang, Product, Settings } from "./site";
import { ADDRESS, GOOGLE_MAPS, GOOGLE_NAME, POSTAL_ADDRESS } from "./business";

// The main domain. bhainscolony.com and cattlecolony.com redirect here (set in
// Vercel → Domains), so canonical links, the sitemap and structured data all
// name sadairies.com. NEXT_PUBLIC_SITE_URL can override it.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sadairies.com"
).replace(/\/+$/, "");

// Photos uploaded on /admin are full Supabase links; built-in ones are paths.
const absoluteUrl = (src: string) => (/^https?:\/\//i.test(src) ? src : `${SITE_URL}${src.startsWith("/") ? "" : "/"}${src}`);

export const DEFAULT_OG_IMAGE = "/brand/poster-dairy-feed.webp";

export function pageAlternates(lang: Lang, path = ""): Metadata["alternates"] {
  const clean = path ? (path.startsWith("/") ? path : `/${path}`) : "";
  return {
    canonical: `/${lang}${clean}`,
    languages: {
      ur: `/ur${clean}`,
      en: `/en${clean}`,
      "x-default": `/ur${clean}`,
    },
  };
}

// Search titles and descriptions with the local names people search for
// (Bhains Colony / Cattle Colony, Karachi). The page headings stay as they are.
export const SEO_TEXT: Record<Lang, { homeTitle: string; homeDesc: string; keywords: string[]; ratesTitle: string; ratesDesc: string; orderTitle: string; orderDesc: string; toolsTitle: string; toolsDesc: string; productTail: string }> = {
  ur: {
    homeTitle: "ایس اے ڈیریز اینڈ فیڈز — بھینس کالونی کراچی میں ڈیری فیڈ",
    homeDesc:
      "بھینس کالونی (کیٹل کالونی)، بن قاسم ٹاؤن کراچی سے ایس اے ڈیری فیڈ، فیٹی فیٹ اور ربڑ کاؤ میٹ۔ آج کے ریٹ دیکھیں اور واٹس ایپ پر آرڈر کریں، کراچی بھر میں ڈیلیوری۔",
    keywords: [
      "ایس اے ڈیریز اینڈ فیڈز",
      "بھینس کالونی فیڈ",
      "کیٹل کالونی کراچی",
      "ڈیری فیڈ کراچی",
      "ونڈا ریٹ",
      "پالا",
      "کاؤ میٹ",
      "فیٹی فیٹ",
      "دودھ بڑھانے والی خوراک",
      "ڈیری فارمنگ پاکستان",
    ],
    ratesTitle: "آج کا فیڈ ریٹ، بھینس کالونی کراچی",
    ratesDesc: "ایس اے ڈیری فیڈ، فیٹی فیٹ اور کاؤ میٹ کے تازہ ریٹ، بھینس کالونی (کیٹل کالونی) کراچی۔ ریٹ روزانہ بدل سکتے ہیں، آرڈر سے پہلے واٹس ایپ پر تصدیق کریں۔",
    orderTitle: "فیڈ کا آرڈر، کراچی بھر میں ڈیلیوری",
    orderDesc: "تعداد چنیں، نام اور علاقہ لکھیں اور آرڈر واٹس ایپ پر بھیجیں۔ بھینس کالونی، کیٹل کالونی اور کراچی بھر کے باڑوں تک ڈیلیوری۔",
    toolsTitle: "ڈیری فارم ٹولز: فیڈ بیلنسنگ اور نفع نقصان",
    toolsDesc: "گائے اور بھینس کے لیے مفت فیڈ بیلنسنگ، نفع نقصان، فیڈ اور کاؤ میٹ کا حساب اور بل میکر، اردو اور انگریزی میں۔",
    productTail: "بھینس کالونی کراچی سے، کراچی بھر میں ڈیلیوری۔",
  },
  en: {
    homeTitle: "SA Dairies & Feeds — Dairy feed in Bhains Colony, Karachi",
    homeDesc:
      "SA Dairy Feed, Fatty Fat and rubber Cow Mats from Bhains Colony (Cattle Colony), Bin Qasim Town, Karachi. See today's rates and order on WhatsApp, with delivery across Karachi.",
    keywords: [
      "SA Dairies & Feeds",
      "Bhains Colony feed",
      "Cattle Colony Karachi",
      "dairy feed Karachi",
      "cattle feed Karachi",
      "wanda rate Karachi",
      "buffalo feed Pakistan",
      "cow mat Karachi",
      "fatty fat",
      "dairy farm feed balancer",
    ],
    ratesTitle: "Today's feed rates, Bhains Colony Karachi",
    ratesDesc: "Latest rates for SA Dairy Feed, Fatty Fat and Cow Mats in Bhains Colony (Cattle Colony), Karachi. Rates can change daily; confirm on WhatsApp before ordering.",
    orderTitle: "Order dairy feed, delivery across Karachi",
    orderDesc: "Pick quantities, add your name and area, and send the order on WhatsApp. Delivery to barras in Bhains Colony, Cattle Colony and across Karachi.",
    toolsTitle: "Dairy farm tools: feed balancing and profit",
    toolsDesc: "Free feed balancing for cows and buffaloes, profit, feed and cow mat calculators and a bill maker, in Urdu and English.",
    productTail: "From Bhains Colony, Karachi, with delivery across Karachi.",
  },
};

/** Local questions, shown on the Bhains Colony page and given to Google and AI search. */
export function localFaq(lang: Lang, settings: Settings): { q: string; a: string }[] {
  const phone = settings.phoneDisplay;
  return lang === "ur"
    ? [
        {
          q: "ایس اے ڈیریز اینڈ فیڈز کہاں ہے؟",
          a: `ہمارا پتہ ${ADDRESS.ur} ہے۔ گوگل میپس پر "${GOOGLE_NAME}" تلاش کریں یا ویب سائٹ پر راستے کا لنک کھولیں۔`,
        },
        {
          q: "کیا آپ بھینس کالونی اور کراچی کے دوسرے علاقوں میں فیڈ پہنچاتے ہیں؟",
          a: `جی ہاں، ہم بھینس کالونی (کیٹل کالونی) اور کراچی بھر کے باڑوں تک فیڈ پہنچاتے ہیں۔ اپنا علاقہ اور تعداد واٹس ایپ (${phone}) پر بتائیں۔`,
        },
        {
          q: "آج کا فیڈ ریٹ کیا ہے؟",
          a: `تازہ ریٹ ویب سائٹ کے ریٹ لسٹ پیج پر ہیں۔ ریٹ روزانہ بدل سکتے ہیں، اس لیے آرڈر سے پہلے واٹس ایپ یا کال (${phone}) پر تصدیق کریں۔`,
        },
        {
          q: "ایس اے ڈیریز اینڈ فیڈز کون سی مصنوعات فراہم کرتا ہے؟",
          a: "گائے اور بھینس کا دودھ بڑھانے کے لیے ایس اے ڈیری فیڈ (40 کلو بوری)، وزن بڑھانے کے لیے فیٹی فیٹ (40 کلو بوری) اور باڑے کے فرش کے لیے ربڑ کاؤ میٹ۔",
        },
        {
          q: "فیڈ کا آرڈر کیسے دیا جا سکتا ہے؟",
          a: `ویب سائٹ کے آرڈر پیج سے، یا واٹس ایپ اور فون (${phone}) پر۔`,
        },
        {
          q: "کیا ویب سائٹ پر ڈیری فارمرز کے لیے مفت ٹولز موجود ہیں؟",
          a: "جی ہاں: فیڈ بیلنسنگ، باڑے کا حساب، نفع نقصان، فیڈ اور کاؤ میٹ کا حساب اور بل میکر، سب مفت۔",
        },
      ]
    : [
        {
          q: "Where is SA Dairies & Feeds?",
          a: `We are at ${ADDRESS.en}. Search for "${GOOGLE_NAME}" on Google Maps or open the directions link on the website.`,
        },
        {
          q: "Do you deliver feed in Bhains Colony and other parts of Karachi?",
          a: `Yes, we deliver to dairy barras in Bhains Colony (Cattle Colony) and across Karachi. Send your area and quantity on WhatsApp (${phone}).`,
        },
        {
          q: "What is today's feed rate?",
          a: `Current rates are on the website's rate list. Rates can change daily, so confirm on WhatsApp or by phone (${phone}) before ordering.`,
        },
        {
          q: "What products does SA Dairies & Feeds supply?",
          a: "SA Dairy Feed (40 kg bag) to raise milk yield in cows and buffaloes, Fatty Fat (40 kg bag) for weight gain, and rubber Cow Mats for the barn floor.",
        },
        {
          q: "How can I order feed?",
          a: `On the website's Order page, or on WhatsApp and phone at ${phone}.`,
        },
        {
          q: "Are there free tools for dairy farmers on the website?",
          a: "Yes: feed balancing, farm feed and cost, profit, feed and cow mat calculators, and a bill maker, all free in Urdu and English.",
        },
      ];
}

/** The LocalBusiness record, shared by the home page and the Bhains Colony page. */
export function localBusinessJsonLd(lang: Lang, settings: Settings, products: Product[] = []) {
  return {
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#localbusiness`,
    name: "SA Dairies & Feeds",
    alternateName: [GOOGLE_NAME, "SA Dairies", "ایس اے ڈیریز اینڈ فیڈز"],
    description: SEO_TEXT[lang].homeDesc,
    image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
    logo: `${SITE_URL}/brand/logo-full.png`,
    url: `${SITE_URL}/${lang}`,
    telephone: settings.phoneTel,
    priceRange: "PKR",
    currenciesAccepted: "PKR",
    // The admin address, when set, is shown as text; the built-in one is split up for Google.
    address: settings.address.en
      ? { ...POSTAL_ADDRESS, streetAddress: settings.address.en }
      : POSTAL_ADDRESS,
    hasMap: GOOGLE_MAPS,
    sameAs: [GOOGLE_MAPS],
    areaServed: [
      { "@type": "Place", name: "Bhains Colony (Cattle Colony), Karachi" },
      { "@type": "City", name: "Karachi" },
      { "@type": "Country", name: "Pakistan" },
    ],
    knowsAbout: ["Dairy cattle feed", "Buffalo feed", "Wanda", "Feed balancing", "Cow mats"],
    parentOrganization: { "@id": `${SITE_URL}/#organization` },
    ...(products.length
      ? {
          makesOffer: products.map((p) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Product",
              name: p.name[lang],
              description: p.description[lang],
              url: `${SITE_URL}/${lang}/products/${p.id}`,
            },
            price: p.price,
            priceCurrency: "PKR",
            availability: "https://schema.org/InStock",
          })),
        }
      : {}),
  };
}

export function faqJsonLd(lang: Lang, settings: Settings, path = "") {
  return {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/${lang}${path}#faq`,
    mainEntity: localFaq(lang, settings).map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function buildOrganizationJsonLd(lang: Lang, settings: Settings, products: Product[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "SA Dairies & Feeds",
        alternateName: [GOOGLE_NAME, "SA Dairies", "ایس اے ڈیریز اینڈ فیڈز"],
        url: SITE_URL,
        logo: `${SITE_URL}/brand/logo-full.png`,
        telephone: settings.phoneTel,
        address: POSTAL_ADDRESS,
        sameAs: [GOOGLE_MAPS],
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: settings.phoneTel,
            contactType: "sales",
            areaServed: "PK",
            availableLanguage: ["Urdu", "English"],
          },
        ],
      },
      localBusinessJsonLd(lang, settings, products),
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "SA Dairies & Feeds",
        inLanguage: ["ur-PK", "en-PK"],
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      faqJsonLd(lang, settings),
    ],
  };
}

export function buildProductJsonLd(lang: Lang, product: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name[lang],
    description: `${product.purpose[lang]}. ${product.description[lang]}`,
    sku: product.id,
    brand: {
      "@type": "Brand",
      name: "SA Dairies & Feeds",
    },
    image: absoluteUrl(product.photo || DEFAULT_OG_IMAGE),
    url: `${SITE_URL}/${lang}/products/${product.id}`,
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/${lang}/products/${product.id}`,
      priceCurrency: "PKR",
      price: product.price,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "SA Dairies & Feeds",
      },
    },
  };
}
