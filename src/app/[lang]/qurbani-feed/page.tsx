import { searchCopy } from "@/lib/calculator-search";
import { CalculatorExample } from "@/components/CalculatorExample";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakarta } from "@/lib/fonts";
import { isLang } from "@/lib/site";
import { pageAlternates } from "@/lib/seo";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { QurbaniFeed } from "@/components/tools/QurbaniFeed";
import { QURBANI_TEXT } from "@/lib/young-stock-text";
import { ToolPageHero, toolPageJsonLd } from "@/components/tools/ToolPage";

// Qurbani animal feed calculator (قربانی کا جانور): desi, above 150 kg, NRC 2000 beef energy.

const PATH = "/qurbani-feed";
const SEO = searchCopy["qurbani-feed"];

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: SEO[lang].title, description: SEO[lang].desc, alternates: pageAlternates(lang, PATH) };
}

export default async function QurbaniFeedPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = QURBANI_TEXT[lang];
  const jsonLd = toolPageJsonLd({ lang, path: PATH, name: t.title, desc: SEO[lang].desc, crumb: t.title });
  return (
    <div className="bg-cc-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader lang={lang} path={PATH} />
      <main>
        <ToolPageHero title={t.title} lead={t.lead} />
        <div className={`stitch ${jakarta.variable} relative mx-auto -mt-14 max-w-6xl px-3 pb-14 sm:px-6`}>
          <QurbaniFeed lang={lang} />
        </div>
        <CalculatorExample lang={lang} id="qurbani-feed" />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
