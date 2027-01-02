import { ArticleShare } from "@/components/ArticleShare";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DICT, isLang, whatsappLink } from "@/lib/site";
import { getBlogPost, BLOG_TEXT } from "@/lib/blog";
import { HOME_TEXT } from "@/lib/home-text";
import { getCatalog } from "@/lib/catalog";
import { buildOrganizationJsonLd, ogFor, SEO_TEXT } from "@/lib/seo";
import type { Metadata } from "next";
import { ProductCards } from "@/components/ProductCards";
import { BoriDrop } from "@/components/BoriDrop";
import { ArrowRight, BookOpen, Store } from "lucide-react";
import { stock } from "@/lib/feed-shop";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { PhoneIcon, WhatsAppIcon } from "@/components/Icons";
import { HeroVideo } from "@/components/HeroVideo";
import { VideoStage } from "@/components/VideoStage";

const WHY_ICONS = ["🌾", "💰", "🧮", "🚚"];

// Home page, 2026 redesign (CowCare / Milko look): a rounded farm hero with
// the bori dropping in, why-us cards, best-selling feeds, videos, how to
// order, a help box, and an order bar pinned to the bottom on phones.
// Home's own share tags (the layout no longer gives every page the home ones).
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return ogFor(lang, "", SEO_TEXT[lang].homeTitle, SEO_TEXT[lang].homeDesc);
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = DICT[lang];
  const h = HOME_TEXT[lang];
  const featured = getBlogPost("silage-wheat-straw-dairy-feeding", lang);
  const { products, settings: s } = await getCatalog();
  const feed = products[0];
  const jsonLd = buildOrganizationJsonLd(lang, s);

  const clips = [
    { src: "/media/feeding.mp4", poster: "/media/posters/feeding.jpg", title: t.videos.clips[0] },
    { src: "/media/mill.mp4", poster: "/media/posters/mill.jpg", title: t.videos.clips[1] },
    { src: "/media/promo-vertical.mp4", poster: "/media/posters/promo-vertical.jpg", title: t.videos.clips[2], tall: true },
    { src: "/media/story-buffalo.mp4", poster: "/media/posters/story-buffalo.jpg", title: t.videos.clips[3] },
    { src: "/media/story-mill.mp4", poster: "/media/posters/story-mill.jpg", title: t.videos.clips[4] },
  ];
  const heading =
    "text-[1.6rem] font-bold leading-[1.8] text-cc-green sm:text-4xl [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-tight [html[lang=en]_&]:tracking-[-0.02em]";

  return (
    <div className="bg-cc-cream text-[#16211b]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader lang={lang} />

      <main>
        <div className="no-print px-3 pb-2 pt-1.5 sm:px-6">
          <Link
            href={`/${lang}/shop`}
            className="group mx-auto flex min-h-16 max-w-6xl items-center justify-center gap-3 rounded-2xl bg-cc-yellow px-3 py-2 text-center font-bold text-cc-green transition-colors hover:bg-yellow-300 focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-5 sm:text-xl"
          >
            <Store aria-hidden size={24} className="shrink-0" />
            <span className="leading-loose">
              {lang === "ur" ? `تمام ${stock.length} آئٹمز کے ریٹ دیکھیں اور آرڈر دیں`
                : lang === "ar" ? `تصفّح أسعار الأصناف الـ${stock.length} واطلب الآن`
                : `View prices and order all ${stock.length} items`}
            </span>
            <ArrowRight aria-hidden size={22} className="shrink-0 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </div>
        <div className="px-3 pb-2 sm:px-6">
          <Link href={`/${lang}/milk-mandi`} className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 rounded-2xl bg-cc-green px-5 py-3 font-bold leading-loose text-white">
            {lang==="ur"?"کراچی دودھ منڈی • صبح اور شام کے ریٹ اور بل":lang==="ar"?"سوق حليب كراتشي • الأسعار والفاتورة":"Karachi milk market • Morning & evening rates and bill"}
            <ArrowRight size={22} className="shrink-0 rtl:rotate-180" aria-hidden/>
          </Link>
        </div>
        {featured && (
          <div className="px-3 pb-1 sm:px-6">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 rounded-2xl border border-cc-line bg-cc-mint px-3 py-2 sm:gap-4 sm:px-6">
            <Link
              href={`/${lang}/blog/${featured.slug}`}
              className="group flex min-w-0 flex-1 basis-52 items-center gap-2 rounded-xl py-1 text-cc-green focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-5"
            >
              <BookOpen aria-hidden size={24} className="hidden shrink-0 sm:block" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 lg:flex-row lg:items-center lg:gap-5">
                <span className="text-sm leading-loose">{featured.subtitle[lang]}</span>
                <span className="font-bold leading-loose group-hover:underline sm:text-lg">{featured.title}</span>
              </span>
              <span className="hidden font-bold sm:inline">{BLOG_TEXT[lang].readMore}</span>
              <ArrowRight aria-hidden size={22} className="shrink-0 rtl:rotate-180" />
            </Link>
            <ArticleShare compact lang={lang} slug={featured.slug} title={featured.title} />
            </div>
          </div>
        )}
        {/* HERO */}
        <section className="px-3 pt-1.5 sm:px-6">
          <div className="card-in relative isolate mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] text-white lg:rounded-[2.25rem]">
            <div className="ken-burns absolute inset-0 -z-20">
              <Image src="/media/posters/mill.jpg" alt="" fill priority sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover object-[center_30%]" />
            </div>
            <div className="absolute inset-0 -z-20 hidden lg:block">
              <HeroVideo src="/media/feeding.mp4" />
            </div>
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(22_59_38/0.92)_0%,rgb(22_59_38/0.72)_42%,rgb(22_59_38/0.15)_70%,rgb(22_59_38/0.55)_100%)] lg:bg-[linear-gradient(90deg,rgb(22_59_38/0.25)_0%,rgb(22_59_38/0.75)_55%,rgb(22_59_38/0.94)_100%)] lg:rtl:bg-[linear-gradient(270deg,rgb(22_59_38/0.25)_0%,rgb(22_59_38/0.75)_55%,rgb(22_59_38/0.94)_100%)]"
            />
            <div className="grid px-5 pt-7 sm:px-10 lg:min-h-[36rem] lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-6 lg:px-14 lg:py-10">
              <div>
                <h1 className="rise text-[2.15rem] font-bold leading-[1.75] sm:text-5xl lg:text-6xl [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-[1.08] [html[lang=en]_&]:tracking-[-0.03em]" style={{ "--d": "250ms" } as React.CSSProperties}>
                  {h.hero.a}
                  <br />
                  <em className="not-italic text-cc-yellow">{h.hero.em}</em> {h.hero.b}
                </h1>
                <p className="rise mt-2 max-w-[34ch] text-[0.95rem] text-white/85 sm:text-lg" style={{ "--d": "400ms" } as React.CSSProperties}>
                  {h.hero.lead}
                </p>
                <a
                  href={whatsappLink(t.order.msg, s.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rise shine mt-5 inline-flex h-[3.25rem] items-center gap-2 rounded-full bg-cc-yellow px-6 text-[0.95rem] font-bold text-cc-green transition-transform hover:scale-[1.03] sm:text-lg"
                  style={{ "--d": "550ms" } as React.CSSProperties}
                >
                  <WhatsAppIcon className="size-5" />
                  {h.hero.cta}
                </a>
              </div>
              <div className="flex justify-center pb-4 pt-2 lg:pb-0">
                <BoriDrop product={feed} alt={feed.name[lang]} priority className="h-[19rem] sm:h-[24rem] lg:h-[30rem]" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-cc-mint px-5 py-6 text-cc-green">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
            <Link href={`/${lang}/livestock-calculators`} className="group">
              <h2 className="text-xl font-bold leading-loose group-hover:underline">{lang === "ar" ? "استعرض 11 حاسبة للماشية" : lang==="ur"?"بڑے جانوروں کے 11 کیلکولیٹر کھولیں":"Explore 11 cattle calculators"}</h2>
              <p className="text-sm leading-loose">{lang === "ar" ? "التسمين والعجول والعجلات والأبقار الحلوب والجاموس وتركيب الأعلاف" : lang==="ur"?"قربانی، بچھڑے، ہیفر، دودھ والی گائے، بھینس اور ونڈا فارمولیشن":"Fattening, calves, heifers, dairy cows, buffalo and feed formulation"}</p>
            </Link>
            <Link href={`/${lang}/blog`} className="rounded-full bg-cc-green px-5 py-3 font-bold text-white">{lang === "ar" ? "اقرأ أدلة التغذية" : lang==="ur"?"تحقیقی مضامین پڑھیں":"Read feeding guides"}</Link>
          </div>
        </section>

        {/* WHY */}
        <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:pt-20">
          <h2 className={heading}>{h.why.title}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
            {t.why.items.map((w, i) => (
              <li key={w.t} className="lift rounded-[1.1rem] border border-cc-line bg-white p-3.5 lg:p-5">
                <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-cc-mint text-lg">
                  {WHY_ICONS[i]}
                </span>
                <h3 className="mt-2 text-[0.95rem] font-bold text-cc-green [html[lang=ur]_&]:leading-[1.9]">{w.t}</h3>
                <p className="text-xs text-cc-muted ur-tight sm:text-sm">{w.d}</p>
                {i === 2 && (
                  <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                    {[
                      { href: `/${lang}/feed-balancing`, label: t.why.balance.pk },
                      { href: `/${lang}/hf-feed-balancing`, label: t.why.balance.hf },
                    ].map((b) => (
                      <Link
                        key={b.href}
                        href={b.href}
                        className="flex min-h-9 items-center justify-center rounded-full bg-cc-green px-3 py-1.5 text-center text-xs font-bold leading-tight text-white hover:bg-cc-green-2 [html[lang=ur]_&]:leading-[1.6]"
                      >
                        {b.label}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* PRODUCTS */}
        <section id="products" className="mt-12 scroll-mt-20 rounded-t-[2rem] bg-cc-beige lg:mt-20 lg:rounded-t-[3rem]">
          <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 lg:pb-20 lg:pt-16">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className={heading}>{h.products.title}</h2>
                <p className="text-sm text-cc-muted sm:text-base">{h.products.lead}</p>
              </div>
              <Link href={`/${lang}/order`} className="hidden h-11 items-center rounded-full bg-cc-green px-5 font-bold text-white hover:bg-cc-green-2 md:flex">
                {h.menu.order}
              </Link>
            </div>
            <div className="mt-5">
              <ProductCards lang={lang} />
            </div>
          </div>
        </section>

        {/* VIDEOS */}
        <section className="bg-cc-green text-white">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-[1.6rem] font-bold leading-[1.8] sm:text-4xl [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-tight">{t.videos.title}</h2>
              <p className="max-w-[40ch] text-white/70">{t.videos.lead}</p>
            </div>
            <VideoStage clips={clips} playLabel={t.videos.play} />
          </div>
        </section>

        {/* HOW TO ORDER */}
        <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:pt-20">
          <h2 className={heading}>{h.steps.title}</h2>
          <ol className="mt-4 grid gap-3 rounded-[1.5rem] bg-white p-4 sm:p-6 md:grid-cols-3">
            {h.steps.items.map((s, i) => (
              <li key={s.t} className="flex items-center gap-3">
                <span className="latin grid size-12 shrink-0 place-items-center rounded-full bg-cc-mint text-lg font-extrabold text-cc-green">{i + 1}</span>
                <span>
                  <span className="block font-bold text-cc-green [html[lang=ur]_&]:leading-[1.9]">{s.t}</span>
                  <span className="block text-xs text-cc-muted ur-tight sm:text-sm">{s.d}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* HELP */}
        <section className="mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 lg:pb-20 lg:pt-20">
          <div className="grid gap-5 rounded-[1.75rem] bg-cc-green p-5 text-white sm:p-8 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <h2 className="text-[1.6rem] font-bold leading-[1.8] sm:text-4xl [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-tight">{h.help.title}</h2>
              <p className="text-sm text-[#b9d3c2] sm:text-base">{h.help.lead}</p>
            </div>
            <ul className="grid gap-2.5">
              {[
                { href: `tel:${s.phoneTel}`, icon: <PhoneIcon className="size-4" />, label: h.help.call, extra: s.phoneDisplay },
                { href: whatsappLink(undefined, s.whatsapp), icon: <WhatsAppIcon className="size-4" />, label: h.help.ask, ext: true },
                { href: `/${lang}/feed-balancing`, icon: <span aria-hidden>🧮</span>, label: h.help.tool },
              ].map((x) => (
                <li key={x.label}>
                  <a
                    href={x.href}
                    {...(x.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.07] px-3 py-2.5 transition-colors hover:bg-white/[0.14]"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-cc-yellow text-cc-green">{x.icon}</span>
                    <span className="font-semibold ur-tight">{x.label}</span>
                    {x.extra && <span className="latin font-bold">{x.extra}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />

    </div>
  );
}
