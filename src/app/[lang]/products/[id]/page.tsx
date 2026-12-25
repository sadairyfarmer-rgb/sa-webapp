import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DICT, formatRs, isLang, whatsappLink } from "@/lib/site";
import { getCatalog } from "@/lib/catalog";
import { DEFAULT_OG_IMAGE, SEO_TEXT, buildProductJsonLd, pageAlternates } from "@/lib/seo";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { BoriDrop } from "@/components/BoriDrop";
import { ProductOrder } from "@/components/ProductOrder";
import { ProductArt } from "@/components/ProductArt";
import { ArrowIcon } from "@/components/Icons";

// Products come from the database: the ones known at build time are built
// ahead, and one added later on /admin is built on its first visit.
export const dynamicParams = true;

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ id: p.id }));
}

type Params = Promise<{ lang: string; id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, id } = await params;
  const { products } = await getCatalog();
  const p = products.find((x) => x.id === id);
  if (!isLang(lang) || !p) return {};
  const description = `${p.purpose[lang]} · ${formatRs(p.price)} / ${p.unit[lang]}. ${p.description[lang]} ${SEO_TEXT[lang].productTail}`;
  const image = p.photo || DEFAULT_OG_IMAGE;
  return {
    title: p.name[lang],
    description,
    alternates: pageAlternates(lang, `/products/${p.id}`),
    openGraph: {
      title: `${p.name[lang]} · SA Dairies & Feeds`,
      description,
      url: `/${lang}/products/${p.id}`,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: `${p.name[lang]} · SA Dairies & Feeds`,
      description,
      images: [image],
    },
  };
}

// Single product in the "spotlight" style: deep green stage, the product drops
// in, spec numbers at display size, order bar pinned to the bottom on phones.
export default async function ProductPage({ params }: { params: Params }) {
  const { lang, id } = await params;
  const { products, settings } = await getCatalog();
  const p = products.find((x) => x.id === id);
  if (!isLang(lang) || !p) notFound();
  const t = DICT[lang];

  const specs = [
    ...p.specs.map((s) => ({ value: s.value, label: s.label[lang] })),
    ...(p.kg ? [{ value: formatRs(Math.round((p.price / p.kg) * 10) / 10), label: t.product.perKg }] : []),
  ];
  const ring = `${t.product.ring} · ${settings.phoneDisplay} · `;
  const others = products.filter((x) => x.id !== p.id);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildProductJsonLd(lang, p)) }}
      />
      <SiteHeader lang={lang} path={`/products/${p.id}`} />
      <main className="overflow-x-clip bg-[#062f18] text-white">
        <div className="bg-[radial-gradient(80%_60%_at_50%_40%,#17703f_0%,var(--color-green-deep)_50%,#062f18_100%)] lg:bg-[radial-gradient(45%_70%_at_30%_50%,#17703f_0%,var(--color-green-deep)_50%,#062f18_100%)]">
          <div className="mx-auto grid max-w-6xl gap-2 px-4 pt-4 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-14 lg:py-14">
            {/* STAGE */}
            <div>
              <Link href={`/${lang}#products`} className="inline-flex items-center gap-2 rounded-lg text-sm text-white/75 hover:text-white">
                <ArrowIcon className="size-4 ltr:rotate-180" />
                {t.product.all}
              </Link>
              <div data-drop className="relative mx-auto mt-2 flex h-[25rem] max-w-md items-center justify-center sm:h-[30rem]">
                <div aria-hidden className="after-drop absolute aspect-square w-[85%] rounded-full border border-dashed border-white/20" />
                {p.kg && (
                  <div aria-hidden className="after-drop absolute inset-y-[12%] right-1 border-r border-white/25">
                    <span className="latin absolute right-1.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold tracking-[0.12em] text-white/70 [writing-mode:vertical-rl]">
                      {p.kg} KG
                    </span>
                  </div>
                )}
                <BoriDrop product={p} alt={p.name[lang]} priority className="h-[23rem] sm:h-[27rem]" />
                <a
                  href={whatsappLink(`${t.order.msg}\n• ${p.name[lang]} — ${formatRs(p.price)} / ${p.unit[lang]}`, settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="badge-pop absolute bottom-6 left-0 grid size-28 place-items-center rounded-full bg-orange text-ink shadow-[0_14px_30px_rgba(0,0,0,0.35)] transition-colors hover:bg-orange-hi sm:size-32"
                >
                  <svg viewBox="0 0 104 104" aria-hidden className="badge-spin absolute inset-0">
                    <defs>
                      <path id="badge-ring" d="M52 52 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0" />
                    </defs>
                    <text fontFamily="Montserrat, sans-serif" fontSize="8.4" fontWeight="800" letterSpacing="2.2" fill="currentColor">
                      <textPath href="#badge-ring">{ring}</textPath>
                    </text>
                  </svg>
                  <span className="relative text-sm font-bold">{t.product.order}</span>
                </a>
              </div>
            </div>

            {/* INFO */}
            <div className="pb-6">
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-0.5 text-sm font-bold">{p.purpose[lang]}</span>
              <h1 className="mt-3 text-5xl font-black tracking-[-0.04em] sm:text-6xl [html[lang=ur]_&]:text-4xl sm:[html[lang=ur]_&]:text-5xl [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:leading-[1.7] [html[lang=ur]_&]:tracking-normal">
                {p.name[lang]}
              </h1>
              <p className="mt-2 max-w-[46ch] text-white/75">{p.description[lang]}</p>
              <div className="mt-6">
                <ProductOrder lang={lang} id={p.id} />
              </div>
              <dl className="mt-2 grid grid-cols-2">
                {specs.map((s, i) => (
                  <div key={s.label} className={`flex flex-col-reverse border-b border-white/15 py-4 ${i % 2 === 0 ? "border-e pe-4" : "ps-4"}`}>
                    <dt className="mt-1.5 text-xs text-white/70">{s.label}</dt>
                    <dd className="latin text-3xl font-black tracking-[-0.04em] text-orange-hi">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:py-20">
          <div>
            <h2 className="text-3xl font-black tracking-tight [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:tracking-normal">{t.steps.title}</h2>
            <ol className="mt-6 grid gap-4">
              {t.steps.items.map((s, i) => (
                <li key={s} className="flex items-baseline gap-4">
                  <span className="latin text-4xl font-black leading-none text-orange">{i + 1}</span>
                  <span className="text-lg">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          {p.poster && (
            <div className="relative h-80 overflow-hidden rounded-[1.75rem] sm:h-96">
              <Image src={p.poster} alt={t.product.poster} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover object-[center_40%]" />
            </div>
          )}
        </div>

        <div className="border-t border-white/15">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <h2 className="text-2xl font-black tracking-tight [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:tracking-normal">{t.product.others}</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {others.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/${lang}/products/${o.id}`}
                    className="flex items-center gap-4 rounded-2xl border border-white/15 p-3 transition-colors hover:border-orange hover:bg-white/5"
                  >
                    {o.photo ? (
                      <Image src={o.photo} alt="" width={900} height={1024} sizes="80px" className="h-20 w-auto" />
                    ) : (
                      <ProductArt product={o} className="h-20 w-auto text-white" />
                    )}
                    <span>
                      <span className="block text-lg font-bold">{o.name[lang]}</span>
                      <span className="latin block text-xl font-black text-orange-hi">{formatRs(o.price)}</span>
                    </span>
                    <ArrowIcon className="ms-auto size-5 rtl:-scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
      <SiteFooter lang={lang} />
      {/* room for the fixed order bar on phones */}
      <div aria-hidden className="h-20 bg-ink lg:hidden" />
    </>
  );
}
