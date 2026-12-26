import { ResearchLinks } from "@/components/ResearchLinks";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakarta } from "@/lib/fonts";
import { isLang } from "@/lib/site";
import { pageAlternates } from "@/lib/seo";
import { TOOLS_TEXT } from "@/lib/tools-text";
import { ShopLink } from "@/components/ShopLink";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { FeedBalancer } from "@/components/tools/FeedBalancer";
import { ToolGuide } from "@/components/ToolGuide";
import { TOOL_SEO, toolJsonLd } from "@/lib/tool-seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const seo = TOOL_SEO[lang].balance;
  return {
    title: seo.title,
    description: seo.desc,
    alternates: pageAlternates(lang, "/feed-balancing"),
  };
}

// Feed balancing (فیڈ بیلنسنگ): its own page, no longer part of Tools.
export default async function FeedBalancingPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TOOLS_TEXT[lang].balance;

  return (
    <div className="bg-cc-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolJsonLd(lang, "balance", true)) }} />
      <SiteHeader lang={lang} path="/feed-balancing" />
      <main>
        <div className="px-3 pt-1.5 sm:px-6">
          <div className="card-in relative isolate mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] bg-cc-green px-5 pb-20 pt-7 text-white sm:px-8">
            <div aria-hidden className="absolute -end-16 -top-16 -z-10 size-56 rounded-full bg-cc-green-2" />
            <div aria-hidden className="absolute -start-20 -top-24 -z-10 size-52 rounded-full border-[16px] border-orange/70" />
            <h1 className="rise text-[2rem] font-bold leading-[1.8] sm:text-5xl [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-tight">{t.title}</h1>
            <p className="rise mt-1 max-w-[52ch] text-sm text-white/80 sm:text-base" style={{ "--d": "150ms" } as React.CSSProperties}>
              {t.lead}
            </p>
          </div>
        </div>
        <div className={`stitch ${jakarta.variable} relative mx-auto -mt-14 max-w-6xl px-3 pb-14 sm:px-6`}>
          <FeedBalancer lang={lang} standalone />
          <ShopLink lang={lang} />
          <ToolGuide lang={lang} tool="balance" />
        </div>
        <ResearchLinks lang={lang} tool="feed-balancing" />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
