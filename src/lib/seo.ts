import type { Metadata } from "next";
import type { Lang, Product, Settings } from "./site";

// Configurable via NEXT_PUBLIC_SITE_URL so switching to your purchased custom
// domain only requires updating one env variable. Until then it falls back to
// the live Vercel address (sadairiesandfeed.com does not answer yet, and
// canonical links / sitemap must never point search engines at a dead site).
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sa-webapp-tau.vercel.app"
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

export function buildOrganizationJsonLd(lang: Lang, settings: Settings, products: Product[]) {
  const isUr = lang === "ur";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "SA Dairies & Feeds",
        alternateName: ["SA Dairies", "ایس اے ڈیریز اینڈ فیڈز"],
        url: SITE_URL,
        logo: `${SITE_URL}/brand/logo-full.png`,
        telephone: settings.phoneTel,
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
      {
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/#localbusiness`,
        name: "SA Dairies & Feeds",
        image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
        url: `${SITE_URL}/${lang}`,
        telephone: settings.phoneTel,
        priceRange: "PKR",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Karachi",
          addressRegion: "Sindh",
          addressCountry: "PK",
          ...(settings.address[lang] ? { streetAddress: settings.address[lang] } : {}),
        },
        areaServed: [
          { "@type": "City", name: "Karachi" },
          { "@type": "Country", name: "Pakistan" },
        ],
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
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "SA Dairies & Feeds",
        inLanguage: ["ur-PK", "en-PK"],
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/${lang}/#faq`,
        mainEntity: isUr
          ? [
              {
                "@type": "Question",
                name: "ایس اے ڈیریز اینڈ فیڈز کون سی مصنوعات فراہم کرتا ہے؟",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "ایس اے ڈیریز اینڈ فیڈز کراچی، پاکستان میں گائے اور بھینسوں کے لیے ایس اے ڈیری فیڈ (40 کلو بوری)، فیٹی فیٹ (40 کلو بوری) اور فارم کے فرش کے لیے ربڑ کاؤ میٹ فراہم کرتا ہے۔",
                },
              },
              {
                "@type": "Question",
                name: "فیڈ کا آرڈر کیسے دیا جا سکتا ہے؟",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: `آپ براہ راست ویب سائٹ پر آرڈر پیج سے یا واٹس ایپ اور فون (${settings.phoneDisplay}) کے ذریعے آرڈر کر سکتے ہیں۔`,
                },
              },
              {
                "@type": "Question",
                name: "کیا ویب سائٹ پر ڈیری فارمرز کے لیے مفت ٹولز موجود ہیں؟",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "جی ہاں، فیڈ بیلنسنگ، باڑے کا حساب، دودھ کی آمدنی، نفع نقصان، کاؤ میٹ کا حساب اور بل میکر مفت دستیاب ہیں۔",
                },
              },
            ]
          : [
              {
                "@type": "Question",
                name: "What products does SA Dairies & Feeds supply?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "SA Dairies & Feeds supplies SA Dairy Feed (40 kg bags for milk yield), Fatty Fat (40 kg bags for weight and meat gain), and heavy-duty rubber Cow Mats (44–46 mm, 6.5 × 4 ft) in Karachi, Pakistan.",
                },
              },
              {
                "@type": "Question",
                name: "How can dairy farmers order feed from SA Dairies & Feeds?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: `Farmers can order directly online via the Order page or via WhatsApp and phone at ${settings.phoneDisplay}.`,
                },
              },
              {
                "@type": "Question",
                name: "Does SA Dairies & Feeds offer free dairy farming calculators?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes, free bilingual (Urdu and English) tools are available for feed ration balancing, dairy farm cost tracking, milk income, profit calculation, cow mat sizing, and printable bills.",
                },
              },
            ],
      },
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
