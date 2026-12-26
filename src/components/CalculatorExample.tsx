import Link from "next/link";
import type { PublicLang } from "@/lib/site";
import { getBlogPost } from "@/lib/blog";
import { searchCopy } from "@/lib/calculator-search";
import { hub, type Kind } from "@/lib/livestock";

export function CalculatorExample({lang,id}:{lang:PublicLang;id:Kind}) {
  const {question,answer}=searchCopy[id][lang];
  const ur=lang==="ur";
  return <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
    <div className="rounded-3xl border border-cc-line bg-white p-5 text-cc-green sm:p-8">
      <p className="text-sm font-bold leading-loose">{lang === "ar" ? "مثال حسابي بأرقام افتراضية" : ur?"فرضی اعداد سے حساب کی مثال":"Worked example with sample figures"}</p>
      <h2 className="my-2 text-xl font-bold leading-loose">{question}</h2>
      <p className="max-w-3xl leading-loose">{answer}</p>
      <nav aria-label={lang === "ar" ? "قراءات ذات صلة" : ur?"متعلقہ رہنمائی":"Related reading"} className="mt-5 grid gap-3 border-t border-cc-line pt-4 font-bold leading-loose">
        {searchCopy[id].blogs.map(slug=>{
          const post=getBlogPost(slug,lang);
          if(!post)return null;
          const label=ur && !post.guide ? (id==="qurbani-feed"?"عید تک قربانی کے جانور کی تیاری (انگریزی)":"دودھ، سٹارٹر اور دودھ چھڑانے کی رہنمائی (انگریزی)") : post.title;
          return <Link key={slug} href={`/${lang}/blog/${slug}`} className="underline underline-offset-4">{label}</Link>;
        })}
        <Link href={`/${lang}${hub}`}>{lang === "ar" ? "عرض جميع الحاسبات الـ11" : ur?"تمام 11 کیلکولیٹر دیکھیں":"Explore all 11 calculators"}</Link>
      </nav>
    </div>
  </section>;
}
