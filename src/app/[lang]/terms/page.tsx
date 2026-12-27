import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang, whatsappLink, type PublicLang } from "@/lib/site";
import { ogFor, pageAlternates, pageJsonLd } from "@/lib/seo";
import { getSettings } from "@/lib/catalog";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { WhatsAppIcon } from "@/components/Icons";

type Section = { h: string; p: string[] };

// Terms & conditions: holds the notes that used to sit under each tool.
const TEXT: Record<PublicLang, { title: string; lead: string; updated: string; ask: string; sections: Section[] }> = {
  ur: {
    title: "شرائط و ضوابط",
    lead: "اس ویب سائٹ اور اس کے ٹولز کو استعمال کرنے سے پہلے یہ باتیں پڑھ لیں۔",
    updated: "آخری تبدیلی: 15 دسمبر 2026",
    ask: "کوئی سوال؟ واٹس ایپ کریں",
    sections: [
      {
        h: "1. ٹولز صرف اندازہ ہیں",
        p: [
          "اس ویب سائٹ کے تمام ٹولز (فیڈ بیلنسنگ، باڑے کا حساب، نفع نقصان، فیڈ کا حساب) آپ کے لکھے ہوئے نمبروں سے اندازہ لگاتے ہیں۔ نتیجہ اتنا ہی درست ہوگا جتنے درست نمبر آپ لکھیں گے۔",
          "یہ ٹولز ڈاکٹر یا غذائی ماہر (نیوٹریشنسٹ) کے مشورے کا متبادل نہیں ہیں۔ راشن یا دوائی میں بڑی تبدیلی سے پہلے ماہر سے ضرور مشورہ کریں۔",
        ],
      },
      {
        h: "2. فیڈ بیلنسنگ",
        p: [
          "اجزاء کی غذائی قیمتیں عام کتابی اندازے اور لیب رپورٹیں ہیں، خشک مادے (DM) کی بنیاد پر۔ ہر کھیپ اور ہر علاقے کا چارہ اور دانہ مختلف ہو سکتا ہے۔",
          "قیمتیں abtrader.pk سے آتی ہیں اور بدلتی رہتی ہیں۔ اپنے علاقے کے ریٹ خود لکھ لیں۔",
          "درست راشن کے لیے اپنے چارے اور ونڈے کا لیب ٹیسٹ کروائیں اور ماہر سے مشورہ کریں۔",
        ],
      },
      {
        h: "3. لیب رپورٹ اور ME",
        p: [
          "لیب رپورٹ اس کھیپ کی ہے جو ٹیسٹ ہوئی۔ ہر کھیپ میں تھوڑا فرق ہو سکتا ہے۔",
          "ME (قابلِ استعمال توانائی) لیب رپورٹ میں نہیں ہوتی؛ یہ TDN سے نکالی جاتی ہے: ME (kcal/kg) = TDN × 0.04409 × 0.82 × 1000۔",
          "جو قیمت لیب نے نہیں بتائی (جیسے ADF) وہ خالی دکھائی جاتی ہے۔",
        ],
      },
      {
        h: "4. باڑے کا حساب اور نفع نقصان",
        p: [
          "یہ حساب صرف وہ خرچے گنتا ہے جو آپ لکھتے ہیں۔ جو خرچہ آپ نہیں لکھیں گے وہ شامل نہیں ہوگا۔",
          "نفع نقصان کے ٹول میں جانوروں کی خریداری، قرض اور خشک جانوروں کا خرچ شامل نہیں۔",
          "جانور بدلنے کا خرچ (ریپلیسمنٹ) ثاقب فوڈرز کے طریقے سے نکالا جاتا ہے: ہر مہینے بدلے گئے جانور × (تازہ جانور کی قیمت − پرانے کی بِکری) ÷ 30۔",
        ],
      },
      {
        h: "5. ریٹ اور آرڈر",
        p: [
          "ویب سائٹ پر لکھے ریٹ بدل سکتے ہیں۔ آرڈر کا ریٹ اور ڈیلیوری کا وقت واٹس ایپ پر طے ہوتا ہے۔",
          "ویب سائٹ پر کوئی ادائیگی نہیں لی جاتی۔",
        ],
      },
      {
        h: "6. آپ کا ڈیٹا",
        p: [
          "ٹولز میں لکھے گئے نمبر صرف آپ کے اپنے فون یا کمپیوٹر میں محفوظ رہتے ہیں۔ ہمیں کچھ نہیں بھیجا جاتا، جب تک آپ خود واٹس ایپ کا بٹن نہ دبائیں۔",
        ],
      },
      {
        h: "7. دوائیاں اور ٹیکے",
        p: [
          "خرچوں میں لکھی دوائیاں اور ٹیکے (جیسے دودھ بڑھانے کا ٹیکہ) صرف خرچ کے حساب کے لیے ہیں۔ کوئی بھی دوا یا ٹیکہ جانوروں کے ڈاکٹر کے مشورے سے لگائیں۔",
        ],
      },
    ],
  },
  ar: {
    title: "الشروط والأحكام",
    lead: "يرجى قراءة هذه الشروط قبل استخدام الموقع وأدواته.",
    updated: "آخر تحديث في 15 ديسمبر 2026",
    ask: "لديك سؤال؟ راسلنا عبر واتساب",
    sections: [
      {
        h: "1. النتائج تقديرية",
        p: [
          "تعتمد أدوات موازنة العليقة وتكاليف المزرعة والأرباح وحساب الأعلاف على الأرقام التي تدخلها. دقة النتائج مرتبطة بدقة هذه الأرقام.",
          "لا تغني هذه الأدوات عن الطبيب البيطري أو اختصاصي التغذية. استشر مختصًا قبل أي تغيير كبير في العليقة أو الدواء.",
        ],
      },
      {
        h: "2. موازنة العليقة",
        p: [
          "تستند قيم المكونات إلى المراجع وتقارير المختبر على أساس المادة الجافة. تختلف الأعلاف والحبوب بين الدفعات والمناطق.",
          "الأسعار مصدرها abtrader.pk وتتغير بمرور الوقت. أدخل أسعار منطقتك.",
          "لضبط العليقة بدقة، اطلب تحليل العلف الخشن والمركز واستشر اختصاصي تغذية.",
        ],
      },
      {
        h: "3. تقرير المختبر والطاقة الممثلة",
        p: [
          "ينطبق التقرير على الدفعة التي خضعت للفحص. قد تختلف الدفعات الأخرى قليلًا.",
          "لا يورد التقرير الطاقة الممثلة (ME). تُحسب من مجموع العناصر الغذائية المهضومة وفق المعادلة ME (كيلو كالوري/كجم) = TDN × 0.04409 × 0.82 × 1000.",
          "نترك خانة أي قيمة لم يوردها المختبر فارغة، مثل ADF.",
        ],
      },
      {
        h: "4. تكلفة تغذية المزرعة والأرباح",
        p: [
          "ندخل في الحساب التكاليف التي تسجلها فقط. أي نفقة لم تدخلها لن تُحتسب.",
          "لا تشمل أداة الأرباح ثمن شراء الحيوانات أو القروض أو تكاليف الحيوانات الجافة.",
          "نتبع طريقة ثاقب فودرز لحساب تكلفة الاستبدال اليومية بضرب عدد الحيوانات المستبدلة شهريًا في الفرق بين سعر الحيوان الجديد وثمن بيع القديم ثم القسمة على 30.",
        ],
      },
      {
        h: "5. الأسعار والطلبات",
        p: [
          "قد تتغير الأسعار المعروضة. نؤكد السعر وموعد التسليم عبر واتساب.",
          "لا يتلقى الموقع أي دفعات مالية.",
        ],
      },
      {
        h: "6. بياناتك",
        p: [
          "تبقى الأرقام التي تدخلها في الحاسبات على هاتفك أو حاسوبك. لا ترسل إلينا إلا إذا اخترت إرسالها عبر واتساب.",
        ],
      },
      {
        h: "7. الأدوية والحقن",
        p: [
          "نذكر الأدوية والحقن، ومنها حقنة الحليب، لحساب التكلفة فقط. لا تعطِ أي دواء أو حقنة إلا بتوجيه الطبيب البيطري.",
        ],
      },
    ],
  },
  en: {
    title: "Terms & conditions",
    lead: "Please read these points before using this website and its tools.",
    updated: "Last updated: 15 December 2026",
    ask: "Questions? Message us on WhatsApp",
    sections: [
      {
        h: "1. The tools give estimates",
        p: [
          "All tools on this website (Feed Balancing, Farm feed & cost, Profit, Feed calculator) work from the numbers you enter. A result is only as accurate as those numbers.",
          "The tools do not replace a vet or a nutritionist. Ask an expert before a big change to a ration or a medicine.",
        ],
      },
      {
        h: "2. Feed Balancing",
        p: [
          "Ingredient values are typical textbook figures and lab reports, on a dry-matter (DM) basis. Fodder and grain differ from batch to batch and area to area.",
          "Prices come from abtrader.pk and change over time. Enter your own local rates.",
          "For an exact ration, have your fodder and wanda lab-tested and ask a nutritionist.",
        ],
      },
      {
        h: "3. Lab report and ME",
        p: [
          "A lab report is for the batch that was tested. Each batch can differ a little.",
          "ME (metabolizable energy) is not in the lab report; it is worked out from TDN: ME (kcal/kg) = TDN × 0.04409 × 0.82 × 1000.",
          "A value the lab did not report (such as ADF) is left blank.",
        ],
      },
      {
        h: "4. Farm feed & cost and Profit",
        p: [
          "These count only the costs you enter. A cost you leave out is not included.",
          "The Profit tool does not include buying animals, loans or the cost of dry animals.",
          "Animal replacement follows Saqib Fooders' method: animals replaced per month × (fresh animal price − old animal sale price) ÷ 30.",
        ],
      },
      {
        h: "5. Rates and orders",
        p: [
          "Rates shown on the website can change. The rate and delivery time of an order are confirmed on WhatsApp.",
          "No payment is taken on the website.",
        ],
      },
      {
        h: "6. Your data",
        p: [
          "Numbers you enter in the tools stay on your own phone or computer. Nothing is sent to us unless you press a WhatsApp button yourself.",
        ],
      },
      {
        h: "7. Medicines and injections",
        p: [
          "Medicines and injections listed in the costs (such as the milk injection) are there only to count their cost. Give any medicine or injection on a vet's advice.",
        ],
      },
    ],
  },
};

// Search description (a little fuller than the on-page lead).
const TERMS_DESC: Record<PublicLang, string> = {
  ur: "ایس اے ڈیریز اینڈ فیڈز کی ویب سائٹ اور مفت ٹولز (فیڈ بیلنسنگ، باڑے کا حساب، نفع نقصان) کے استعمال کی شرائط، ریٹ اور لیب رپورٹ کی وضاحت۔",
  en: "Terms for using the SA Dairies & Feeds website and its free tools (feed balancing, farm cost, profit), with notes on rates and lab reports.",
  ar: "شروط استخدام موقع SA Dairies & Feeds وأدواته المجانية (موازنة العلف وحساب تكلفة المزرعة والربح) مع ملاحظات عن الأسعار وتقارير المختبر.",
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: TEXT[lang].title,
    description: TERMS_DESC[lang],
    alternates: pageAlternates(lang, "/terms"),
    ...ogFor(lang, "/terms", TEXT[lang].title, TERMS_DESC[lang]),
  };
}

export default async function TermsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TEXT[lang];
  const settings = await getSettings();

  return (
    <div className="bg-cc-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd({ lang, path: "/terms", name: t.title, description: TERMS_DESC[lang], crumb: t.title })) }} />
      <SiteHeader lang={lang} path="/terms" />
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
            <p className="text-sm text-cc-muted ur-tight">{t.updated}</p>
            <div className="mt-4 grid gap-6">
              {t.sections.map((s) => (
                <section key={s.h}>
                  <h2 className="text-lg font-bold text-cc-green sm:text-xl [html[lang=ur]_&]:leading-[1.9]">{s.h}</h2>
                  <ul className="mt-2 grid gap-2 ps-5 text-[15px] leading-relaxed text-ink [html[lang=ur]_&]:leading-[2] list-disc marker:text-cc-green">
                    {s.p.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <a
              href={whatsappLink(undefined, settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 flex h-12 items-center justify-center gap-2 rounded-full bg-cc-green px-5 font-bold text-white hover:bg-cc-green-2"
            >
              <WhatsAppIcon className="size-5" />
              {t.ask}
            </a>
          </article>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
