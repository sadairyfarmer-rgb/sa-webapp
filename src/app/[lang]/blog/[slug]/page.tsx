import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/site";
import { BLOG_POSTS, BLOG_TEXT, getBlogPost, type BlogLink } from "@/lib/blog";
import { DEFAULT_OG_IMAGE, SITE_URL, pageAlternates } from "@/lib/seo";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

type Params = Promise<{ lang: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  const post = getBlogPost(slug);
  if (!isLang(lang) || !post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: pageAlternates(lang, `/blog/${post.slug}`),
    openGraph: {
      type: "article",
      publishedTime: post.publishedAt,
      title: post.title,
      description: post.description,
      url: `/${lang}/blog/${post.slug}`,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

function InlineLink({ link, lang }: { link: BlogLink; lang: string }) {
  const cls = "font-bold text-cc-green underline decoration-cc-green/40 underline-offset-4 hover:decoration-cc-green";
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={cls}>
        {link.label}
      </a>
    );
  }
  // Internal links are written as /ur/...; keep the reader in their language.
  const href = link.href.replace(/^\/(ur|en)(?=\/|$)/, `/${lang}`);
  return (
    <Link href={href} className={cls}>
      {link.label}
    </Link>
  );
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { lang, slug } = await params;
  const post = getBlogPost(slug);
  if (!isLang(lang) || !post) notFound();
  const t = BLOG_TEXT[lang];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: "SA Dairies & Feeds", url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: "SA Dairies & Feeds",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/logo-full.png` },
    },
    mainEntityOfPage: `${SITE_URL}/${lang}/blog/${post.slug}`,
    image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
  };

  return (
    <div className="bg-cc-cream text-[#16211b]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader lang={lang} path={`/blog/${post.slug}`} />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
        <Link
          href={`/${lang}/blog`}
          className="inline-flex items-center gap-2 text-sm font-bold text-cc-green hover:underline underline-offset-4"
        >
          ← {t.back}
        </Link>

        <article dir="ltr" className="mt-5 rounded-[1.75rem] border border-cc-line bg-white p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-cc-muted">
            <time dateTime={post.publishedAt}>{post.publishedAt}</time>
            <span aria-hidden>·</span>
            <span>{post.readingTime[lang]}</span>
            <span aria-hidden>·</span>
            <span>SA Dairies &amp; Feeds</span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-cc-green sm:text-4xl">
            {post.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#25332b] sm:text-lg">{post.intro}</p>

          <div className="mt-8 space-y-8">
            {post.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-extrabold text-cc-green sm:text-2xl">{section.heading}</h2>

                {section.paragraphs && (
                  <div className="mt-3 space-y-3 text-base leading-relaxed text-[#25332b]">
                    {section.paragraphs.map((p, idx) => (
                      <p key={idx}>
                        {p.text}
                        {p.link && <InlineLink link={p.link} lang={lang} />}
                        {p.after}
                      </p>
                    ))}
                  </div>
                )}

                {section.bullets && (
                  <ul className="mt-4 space-y-3">
                    {section.bullets.map((b) => (
                      <li key={b.title} className="rounded-2xl bg-cc-cream/70 p-4 text-base leading-relaxed text-[#25332b]">
                        <strong className="text-cc-green">{b.title}</strong> {b.body}
                        {b.link && <InlineLink link={b.link} lang={lang} />}
                        {b.after}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <p className="mt-8 rounded-2xl border border-cc-line bg-cc-mint/40 p-5 text-base font-medium leading-relaxed text-[#16211b]">
            {post.conclusion}
          </p>
        </article>

        <section className="mt-8 rounded-[1.75rem] bg-cc-green p-6 text-white sm:p-8">
          <h2 className="text-2xl font-bold sm:text-3xl">{t.ctaTitle}</h2>
          <p className="mt-2 max-w-[56ch] text-sm text-white/80 sm:text-base">{t.ctaLead}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={`/${lang}/tools`}
              className="inline-flex h-11 items-center rounded-full bg-cc-yellow px-5 text-sm font-bold text-cc-green hover:scale-[1.02] transition-transform"
            >
              {t.ctaTools}
            </Link>
            <Link
              href={`/${lang}/farm-cost`}
              className="inline-flex h-11 items-center rounded-full border border-white/25 bg-white/10 px-5 text-sm font-bold text-white hover:bg-white/20 transition-colors"
            >
              {t.ctaFarmCost}
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}
