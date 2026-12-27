import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/site";
import { blogPosts, BLOG_TEXT } from "@/lib/blog";
import { SITE_URL, ogFor, pageAlternates, pageJsonLd } from "@/lib/seo";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = BLOG_TEXT[lang];
  return {
    title: t.title,
    description: t.lead,
    alternates: pageAlternates(lang, "/blog"),
    ...ogFor(lang, "/blog", t.title, t.lead),
  };
}

export default async function BlogIndexPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = BLOG_TEXT[lang];

  return (
    <div className="bg-cc-cream text-[#16211b]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd({ lang, path: "/blog", type: "Blog", name: t.title, description: t.lead, crumb: t.title, extra: { blogPost: blogPosts(lang).map((p) => ({ "@type": "BlogPosting", headline: p.title, datePublished: p.publishedAt, url: `${SITE_URL}/${lang}/blog/${p.slug}` })) } })) }} />
      <SiteHeader lang={lang} path="/blog" />
      <main>
        <div className="px-3 pt-1.5 sm:px-6">
          <div className="card-in relative isolate mx-auto max-w-5xl overflow-hidden rounded-[1.75rem] bg-cc-green px-5 pb-16 pt-8 text-white sm:px-10">
            <div aria-hidden className="absolute -end-16 -top-16 -z-10 size-56 rounded-full bg-cc-green-2" />
            <div aria-hidden className="absolute -start-20 -top-24 -z-10 size-52 rounded-full border-[16px] border-orange/70" />
            <h1 className="rise text-[2rem] font-bold leading-[1.8] sm:text-5xl [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-tight">
              {t.title}
            </h1>
            <p className="rise mt-2 max-w-[52ch] text-sm text-white/80 sm:text-base" style={{ "--d": "150ms" } as React.CSSProperties}>
              {t.lead}
            </p>
          </div>
        </div>

        <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid gap-5">
            {blogPosts(lang).map((post) => (
              <article
                key={post.slug}
                dir={lang === "ar" || (post.guide && lang === "ur") ? "rtl" : "ltr"}
                className="lift rounded-[1.5rem] border border-cc-line bg-white p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-cc-muted">
                  <time dateTime={post.publishedAt}>{post.publishedAt}</time>
                  <span aria-hidden>·</span>
                  <span>{post.readingTime[lang]}</span>
                </div>
                <h2 className="mt-2 text-2xl font-extrabold text-cc-green sm:text-3xl" style={lang === "ar" || (post.guide && lang === "ur") ? { lineHeight: 2.1 } : undefined}>
                  <Link href={`/${lang}/blog/${post.slug}`} className="hover:underline underline-offset-4">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm font-medium text-cc-muted">{post.subtitle[lang]}</p>
                <p style={lang === "ar" || (post.guide && lang === "ur") ? { lineHeight: 2.35 } : undefined} className="mt-3 text-base leading-relaxed text-[#25332b]">{post.intro}</p>
                <div className="mt-5">
                  <Link
                    href={`/${lang}/blog/${post.slug}`}
                    className="inline-flex h-11 items-center rounded-full bg-cc-green px-5 text-sm font-bold text-white transition-colors hover:bg-cc-green-2"
                  >
                    {t.readMore}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
