import Link from "next/link";
import { notFound } from "next/navigation";
import { Beef, Scale, Sprout, Milk, Factory, ArrowUpRight } from "lucide-react";
import { isLang } from "@/lib/site";
import { directory, hub, route } from "@/lib/livestock";
import { pageAlternates } from "@/lib/seo";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { ToolPageHero } from "@/components/tools/ToolPage";

type Props = { params: Promise<{ lang: string }> };
const titles = { ur: "بڑے جانوروں کے 11 کیلکولیٹر", en: "11 cattle & buffalo calculators" };

export async function generateMetadata({params}:Props){
  const {lang}=await params;
  if(isLang(lang)) return {title:titles[lang], alternates:pageAlternates(lang,hub)};
}

export default async function Livestock({params}:Props){
  const {lang}=await params;
  if(!isLang(lang)) notFound();
  const ur=lang==="ur";
  return <div className="bg-cc-cream text-cc-green">
    <SiteHeader lang={lang} path={hub}/>
    <main>
      <ToolPageHero title={titles[lang]} lead={ur?"جانور اور مقصد منتخب کریں۔ خوراک، وزن اور خرچ کا حساب ایک جگہ کریں۔":"Choose an animal or task to plan feed, growth and cost."}/>
      <div className="relative mx-auto -mt-14 max-w-6xl px-5 pb-16 sm:px-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {directory.map(([id,u,e,s,d],i)=>{
            const Icon=[Scale,Beef,Beef,Sprout,Milk,Sprout,Milk,Milk,Milk,Sprout,Factory][i];
            return <Link key={id} href={`/${lang}${route(id)}`} prefetch={false}
              className="lift group rounded-3xl border border-cc-line bg-white p-5 shadow-sm hover:border-orange focus-visible:outline-orange">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-cc-mint"><Icon size={23}/></span>
                <span className="latin text-sm font-bold text-cc-muted">{String(i+1).padStart(2,"0")}</span>
                <ArrowUpRight className="ms-auto text-orange-press rtl:-rotate-90" size={22}/>
              </div>
              <h2 className="mt-2 text-xl font-bold leading-[2.1]">{ur?u:e}</h2>
              <p className="text-sm leading-[2] text-cc-muted">{ur?s:d}</p>
            </Link>;
          })}
          <div className="grid content-center gap-3 rounded-3xl bg-cc-green p-5 font-bold text-white">
            {["blog","goat-kids","goat-feed","feed-balancing"].map((slug,i)=>
              <Link key={slug} className="text-sm leading-[2] underline underline-offset-4" href={`/${lang}/${slug}`}>
                {(ur?["تحقیقی بلاگز","بکری کے بچے","بکروں اور بکریوں کا راشن","گائے اور بھینس کا مشترکہ راشن"]:["Research guides","Goat kids","Adult goats","Mixed dairy herd"])[i]}
              </Link>)}
          </div>
        </div>
      </div>
    </main>
    <SiteFooter lang={lang}/>
  </div>;
}
