import { ResearchLinks } from "@/components/ResearchLinks";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/site";
import { jakarta } from "@/lib/fonts";
import { ogFor, pageAlternates } from "@/lib/seo";
import { toolPageJsonLd } from "@/components/tools/ToolPage";
import { GoatAbout, goatAbout } from "@/components/tools/GoatAbout";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { ToolPageHero } from "@/components/tools/ToolPage";
import { GoatPlanner } from "@/components/tools/GoatPlanner";

const path = "/goat-kids";
const copy = {
  ur: { title: "بکری کے بچوں کی خوراک", lead: "دودھ، سٹارٹر اور دودھ چھڑانے کے بعد روزانہ راشن کا حساب کریں۔" },
  ar: { title: "تغذية الجداء قبل الفطام وبعده", lead: "احسب كمية الحليب والعلف البادئ وعلف النمو لكل جدي." },
  en: { title: "Kid starter & grower", lead: "Plan milk, starter and post-weaning feed for each kid." },
};
type Props = { params: Promise<{ lang: string }> };
// Search description (fuller than the on-page lead).
const desc = {
  ur: "بکری کے بچوں کا مفت کیلکولیٹر: عمر اور وزن کے حساب سے روزانہ دودھ، سٹارٹر اور دودھ چھڑانے کے بعد گروور خوراک کی مقدار اور خرچہ۔",
  en: "Free goat kid calculator: daily milk, starter and post-weaning grower feed with cost for each kid, by age and weight, in Urdu, English and Arabic.",
  ar: "حاسبة مجانية للجداء: الكمية اليومية من الحليب والعلف البادئ وعلف النمو بعد الفطام وتكلفتها لكل جدي حسب العمر والوزن.",
};

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: copy[lang].title, description: desc[lang], alternates: pageAlternates(lang, path), ...ogFor(lang, path, copy[lang].title, desc[lang]) };
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <div className="bg-cc-cream">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            ...toolPageJsonLd({ lang, path, name: copy[lang].title, desc: desc[lang], crumb: copy[lang].title }),
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: goatAbout(lang, true).faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }),
        }}
      />
      <SiteHeader lang={lang} path={path} />
      <main>
        <ToolPageHero {...copy[lang]} />
        <div className={`stitch ${jakarta.variable} relative mx-auto -mt-14 max-w-6xl px-3 pb-14 sm:px-6`}>
          <GoatPlanner lang={lang} kids={true} />
        </div>
        <GoatAbout lang={lang} kids={true} />
        <ResearchLinks lang={lang} tool="goat-kids" />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
