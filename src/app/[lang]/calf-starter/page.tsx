import { ResearchLinks } from "@/components/ResearchLinks";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakarta } from "@/lib/fonts";
import { isLang, type Lang } from "@/lib/site";
import { pageAlternates } from "@/lib/seo";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { CalfStarter } from "@/components/tools/CalfStarter";
import { CALF_TEXT } from "@/lib/young-stock-text";
import { ToolPageHero, toolPageJsonLd } from "@/components/tools/ToolPage";

// Calf starter calculator (بچھڑے کا سٹارٹر): milk, starter and a starter-mix check.

const PATH = "/calf-starter";
const SEO: Record<Lang, { title: string; desc: string; crumb: string }> = {
  ur: {
    title: "بچھڑے / کٹے کا سٹارٹر کیلکولیٹر: دودھ اور سٹارٹر کتنا دیں",
    desc: "مفت کیلکولیٹر: بچھڑے یا کٹے کی عمر اور وزن لکھیں، روزانہ دودھ (وزن کا 10%)، سٹارٹر اور پانی دیکھیں، دودھ کب چھڑانا ہے، اور اپنا سٹارٹر مکسچر CP 18–20% اور TDN 75–80% پر جانچیں۔",
    crumb: "بچھڑے کا سٹارٹر",
  },
  en: {
    title: "Calf starter calculator: how much milk and starter",
    desc: "Free calculator: enter a calf's age and weight to see daily milk (10% of body weight), starter and water, when to wean, and check your own starter mix against CP 18–20% and TDN 75–80%.",
    crumb: "Calf starter",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: SEO[lang].title, description: SEO[lang].desc, alternates: pageAlternates(lang, PATH) };
}

export default async function CalfStarterPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = CALF_TEXT[lang];
  const jsonLd = toolPageJsonLd({ lang, path: PATH, name: t.title, desc: SEO[lang].desc, crumb: SEO[lang].crumb });
  return (
    <div className="bg-cc-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader lang={lang} path={PATH} />
      <main>
        <ToolPageHero title={t.title} lead={t.lead} />
        <div className={`stitch ${jakarta.variable} relative mx-auto -mt-14 max-w-6xl px-3 pb-14 sm:px-6`}>
          <CalfStarter lang={lang} />
        </div>
        <ResearchLinks lang={lang} tool="calf-starter" />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
