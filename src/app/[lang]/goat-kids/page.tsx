import { ResearchLinks } from "@/components/ResearchLinks";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/site";
import { jakarta } from "@/lib/fonts";
import { pageAlternates } from "@/lib/seo";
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

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: copy[lang].title, description: copy[lang].lead, alternates: pageAlternates(lang, path) };
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <div className="bg-cc-cream">
      <SiteHeader lang={lang} path={path} />
      <main>
        <ToolPageHero {...copy[lang]} />
        <div className={`stitch ${jakarta.variable} relative mx-auto -mt-14 max-w-6xl px-3 pb-14 sm:px-6`}>
          <GoatPlanner lang={lang} kids={true} />
        </div>
        <ResearchLinks lang={lang} tool="goat-kids" />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
