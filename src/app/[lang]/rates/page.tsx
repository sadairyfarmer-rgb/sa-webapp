import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DICT, formatRs, isLang, whatsappLink } from "@/lib/site";
import { getCatalog } from "@/lib/catalog";
import { SEO_TEXT, SITE_URL, ogFor, pageAlternates, pageJsonLd } from "@/lib/seo";
import { ShopLink } from "@/components/ShopLink";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { PrintButton } from "@/components/PrintButton";
import { WhatsAppIcon } from "@/components/Icons";
import { Ticker } from "@/components/Ticker";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: SEO_TEXT[lang].ratesTitle,
    description: SEO_TEXT[lang].ratesDesc,
    alternates: pageAlternates(lang, "/rates"),
    ...ogFor(lang, "/rates", SEO_TEXT[lang].ratesTitle, SEO_TEXT[lang].ratesDesc),
  };
}

export default async function RatesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = DICT[lang];
  const { products, settings } = await getCatalog();

  const shareText = [
    t.rates.shareText,
    ...products.map((p) => `• ${p.name[lang]}: ${formatRs(p.price)} / ${p.unit[lang]}`),
    `${t.contact.phone}: ${settings.phoneDisplay}`,
    SITE_URL,
  ].join("\n");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            pageJsonLd({
              lang,
              path: "/rates",
              name: SEO_TEXT[lang].ratesTitle,
              description: SEO_TEXT[lang].ratesDesc,
              crumb: t.rates.title,
              extra: {
                mainEntity: {
                  "@type": "ItemList",
                  itemListElement: products.map((p, i) => ({
                    "@type": "ListItem",
                    position: i + 1,
                    item: {
                      "@type": "Product",
                      name: p.name[lang],
                      url: `${SITE_URL}/${lang}/products/${p.id}`,
                      offers: { "@type": "Offer", price: p.price, priceCurrency: "PKR", availability: "https://schema.org/InStock" },
                    },
                  })),
                },
              },
            }),
          ),
        }}
      />
      <SiteHeader lang={lang} path="/rates" />
      <div className="bg-ink text-white">
        <div className="mx-auto max-w-3xl px-4 pb-14 pt-14 sm:px-6 lg:pt-20">
          <h1 className="text-5xl font-black tracking-[-0.04em] sm:text-7xl [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:leading-[1.5] [html[lang=ur]_&]:tracking-normal">
            {t.rates.title}
          </h1>
          <p className="mt-4 max-w-[56ch] text-lg text-white/75">{t.rates.lead}</p>
        </div>
      </div>
      <Ticker lang={lang} />
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-6 sm:px-6">
        <ShopLink lang={lang} />
        <table className="mt-6 w-full border-collapse text-start">
          <thead>
            <tr className="border-b-2 border-ink text-sm text-muted">
              <th scope="col" className="py-3 text-start font-semibold">{t.rates.item}</th>
              <th scope="col" className="py-3 text-start font-semibold">{t.rates.unit}</th>
              <th scope="col" className="py-3 text-end font-semibold">{t.rates.price}</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-line">
                <th scope="row" className="py-5 text-start">
                  <span className="block text-lg font-extrabold text-ink">{p.name[lang]}</span>
                  <span className="latin text-sm text-muted">
                    {p.specs.map((s) => s.value).join(" · ")}
                  </span>
                </th>
                <td className="py-5 text-muted">{p.unit[lang]}</td>
                <td className="latin py-6 text-end text-3xl font-black tracking-[-0.03em] text-ink sm:text-4xl">
                  {formatRs(p.price)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="no-print mt-10 flex flex-wrap gap-3">
          <a
            href={whatsappLink(shareText, settings.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center gap-2 rounded-xl bg-green px-5 font-bold text-white hover:bg-green-deep"
          >
            <WhatsAppIcon className="size-5" />
            {t.rates.share}
          </a>
          <PrintButton label={t.rates.print} />
          <Link
            href={`/${lang}`}
            className="flex h-12 items-center rounded-xl bg-orange px-5 font-bold text-ink hover:bg-orange-hi"
          >
            {t.rates.order}
          </Link>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
