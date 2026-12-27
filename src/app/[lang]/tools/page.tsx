import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakarta } from "@/lib/fonts";
import { isLang } from "@/lib/site";
import { pageAlternates } from "@/lib/seo";
import { TOOL_SEO, toolJsonLd } from "@/lib/tool-seo";
import { TOOLS_TEXT } from "@/lib/tools-text";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { ProfitCalculator } from "@/components/tools/ProfitCalculator";
import { FeedCalculator } from "@/components/tools/FeedCalculator";
import { MatCalculator } from "@/components/tools/MatCalculator";
import { BillMaker } from "@/components/tools/BillMaker";

type L3 = { ur: string; en: string; ar: string };
const TOOL_CARDS: { path: string; title: L3; line: L3 }[] = [
  {
    path: "/feed-balancing",
    title: { ur: "فیڈ بیلنسنگ", en: "Feed balancing", ar: "موازنة العلف" },
    line: { ur: "گائے اور بھینس کا راشن اور سب سے سستا مکسچر", en: "Cow and buffalo ration, and the cheapest mix", ar: "علائق الأبقار والجاموس وأرخص خلطة" },
  },
  {
    path: "/hf-feed-balancing",
    title: { ur: "ایچ ایف گائے کا راشن", en: "HF cow feed balancing", ar: "علائق أبقار الهولشتاين" },
    line: { ur: "ہولسٹین گائے کی خوراک، دودھ کے حساب سے", en: "Holstein Friesian ration by milk yield", ar: "علائق الهولشتاين حسب إنتاج الحليب" },
  },
  {
    path: "/livestock-calculators",
    title: { ur: "بڑے جانوروں کے 11 کیلکولیٹر", en: "11 cattle calculators", ar: "11 حاسبة للماشية" },
    line: { ur: "فیٹننگ، ہیفر، کاف، خشک جانور اور ونڈا فارمولیشن", en: "Fattening, heifers, calves, dry cows and wanda mixing", ar: "التسمين والعجلات والعجول والأبقار الجافة وخلط العلف" },
  },
  {
    path: "/calf-starter",
    title: { ur: "بچھڑے کا سٹارٹر", en: "Calf starter", ar: "بادئ العجول" },
    line: { ur: "دودھ، سٹارٹر اور دودھ چھڑانے کا وقت", en: "Milk, starter and when to wean", ar: "الحليب والبادئ وموعد الفطام" },
  },
  {
    path: "/qurbani-feed",
    title: { ur: "قربانی کا جانور", en: "Qurbani animal", ar: "أضحية العيد" },
    line: { ur: "عید تک وزن بڑھانے کی خوراک اور خرچہ", en: "Feed and cost to reach the Eid weight", ar: "العلف والتكلفة للوصول إلى وزن العيد" },
  },
  {
    path: "/goat-kids",
    title: { ur: "بکری کے بچے", en: "Goat kids", ar: "الجداء" },
    line: { ur: "سٹارٹر اور گروور کی روزانہ خوراک", en: "Daily starter and grower feed", ar: "علف البادئ والنامي يوميًا" },
  },
  {
    path: "/goat-feed",
    title: { ur: "بکرے اور بکریاں", en: "Goat feed", ar: "تغذية الماعز" },
    line: { ur: "فیٹننگ، دودھ اور گابھن بکری کا راشن", en: "Fattening, milking and pregnant goat rations", ar: "علائق التسمين والحلب والماعز الحوامل" },
  },
  {
    path: "/farm-cost",
    title: { ur: "باڑے کا حساب", en: "Farm feed & cost", ar: "حساب تكلفة المزرعة" },
    line: { ur: "فی جانور خرچہ، دودھ کی لاگت اور منافع", en: "Cost per animal, milk cost and profit", ar: "التكلفة لكل رأس وتكلفة الحليب والربح" },
  },
  {
    path: "/bill",
    title: { ur: "بل بنائیں", en: "Bill maker", ar: "إنشاء فاتورة" },
    line: { ur: "نقد یا ادھار بل، پرنٹ یا واٹس ایپ", en: "Cash or credit bill, print or WhatsApp", ar: "فاتورة نقدية أو آجلة، طباعة أو واتساب" },
  },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: TOOL_SEO[lang].tools.title,
    description: TOOL_SEO[lang].tools.desc,
    alternates: pageAlternates(lang, "/tools"),
  };
}

export default async function ToolsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TOOLS_TEXT[lang];
  const jump = [
    { id: "profit", label: t.profit.title },
    { id: "feed", label: t.feed.title },
    { id: "mats", label: t.mat.title },
    { id: "bill", label: t.bill.title },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolJsonLd(lang, "tools")) }} />
      <SiteHeader lang={lang} path="/tools" />
      <div className={`stitch ${jakarta.variable} bg-st-surface`}>
        <div className="no-print bg-st-primary text-white">
          <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 lg:pt-16">
            <h1 className="text-[2.5rem] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-6xl [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:leading-[1.6] [html[lang=ur]_&]:tracking-normal">
              {t.title}
            </h1>
            <p className="mt-3 max-w-[60ch] text-st-on-primary-c">{t.lead}</p>
            {/* Every tool page, one card each (the pages stay separate). */}
            <ul className="mt-6 grid grid-cols-2 gap-2 sm:gap-2.5 lg:grid-cols-3">
              {TOOL_CARDS.map((c) => (
                <li key={c.path}>
                  <a
                    href={`/${lang}${c.path}`}
                    className="flex h-full flex-col justify-center rounded-2xl bg-st-primary-c px-3 py-2.5 transition-colors hover:bg-st-primary-fixed hover:text-st-primary sm:px-4 sm:py-3"
                  >
                    <span className="text-[15px] font-bold leading-snug sm:text-base [html[lang=ur]_&]:leading-[1.9]">{c.title[lang]}</span>
                    {/* Phones: two columns, titles only, so the calculators start within the first screen. */}
                    <span className="mt-0.5 hidden text-sm opacity-80 ur-tight sm:block">{c.line[lang]}</span>
                  </a>
                </li>
              ))}
            </ul>
            <nav aria-label={t.jump} className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {jump.map((j, i) => (
                <a
                  key={j.id}
                  href={`#${j.id}`}
                  className="flex shrink-0 items-center gap-2.5 rounded-full bg-st-primary-c py-2 pe-4 ps-2 text-sm font-bold transition-colors hover:bg-st-primary-fixed hover:text-st-primary"
                >
                  <span className="latin grid size-7 place-items-center rounded-full bg-st-secondary-c text-xs font-extrabold text-st-on">
                    {i + 1}
                  </span>
                  {j.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
        <main className="mx-auto max-w-6xl px-3 pb-10 pt-2 sm:px-6">
          <ProfitCalculator lang={lang} />
          <FeedCalculator lang={lang} />
          <MatCalculator lang={lang} />
          <BillMaker lang={lang} />
        </main>
      </div>
      <SiteFooter lang={lang} />
    </>
  );
}
