import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, whatsappLink, type PublicLang } from "@/lib/site";
import { pageAlternates } from "@/lib/seo";
import { TOOL_SEO, toolJsonLd } from "@/lib/tool-seo";
import { getSaLabReport } from "@/lib/abtrader";
import { getSettings } from "@/lib/catalog";
import { NUTRIENTS, meKcal } from "@/lib/nutrients";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { WhatsAppIcon } from "@/components/Icons";

const TEXT: Record<PublicLang, Record<string, string>> = {
  ur: {
    title: "لیب رپورٹ",
    lead: "ایس اے پالا (ایس اے ڈیری فیڈ) کی لیبارٹری جانچ — وہ چیزیں جو فارمر دیکھتے ہیں۔",
    product: "ایس اے پالا",
    lab: "لیب",
    date: "تاریخ",
    dm: "خشک مادہ",
    cp: "پروٹین",
    cf: "ریشہ",
    tdn: "کل غذائیت",
    me: "توانائی",
    fat: "چکنائی",
    none: "رپورٹ ابھی دستیاب نہیں۔",
    ask: "رپورٹ کی کاپی واٹس ایپ پر منگوائیں",
    msg: "السلام علیکم، مجھے ایس اے پالا کی لیب رپورٹ کی کاپی چاہیے۔",
    balance: "فیڈ بیلنسنگ میں آزمائیں",
  },
  ar: {
    title: "تقرير المختبر",
    lead: "نتائج تحليل علف إس إيه بالا للأبقار الحلوب والمؤشرات المهمة للمربّي.",
    product: "إس إيه بالا",
    lab: "المختبر",
    date: "التاريخ",
    dm: "المادة الجافة",
    cp: "البروتين",
    cf: "الألياف",
    tdn: "مجموع العناصر الغذائية المهضومة",
    me: "الطاقة",
    fat: "الدهون",
    none: "التقرير غير متاح حاليًا.",
    ask: "اطلب نسخة عبر واتساب",
    msg: "السلام عليكم، أرجو إرسال نسخة من تقرير تحليل علف إس إيه بالا.",
    balance: "استخدم القيم في موازنة العليقة",
  },
  en: {
    title: "Lab report",
    lead: "Laboratory test of SA Pala (SA Dairy Feed): the values farmers look at.",
    product: "SA Pala",
    lab: "Lab",
    date: "Date",
    dm: "Dry matter",
    cp: "Protein",
    cf: "Fibre",
    tdn: "Total digestible nutrients",
    me: "Energy",
    fat: "Fat",
    none: "The report is not available yet.",
    ask: "Ask for a copy on WhatsApp",
    msg: "Assalam o Alaikum, please send me a copy of the SA Pala lab report.",
    balance: "Try it in Feed Balancing",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: TOOL_SEO[lang].lab.title,
    description: TOOL_SEO[lang].lab.desc,
    alternates: pageAlternates(lang, "/lab-report"),
  };
}

const num = (v: number | "") => (typeof v === "number" ? v : parseFloat(String(v)) || 0);

// Lab report page: only the SA Pala report, from abtrader.pk.
export default async function LabReportPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TEXT[lang];
  const [r, settings] = await Promise.all([getSaLabReport(), getSettings()]);
  // Saqib Fooders' order and names; a value the lab did not report is left out.
  const has = (v: number | "" | undefined) => v !== "" && v !== undefined && num(v) > 0;
  const value: Record<string, string | null> = r
    ? {
        ME: has(r.tdn) ? meKcal(num(r.tdn)).toLocaleString("en-PK") : null,
        Fat: has(r.fat) ? `${num(r.fat)}%` : null,
        CF: has(r.fibre) ? `${num(r.fibre)}%` : null,
        CP: has(r.cp) ? `${num(r.cp)}%` : null,
        DM: has(r.dm) ? `${num(r.dm)}%` : null,
        ADF: null,
        NDF: has(r.ndf) ? `${num(r.ndf)}%` : null,
        TDN: has(r.tdn) ? `${num(r.tdn)}%` : null,
      }
    : {};
  const tiles = NUTRIENTS.filter((x) => value[x.k]).map((x) => ({ k: x.k, l: x[lang], v: value[x.k]!, u: x.k === "ME" ? x.unit : undefined }));

  return (
    <div className="bg-cc-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolJsonLd(lang, "lab")) }} />
      <SiteHeader lang={lang} path="/lab-report" />
      <main>
        <div className="px-3 pt-1.5 sm:px-6">
          <div className="card-in relative isolate mx-auto max-w-3xl overflow-hidden rounded-[1.75rem] bg-cc-green px-5 pb-20 pt-7 text-white sm:px-8">
            <div aria-hidden className="absolute -end-16 -top-16 -z-10 size-56 rounded-full bg-cc-green-2" />
            <div aria-hidden className="absolute -start-20 -top-24 -z-10 size-52 rounded-full border-[16px] border-orange/70" />
            <h1 className="rise text-[2rem] font-bold leading-[1.8] sm:text-5xl [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-tight">{t.title}</h1>
            <p className="rise mt-1 max-w-[44ch] text-sm text-white/80 sm:text-base" style={{ "--d": "150ms" } as React.CSSProperties}>
              {t.lead}
            </p>
          </div>
        </div>

        <div className="relative mx-auto -mt-14 max-w-3xl px-3 pb-14 sm:px-6">
          <article className="rounded-[1.5rem] bg-white p-5 shadow-[0_14px_30px_-22px_rgba(0,0,0,0.35)] sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-cc-green pb-3">
              <h2 className="text-2xl font-bold text-cc-green [html[lang=ur]_&]:leading-[1.9]">{t.product}</h2>
              {r && (
                <p className="text-sm text-cc-muted ur-tight">
                  {r.lab && (
                    <>
                      {t.lab}: <span className="latin font-semibold text-cc-green">{r.lab}</span>
                    </>
                  )}
                  {r.lab && r.date && " · "}
                  {r.date && (
                    <>
                      {t.date}: <span className="latin font-semibold text-cc-green">{r.date}</span>
                    </>
                  )}
                </p>
              )}
            </div>

            {r ? (
              <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {tiles.map((x) => (
                  <div key={x.k} className="flex flex-col-reverse rounded-2xl bg-cc-mint px-4 py-3.5">
                    <dt className="text-sm text-cc-muted ur-tight">
                      <span className="latin font-bold text-cc-green">{x.k}</span> · {x.l}
                    </dt>
                    <dd className="latin text-[1.9rem] font-extrabold leading-tight tracking-[-0.02em] text-cc-green">
                      {x.v}
                      {x.u && <span className="ms-1 text-sm font-semibold text-cc-muted">{x.u}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="py-8 text-center text-cc-muted">{t.none}</p>
            )}

            <p className="mt-4 text-xs text-cc-muted">
              {lang === "ar" ? "بيانات المختبر وأسعار الخامات عبر " : lang === "ur" ? "لیب ڈیٹا اور خام مال کے تازہ ریٹ: " : "Lab data & live ingredient rates via "}
              <a
                href="https://abtrader.pk"
                target="_blank"
                rel="noopener noreferrer"
                className="latin font-semibold text-cc-green underline underline-offset-4 hover:text-cc-green-2"
              >
                abtrader.pk
              </a>
            </p>

            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              <a
                href={whatsappLink(t.msg, settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center gap-2 rounded-full bg-cc-green px-5 font-bold text-white hover:bg-cc-green-2"
              >
                <WhatsAppIcon className="size-5" />
                {t.ask}
              </a>
              <Link
                href={`/${lang}/feed-balancing`}
                className="flex h-12 items-center justify-center rounded-full border-[1.5px] border-cc-green px-5 font-bold text-cc-green hover:bg-cc-mint"
              >
                {t.balance}
              </Link>
            </div>
          </article>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
