import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ChevronRight, MapPin } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getSettings } from "@/lib/catalog";
import { BUSINESS, isLang, type PublicLang } from "@/lib/site";
import { localBusinessJsonLd, pageAlternates, SITE_URL } from "@/lib/seo";
import { money, rateDate, RATE_DATE, RATE_SOURCE, stock, unitLabel } from "@/lib/feed-shop";
import Shop from "./Shop";

type Props = { params: Promise<{ lang: string }> };
const photo = "/brand/feed-shop.webp";
const text = {
  ar: {
    home: "الرئيسية", name: "متجر الأعلاف", place: "بهينس كولوني، كراتشي",
    title: "أسعار أعلاف الماشية في كراتشي والذرة والنخالة والكسب",
    description: "قارن أسعار الحبوب والنخالة والكسب والعلف المركز وحصائر الأبقار في كراتشي بالروبية الباكستانية. حدّد الكميات واطلب السعر النهائي عبر واتساب.",
    lead: "اختر الكميات وأرسل طلبك عبر واتساب. نؤكد لك السعر النهائي بالروبية الباكستانية وتكلفة التوصيل.",
    date: "أسعار نقدية", quote: "اطلب السعر", help: "أسئلة عن الطلب", source: "مصدر الأسعار",
    related: "معلومات إضافية", rates: "أسعار منتجات إس إيه", tools: "موازنة العليقة", area: "العنوان والاتجاهات",
  },
  ur: {
    home: "ہوم", name: "فیڈ اور خام مال کی دکان", place: "بھینس کالونی، کراچی",
    title: "کراچی میں مویشیوں کی فیڈ، مکئی، چوکر اور کھل کے ریٹ",
    description: "بھینس کالونی کراچی میں مکئی، چوکر، کھل، ونڈا اور کاؤ میٹ کے نقد ریٹ دیکھیں۔ مقدار چن کر ایس اے ڈیریز سے واٹس ایپ پر حتمی قیمت اور کرایہ پوچھیں۔",
    lead: "مقدار چنیں اور آرڈر واٹس ایپ پر بھیجیں۔ حتمی قیمت اور کرایہ وہیں طے ہوں گے۔",
    date: "نقد ریٹ", quote: "ریٹ پوچھیں", help: "خریداری کے بارے میں", source: "ریٹ کا حوالہ",
    related: "مزید معلومات", rates: "ایس اے کی اپنی ریٹ لسٹ", tools: "فیڈ بیلنسنگ", area: "پتہ اور راستہ",
  },
  en: {
    home: "Home", name: "Feed & farm shop", place: "Bhains Colony, Karachi",
    title: "Cattle feed prices in Karachi | Maize, bran & oil cakes",
    description: "Compare cash prices for maize, wheat bran, oil cakes, bagged feed and cow mats in Bhains Colony, Karachi. Confirm your order and delivery cost with SA Dairies on WhatsApp.",
    lead: "Choose quantities and send your order on WhatsApp. We’ll confirm the final price and delivery cost there.",
    date: "Cash rates", quote: "Ask for price", help: "Ordering questions", source: "Rate source",
    related: "More information", rates: "SA’s own rate list", tools: "Feed balancing", area: "Find our shop",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { title, description } = text[lang];
  return {
    title, description, alternates: pageAlternates(lang, "/shop"),
    openGraph: {
      type: "website", siteName: BUSINESS.name, title, description, url: `/${lang}/shop`,
      locale: lang === "ar" ? "ar_AR" : lang === "ur" ? "ur_PK" : "en_PK",
      alternateLocale: lang === "ar" ? ["ur_PK", "en_PK"] : [lang === "ur" ? "en_PK" : "ur_PK", "ar_AR"],
      images: [{ url: photo, width: 1440, height: 810, alt: text[lang].name }],
    },
    twitter: { card: "summary_large_image", title, description, images: [photo] },
  };
}

function questions(lang: PublicLang) {
  const date = rateDate(lang);
  const missing = stock.filter(p => p.price === null).map(p => p[lang]).join(lang === "en" ? ", " : "، ");
  if (lang === "ar") return [
    ["متى نُشرت الأسعار؟", `هذه أسعار AB Trader النقدية بتاريخ ${date}. قد تختلف أسعار منتجات إس إيه. نؤكد السعر النهائي والتوفر وأجرة التوصيل عبر واتساب.`],
    ["ما وزن الكيس؟", "كيس نخالة القمح 34 كجم. أكياس إس إيه بالا وفضلاني وماستر 40 كجم، وأكياس NDF وHDF وPDF تزن 48 كجم. تباع الحصائر بالقطعة وسائر الأصناف بالكيلوغرام."],
    ["هل يمكنني طلب صنف بلا سعر؟", `نعم. اختر كميته لنؤكد سعره. الأصناف التالية لا تتوفر لها أسعار في القائمة وهي ${missing}. لا يشمل المجموع التقديري أسعار هذه الأصناف أو التوصيل.`],
  ];
  return lang === "ur" ? [
    ["یہ ریٹ کس تاریخ کے ہیں؟", `یہ اے بی ٹریڈر کی ${date} کی نقد ریٹ لسٹ ہے۔ ایس اے ڈیریز کی اپنی مصنوعات کے ریٹ مختلف ہو سکتے ہیں۔ آرڈر سے پہلے ہم موجودہ قیمت، دستیابی اور آپ کے علاقے کا کرایہ واٹس ایپ پر بتائیں گے۔`],
    ["بوری اور کلو کا حساب کیسے ہوتا ہے؟", "چوکر کی بوری 34 کلو ہے۔ ایس اے پالا، فضلانی آٹی اور ماسٹر فیڈ کی بوری 40 کلو، جبکہ این ڈی ایف، ایچ ڈی ایف اور پی ڈی ایف پالا کی بوری 48 کلو ہے۔ کاؤ میٹ عدد کے حساب سے اور باقی اشیا کلو کے حساب سے چنیں۔"],
    ["جن اشیا کا ریٹ نہیں لکھا، ان کا آرڈر کیسے دوں؟", `ان اشیا کی مقدار بھی منتخب کر سکتے ہیں۔ ${missing} کے ریٹ درج نہیں ہیں۔ ان کی قیمت اور کرایہ تخمینے میں شامل نہیں ہیں۔`],
  ] : [
    ["When were these rates published?", `These are AB Trader’s cash rates dated ${date}. SA Dairies’ own product prices can differ. We confirm current prices, availability and delivery charges for your area on WhatsApp.`],
    ["What is the weight of each bag?", "Wheat bran comes in 34 kg bags. SA Pala, Fazlani Atti and Master Feed use 40 kg bags. NDF, HDF and PDF Pala use 48 kg bags. Order cow mats by the piece and everything else by the kilogram."],
    ["Can I order items without a price?", `Yes. Choose a quantity to request a quote. The list has no price for ${missing}. The estimate excludes those items and delivery.`],
  ];
}

export default async function ShopPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = text[lang];
  const faq = questions(lang);
  const settings = await getSettings();
  const page = `${SITE_URL}/${lang}/shop`;
  const business = localBusinessJsonLd(lang, settings);
  // These are dated reference prices, not guaranteed offers or stock assertions.
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      business,
      {
        "@type": "CollectionPage", "@id": page, url: page, name: t.name, description: t.description,
        inLanguage: lang === "ar" ? "ar" : lang === "ur" ? "ur-PK" : "en-PK", image: SITE_URL + photo,
        publisher: { "@id": business["@id"] }, citation: RATE_SOURCE,
        breadcrumb: { "@id": page + "#breadcrumb" },
        mainEntity: {
          "@type": "ItemList", name: `${t.date} · ${rateDate(lang)}`, numberOfItems: stock.length,
          itemListElement: stock.map((p, index) => ({
            "@type": "ListItem", position: index + 1, name: p[lang], url: page + "#" + p.id,
            description: [p.price === null ? t.quote : money(p.price, lang), unitLabel(p, lang), rateDate(lang)].join(" · "),
          })),
        },
      },
      {
        "@type": "BreadcrumbList", "@id": page + "#breadcrumb",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t.home, item: `${SITE_URL}/${lang}` },
          { "@type": "ListItem", position: 2, name: t.name, item: page },
        ],
      },
      {
        "@type": "FAQPage", "@id": page + "#faq", isPartOf: { "@id": page },
        mainEntity: faq.map(([name, answer]) => ({
          "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
  return (
    <div className="bg-cc-cream text-cc-green">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <SiteHeader lang={lang} path="/shop" />
      <main className="mx-auto max-w-[75rem] px-3 pb-14 sm:px-6">
        <nav id="breadcrumb" className="flex items-center gap-2 px-1 pb-3 pt-2 text-sm text-cc-muted">
          <Link href={`/${lang}`} className="hover:underline">{t.home}</Link>
          <ChevronRight aria-hidden size={14} className="rtl:rotate-180" />
          <span aria-current="page">{t.name}</span>
        </nav>
        <section className="relative isolate overflow-hidden rounded-[1.5rem] bg-cc-green px-5 py-6 text-white sm:px-9 sm:py-9 lg:px-12">
          <Image src={photo} alt="" priority fill sizes="(min-width: 1200px) 1152px, 100vw"
            className="object-cover object-[65%_55%] rtl:-scale-x-100" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,#0a2919f7,#0a2919cb_48%,#0a291940)] sm:bg-[linear-gradient(90deg,#092918f7,#092918cf_36%,#09291808_78%)] rtl:-scale-x-100" />
          <div className="relative">
            <p className="flex items-center gap-2 text-sm font-semibold text-cc-yellow sm:text-base">
              <MapPin aria-hidden size={18} />{t.place}
            </p>
            <h1 className="mt-2 text-[1.8rem] font-bold leading-[1.9] sm:text-[2.5rem] lg:text-5xl [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-tight [html[lang=en]_&]:tracking-tight">{t.name}</h1>
            <p className="mt-2 max-w-[24rem] text-[15px] leading-relaxed text-white/95 sm:text-base [html[lang=ur]_&]:leading-[2.25]">{t.lead}</p>
            <p className="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold">
              <CalendarDays aria-hidden size={17} className="text-cc-yellow" />
              {t.date} · <time dateTime={RATE_DATE}>{rateDate(lang)}</time> <span>· <bdi>AB Trader</bdi></span>
            </p>
          </div>
        </section>
        <Shop lang={lang} />
        <section id="faq" className="mt-10 max-w-3xl scroll-mt-24">
          <h2 className="mb-4 text-2xl font-bold">{t.help}</h2>
          {faq.map(([q, a]) => (
            <details key={q} className="border-b border-cc-line py-4">
              <summary className="cursor-pointer font-bold">{q}</summary>
              <p className="mt-2 text-cc-muted">{a}</p>
            </details>
          ))}
          <p className="mt-5 text-sm text-cc-muted">
            {t.source} · <a href={RATE_SOURCE} target="_blank" rel="noopener noreferrer" className="font-semibold underline"><bdi>AB Trader</bdi> · {rateDate(lang)}</a>
          </p>
          <nav className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold underline" aria-label={t.related}>
            <Link href={`/${lang}/rates`}>{t.rates}</Link>
            <Link href={`/${lang}/feed-balancing`}>{t.tools}</Link>
            <Link href={`/${lang}/bhains-colony`}>{t.area}</Link>
          </nav>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
