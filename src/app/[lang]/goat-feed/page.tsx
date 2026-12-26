import { ResearchLinks } from "@/components/ResearchLinks";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/site";
import { jakarta } from "@/lib/fonts";
import { pageAlternates } from "@/lib/seo";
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
          <GoatPlanner lang={lang} kids={false} />
        </div>
        <ResearchLinks lang={lang} tool="goat-feed" />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
