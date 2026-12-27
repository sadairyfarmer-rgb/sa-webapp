import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/site";
import { SEO_TEXT, ogFor, pageAlternates, pageJsonLd } from "@/lib/seo";
import { HOME_TEXT } from "@/lib/home-text";
import { ShopLink } from "@/components/ShopLink";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { OrderSlip } from "@/components/OrderSlip";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: SEO_TEXT[lang].orderTitle,
    description: SEO_TEXT[lang].orderDesc,
    alternates: pageAlternates(lang, "/order"),
    ...ogFor(lang, "/order", SEO_TEXT[lang].orderTitle, SEO_TEXT[lang].orderDesc),
  };
}

// Order page: green banner and the order box.
export default async function OrderPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const o = HOME_TEXT[lang].order;

  return (
    <div className="bg-cc-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd({ lang, path: "/order", name: SEO_TEXT[lang].orderTitle, description: SEO_TEXT[lang].orderDesc, crumb: o.title, extra: { potentialAction: { "@type": "OrderAction" } } })) }} />
      <SiteHeader lang={lang} path="/order" />
      <main>
        <div className="px-3 pt-1.5 sm:px-6">
          <div className="card-in relative isolate mx-auto max-w-2xl overflow-hidden rounded-[1.75rem] bg-cc-green px-5 pb-20 pt-7 text-white sm:px-8">
            <div aria-hidden className="absolute -end-16 -top-16 -z-10 size-56 rounded-full bg-cc-green-2" />
            <div aria-hidden className="absolute -start-20 -top-24 -z-10 size-52 rounded-full border-[16px] border-orange/70" />
            <h1 className="rise text-[2rem] font-bold leading-[1.8] sm:text-5xl [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-tight">{o.title}</h1>
            <p className="rise mt-1 max-w-[40ch] text-sm text-white/80 sm:text-base" style={{ "--d": "150ms" } as React.CSSProperties}>
              {o.lead}
            </p>
          </div>
        </div>
        <div className="relative mx-auto -mt-14 max-w-2xl px-3 pb-14 sm:px-6">
          <OrderSlip lang={lang} />
          <ShopLink lang={lang} />
        </div>
      </main>
      <SiteFooter lang={lang} />

    </div>
  );
}
