import Link from "next/link";
import { guides } from "@/lib/livestock-guides";
import type { PublicLang } from "@/lib/site";

export function ResearchLinks({ lang, tool }: { lang: PublicLang; tool: string }) {
  const related = guides.filter((guide) => guide.tool === tool);
  if (!related.length) return null;
  return (
    <aside className="no-print mx-auto max-w-6xl px-4 pb-12 sm:px-6">
      <h2 className="mb-4 text-xl font-bold text-cc-green">{lang === "ar" ? "طريقة استخدام الأرقام" : lang === "ur" ? "اس حساب کو سمجھیں" : "How to use these figures"}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {related.map((g) => (
          <Link key={g.slug} href={`/${lang}/blog/${g.slug}`}
            className="rounded-2xl border border-cc-line bg-white px-5 py-4 font-bold text-cc-green hover:underline"
            style={{ lineHeight: lang === "ur" ? 2.25 : 1.6 }}>
            {g[lang][0]}
          </Link>
        ))}
      </div>
    </aside>
  );
}
