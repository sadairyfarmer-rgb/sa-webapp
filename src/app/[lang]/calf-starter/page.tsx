import { searchCopy } from "@/lib/calculator-search";
import { CalculatorExample } from "@/components/CalculatorExample";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakarta } from "@/lib/fonts";
import { isLang } from "@/lib/site";
import { pageAlternates } from "@/lib/seo";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { CalfStarter } from "@/components/tools/CalfStarter";
import { CALF_TEXT } from "@/lib/young-stock-text";
import { ToolPageHero, toolPageJsonLd } from "@/components/tools/ToolPage";

// Calf starter calculator (بچھڑے کا سٹارٹر): milk, starter and a starter-mix check.

const PATH = "/calf-starter";
const SEO = searchCopy["calf-starter"];

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: SEO[lang].title, description: SEO[lang].desc, alternates: pageAlternates(lang, PATH) };
}

export default async function CalfStarterPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = CALF_TEXT[lang];
  const jsonLd = toolPageJsonLd({ lang, path: PATH, name: t.title, desc: SEO[lang].desc, crumb: t.title });
  return (
    <div className="bg-cc-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader lang={lang} path={PATH} />
      <main>
        <ToolPageHero title={t.title} lead={t.lead} />
        <div className={`stitch ${jakarta.variable} relative mx-auto -mt-14 max-w-6xl px-3 pb-14 sm:px-6`}>
          <CalfStarter lang={lang} />
        </div>
        <CalculatorExample lang={lang} id="calf-starter" />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
