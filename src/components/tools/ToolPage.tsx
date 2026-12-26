import type { PublicLang } from "@/lib/site";
import { SITE_URL } from "@/lib/seo";

// Shared pieces for a tool's own page: the green hero and the structured
// data (free web app + breadcrumb) Google and AI search read.

export function ToolPageHero({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="px-3 pt-1.5 sm:px-6">
      <div className="card-in relative isolate mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] bg-cc-green px-5 pb-20 pt-7 text-white sm:px-8">
        <div aria-hidden className="absolute -end-16 -top-16 -z-10 size-56 rounded-full bg-cc-green-2" />
        <div aria-hidden className="absolute -start-20 -top-24 -z-10 size-52 rounded-full border-[16px] border-orange/70" />
        {/* Urdu (nastaliq) needs tall lines, or wrapped lines run into each other. */}
        <h1 className="rise text-[1.75rem] font-bold leading-[2.1] sm:text-5xl sm:leading-[1.9] [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-tight">{title}</h1>
        <p className="rise mt-2 max-w-[60ch] text-sm leading-[2.1] text-white/80 sm:text-base [html[lang=en]_&]:leading-relaxed" style={{ "--d": "150ms" } as React.CSSProperties}>
          {lead}
        </p>
      </div>
    </div>
  );
}

export function toolPageJsonLd({ lang, path, name, desc, crumb }: { lang: PublicLang; path: string; name: string; desc: string; crumb: string }) {
  const url = `${SITE_URL}/${lang}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name,
        description: desc,
        url,
        inLanguage: lang === "ar" ? "ar" : lang === "ur" ? "ur-PK" : "en-PK",
        isAccessibleForFree: true,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any (web browser)",
        offers: { "@type": "Offer", price: "0", priceCurrency: "PKR" },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: lang === "ar" ? "الرئيسية" : lang === "ur" ? "ہوم" : "Home", item: `${SITE_URL}/${lang}` },
          { "@type": "ListItem", position: 2, name: crumb, item: url },
        ],
      },
    ],
  };
}
