import type { Metadata } from "next";
import Link from "next/link";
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
              <Link
                href={`/${lang}/feed-balancing`}
                className="flex shrink-0 items-center gap-2 rounded-full bg-st-secondary-c py-2 px-4 text-st-on text-sm font-bold transition-colors hover:bg-st-primary-c"
              >
                {t.balance.title}
              </Link>
              <Link
                href={`/${lang}/farm-cost`}
                className="flex shrink-0 items-center gap-2 rounded-full bg-st-secondary-c py-2 px-4 text-st-on text-sm font-bold transition-colors hover:bg-st-primary-c"
              >
                {lang === "ur" ? "باڑے کا حساب" : "Farm feed & cost"}
              </Link>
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
