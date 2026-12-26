import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatRs, isLang, whatsappLink, type PublicLang } from "@/lib/site";
import { getCatalog } from "@/lib/catalog";
import { ADDRESS, GOOGLE_MAPS, GOOGLE_NAME } from "@/lib/business";
import { SITE_URL, faqJsonLd, localBusinessJsonLd, localFaq, pageAlternates } from "@/lib/seo";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { PhoneIcon, WhatsAppIcon } from "@/components/Icons";

// Location page for the searches people make by area: "feed in Bhains
// Colony", "Cattle Colony Karachi wanda". Address, map, today's rates,
// delivery and local questions, in Urdu and English.

const TEXT: Record<PublicLang, {
  title: string;
  metaTitle: string;
  metaDesc: string;
  lead: string;
  aboutH: string;
  about: string[];
  whereH: string;
  directions: string;
  mapTitle: string;
  ratesH: string;
  ratesNote: string;
  allRates: string;
  deliveryH: string;
  delivery: string;
  faqH: string;
  order: string;
  call: string;
  waText: string;
  home: string;
}> = {
  ur: {
    title: "بھینس کالونی اور کیٹل کالونی میں ڈیری فیڈ",
    metaTitle: "بھینس کالونی کراچی میں ڈیری فیڈ، ونڈا اور کاؤ میٹ",
    metaDesc:
      "ایس اے ڈیریز اینڈ فیڈز، بھینس کالونی (کیٹل کالونی)، بن قاسم ٹاؤن کراچی: ایس اے ڈیری فیڈ، فیٹی فیٹ اور کاؤ میٹ کے آج کے ریٹ، پتہ، گوگل میپس راستہ اور ڈیلیوری۔",
    lead: "کراچی کے ڈیری فارمنگ کے مرکز میں ہماری فیڈ، پتہ، آج کے ریٹ اور ڈیلیوری کی معلومات۔",
    aboutH: "بھینس کالونی میں ایس اے ڈیریز اینڈ فیڈز",
    about: [
      "بھینس کالونی، جسے کیٹل کالونی بھی کہتے ہیں، بن قاسم ٹاؤن کراچی میں ہے اور شہر کے دودھ کا بڑا حصہ یہیں کے باڑوں سے آتا ہے۔ ایس اے ڈیریز اینڈ فیڈز اسی کالونی میں ڈیری فیڈ تیار کرتا ہے۔",
      "ہماری ایس اے ڈیری فیڈ (40 کلو بوری) گائے اور بھینس کا دودھ بڑھانے کے لیے، فیٹی فیٹ (40 کلو بوری) وزن بڑھانے کے لیے، اور ربڑ کاؤ میٹ باڑے کے فرش پر جانوروں کے آرام کے لیے ہیں۔",
    ],
    whereH: "ہمارا پتہ",
    directions: "گوگل میپس پر راستہ دیکھیں",
    mapTitle: "گوگل میپس پر ایس اے ڈیریز اینڈ فیڈز",
    ratesH: "آج کے ریٹ",
    ratesNote: "ریٹ روزانہ بدل سکتے ہیں۔ آرڈر سے پہلے واٹس ایپ یا کال پر تصدیق کریں۔",
    allRates: "پوری ریٹ لسٹ",
    deliveryH: "ڈیلیوری",
    delivery:
      "ہم بھینس کالونی (کیٹل کالونی) کے باڑوں اور کراچی بھر میں فیڈ پہنچاتے ہیں۔ اپنا علاقہ، باڑے کا پتہ اور بوریوں کی تعداد واٹس ایپ پر بھیجیں، ہم ریٹ اور ڈیلیوری کا وقت بتا دیں گے۔",
    faqH: "عام سوالات",
    order: "واٹس ایپ پر آرڈر کریں",
    call: "کال کریں",
    waText: "السلام علیکم، میں بھینس کالونی کے صفحے سے رابطہ کر رہا ہوں۔ فیڈ کا ریٹ اور ڈیلیوری بتا دیں۔",
    home: "ہوم",
  },
  ar: {
    title: "أعلاف الأبقار في بهينس كولوني وكاتل كولوني",
    metaTitle: "أعلاف الماشية والعلف المركز وحصائر الأبقار في بهينس كولوني، كراتشي",
    metaDesc:
      "أسعار أعلاف إس إيه وفيتي فات وحصائر الأبقار في بهينس كولوني بكراتشي. تعرّف إلى موقعنا على الخريطة وخيارات التوصيل.",
    lead: "تعرف إلى منتجاتنا وأسعارنا وعنواننا وخدمة التوصيل في قلب منطقة إنتاج الألبان في كراتشي.",
    aboutH: "إس إيه للألبان والأعلاف في بهينس كولوني",
    about: [
      "تقع بهينس كولوني، المعروفة أيضًا باسم كاتل كولوني، في بلدة بن قاسم بكراتشي. تنتج مزارعها حصة كبيرة من حليب المدينة، وهنا نصنع أعلافنا.",
      "ننتج علف إس إيه للأبقار والجاموس الحلوب وعلف فيتي فات للتسمين في أكياس سعة 40 كجم. ونوفر حصائر مطاطية لراحة الحيوانات في الحظيرة.",
    ],
    whereH: "عنواننا",
    directions: "الاتجاهات على خرائط Google",
    mapTitle: "موقع إس إيه للألبان والأعلاف على الخريطة",
    ratesH: "أسعار اليوم",
    ratesNote: "قد تتغير الأسعار يوميًا. يرجى تأكيدها بالهاتف أو عبر واتساب قبل الطلب.",
    allRates: "قائمة الأسعار الكاملة",
    deliveryH: "التوصيل",
    delivery:
      "نوصّل الأعلاف إلى الحظائر في بهينس كولوني وسائر أنحاء كراتشي. أرسل لنا عبر واتساب المنطقة وعنوان الحظيرة وعدد الأكياس لنؤكد السعر وموعد التوصيل.",
    faqH: "أسئلة شائعة",
    order: "اطلب عبر واتساب",
    call: "اتصل بنا",
    waText: "السلام عليكم، أتواصل معكم من صفحة بهينس كولوني. أرجو تزويدي بسعر العلف وتفاصيل التوصيل.",
    home: "الرئيسية",
  },
  en: {
    title: "Dairy feed in Bhains Colony and Cattle Colony",
    metaTitle: "Dairy feed, wanda and cow mats in Bhains Colony, Karachi",
    metaDesc:
      "SA Dairies & Feeds in Bhains Colony (Cattle Colony), Bin Qasim Town, Karachi: today's rates for SA Dairy Feed, Fatty Fat and Cow Mats, our address, Google Maps directions and delivery.",
    lead: "Our feed, address, today's rates and delivery in the heart of Karachi's dairy farming.",
    aboutH: "SA Dairies & Feeds in Bhains Colony",
    about: [
      "Bhains Colony, also called Cattle Colony, is in Bin Qasim Town, Karachi, and a large share of the city's milk comes from its barras. SA Dairies & Feeds makes dairy feed right here in the colony.",
      "Our SA Dairy Feed (40 kg bag) is made to raise milk yield in cows and buffaloes, Fatty Fat (40 kg bag) builds weight, and our rubber Cow Mats keep animals comfortable on the barn floor.",
    ],
    whereH: "Our address",
    directions: "Get directions on Google Maps",
    mapTitle: "SA Dairies & Feeds on Google Maps",
    ratesH: "Today's rates",
    ratesNote: "Rates can change daily. Please confirm on WhatsApp or by phone before ordering.",
    allRates: "Full rate list",
    deliveryH: "Delivery",
    delivery:
      "We deliver feed to barras in Bhains Colony (Cattle Colony) and across Karachi. Send your area, barra address and number of bags on WhatsApp, and we will confirm the rate and delivery time.",
    faqH: "Common questions",
    order: "Order on WhatsApp",
    call: "Call",
    waText: "Assalam o Alaikum, I am contacting you from the Bhains Colony page. Please share the feed rate and delivery.",
    home: "Home",
  },
};

const PATH = "/bhains-colony";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = TEXT[lang];
  return {
    title: t.metaTitle,
    description: t.metaDesc,
    alternates: pageAlternates(lang, PATH),
    openGraph: { title: `${t.metaTitle} · SA Dairies & Feeds`, description: t.metaDesc, url: `/${lang}${PATH}` },
  };
}

export default async function BhainsColonyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TEXT[lang];
  const { products, settings: s } = await getCatalog();
  const address = s.address[lang] || ADDRESS[lang];
  const faq = localFaq(lang, s);
  const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(`${GOOGLE_NAME}, Bhains Colony, Karachi`)}&output=embed`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      localBusinessJsonLd(lang, s),
      faqJsonLd(lang, s, PATH),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t.home, item: `${SITE_URL}/${lang}` },
          { "@type": "ListItem", position: 2, name: t.title, item: `${SITE_URL}/${lang}${PATH}` },
        ],
      },
    ],
  };

  const card = "rounded-[1.5rem] bg-white p-5 shadow-[0_14px_30px_-22px_rgba(0,0,0,0.35)] sm:p-8";
  const h2 = "text-xl font-bold text-cc-green sm:text-2xl [html[lang=ur]_&]:leading-[1.9]";
  const body = "text-[15px] leading-relaxed text-ink [html[lang=ur]_&]:leading-[2.1] sm:text-base";

  return (
    <div className="bg-cc-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader lang={lang} path={PATH} />
      <main>
        <div className="px-3 pt-1.5 sm:px-6">
          <div className="card-in relative isolate mx-auto max-w-4xl overflow-hidden rounded-[1.75rem] bg-cc-green px-5 pb-20 pt-7 text-white sm:px-8">
            <div aria-hidden className="absolute -end-16 -top-16 -z-10 size-56 rounded-full bg-cc-green-2" />
            <div aria-hidden className="absolute -start-20 -top-24 -z-10 size-52 rounded-full border-[16px] border-orange/70" />
            <h1 className="rise text-[2rem] font-bold leading-[1.8] sm:text-5xl [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-tight">{t.title}</h1>
            <p className="rise mt-1 max-w-[52ch] text-sm text-white/80 sm:text-base" style={{ "--d": "150ms" } as React.CSSProperties}>
              {t.lead}
            </p>
          </div>
        </div>

        <div className="relative mx-auto -mt-14 grid max-w-4xl gap-5 px-3 pb-14 sm:px-6">
          <section className={card}>
            <h2 className={h2}>{t.aboutH}</h2>
            {t.about.map((p) => (
              <p key={p} className={`mt-3 ${body}`}>
                {p}
              </p>
            ))}
            <div className="no-print mt-6 flex flex-wrap gap-3">
              <a
                href={whatsappLink(t.waText, s.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center gap-2 rounded-full bg-cc-green px-5 font-bold text-white hover:bg-cc-green-2"
              >
                <WhatsAppIcon className="size-5" />
                {t.order}
              </a>
              <a
                href={`tel:${s.phoneTel}`}
                className="flex h-12 items-center gap-2 rounded-full border-[1.5px] border-cc-green/30 px-5 font-bold text-cc-green hover:border-cc-green"
              >
                <PhoneIcon className="size-5" />
                {t.call} <span className="latin">{s.phoneDisplay}</span>
              </a>
            </div>
          </section>

          <section className={card}>
            <h2 className={h2}>{t.whereH}</h2>
            <p className={`mt-3 font-semibold ${body}`}>{address}</p>
            <a href={GOOGLE_MAPS} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-bold text-cc-green underline underline-offset-4">
              {t.directions}
            </a>
            <div className="no-print mt-4 aspect-[16/10] overflow-hidden rounded-2xl bg-cc-cream sm:aspect-[16/8]">
              <iframe title={t.mapTitle} src={mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="size-full border-0" />
            </div>
          </section>

          <section className={card}>
            <h2 className={h2}>{t.ratesH}</h2>
            <ul className="mt-4 grid gap-2.5">
              {products.map((p) => (
                <li key={p.id}>
                  <Link href={`/${lang}/products/${p.id}`} className="flex items-center justify-between gap-3 rounded-2xl bg-cc-cream px-4 py-3 hover:bg-cc-green/10">
                    <span className="min-w-0">
                      <span className="block font-bold text-ink [html[lang=ur]_&]:leading-[1.9]">{p.name[lang]}</span>
                      <span className="block text-sm text-cc-muted ur-tight">{p.purpose[lang]}</span>
                    </span>
                    <span className="latin shrink-0 text-lg font-extrabold text-cc-green">
                      {formatRs(p.price)} <span className="text-sm font-semibold text-cc-muted">/ {p.unit[lang]}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-cc-muted ur-tight">{t.ratesNote}</p>
            <Link href={`/${lang}/rates`} className="mt-2 inline-block text-sm font-bold text-cc-green underline underline-offset-4">
              {t.allRates}
            </Link>
          </section>

          <section className={card}>
            <h2 className={h2}>{t.deliveryH}</h2>
            <p className={`mt-3 ${body}`}>{t.delivery}</p>
          </section>

          <section className={card}>
            <h2 className={h2}>{t.faqH}</h2>
            <div className="mt-3 grid gap-2">
              {faq.map((f) => (
                <details key={f.q} className="group rounded-2xl bg-cc-cream px-4 py-3">
                  <summary className="cursor-pointer font-bold text-ink [html[lang=ur]_&]:leading-[1.9]">{f.q}</summary>
                  <p className={`mt-2 ${body}`}>{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
