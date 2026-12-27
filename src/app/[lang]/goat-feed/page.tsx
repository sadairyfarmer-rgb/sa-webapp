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

const path = "/goat-feed";
const copy = {
  ur: { title: "بکروں اور بکریوں کا راشن", lead: "فربہ کاری، دودھ کی آمدنی اور حمل کی غذائی ضرورت کا حساب کریں۔" },
  ar: { title: "تخطيط تغذية الماعز", lead: "احسب زيادة الوزن وعائد الحليب واحتياجات التغذية في أواخر الحمل." },
  en: { title: "Goat feed planner", lead: "Plan weight gain, milk returns and late pregnancy nutrition." },
};
type Props = { params: Promise<{ lang: string }> };
// Search description (fuller than the on-page lead).
const desc = {
  ur: "بکروں اور بکریوں کا مفت راشن کیلکولیٹر: فربہ کاری میں وزن بڑھوتری، دودھ کی آمدنی، گابھن بکری کی خوراک اور روزانہ خرچہ۔",
  en: "Free goat feed planner: weight gain for fattening goats, milk income from does, late-pregnancy feeding and daily feed cost, in Urdu, English and Arabic.",
  ar: "مخطط مجاني لتغذية الماعز: زيادة وزن ماعز التسمين وعائد الحليب وتغذية أواخر الحمل والتكلفة اليومية للعلف.",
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
            mainEntity: goatAbout(lang, false).faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }),
        }}
      />
      <SiteHeader lang={lang} path={path} />
      <main>
        <ToolPageHero {...copy[lang]} />
        <div className={`stitch ${jakarta.variable} relative mx-auto -mt-14 max-w-6xl px-3 pb-14 sm:px-6`}>
          <GoatPlanner lang={lang} kids={false} />
        </div>
        <GoatAbout lang={lang} kids={false} />
        <ResearchLinks lang={lang} tool="goat-feed" />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
