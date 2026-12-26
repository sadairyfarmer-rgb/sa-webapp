import { searchCopy } from "@/lib/calculator-search";
import { SITE_URL } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Beef, Scale, Sprout, Milk, Factory, ArrowUpRight } from "lucide-react";
import { isLang } from "@/lib/site";
import { directory, hub, route } from "@/lib/livestock";
import { pageAlternates } from "@/lib/seo";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { ToolPageHero } from "@/components/tools/ToolPage";

type Props = { params: Promise<{ lang: string }> };
const titles = { ur: "بڑے جانوروں کے 11 کیلکولیٹر", ar: "11 حاسبة للأبقار والجاموس", en: "11 cattle & buffalo calculators" };

const descriptions = {
  ur:"قربانی، بچھڑے، ہیفر، دودھ والی گائے اور بھینس کے لیے خوراک منتخب کریں۔ ونڈا، توڑی، سائلج اور سبز چارے کا بجٹ پاکستانی روپے میں دیکھیں۔",
  ar: "اختر من بين 11 حاسبة لتقدير نمو العجول وعلائق الحليب وتسمين الأضاحي وتكلفة العلف المركز بالروبية الباكستانية.",
  en:"Choose from 11 cattle and buffalo calculators for Pakistan. Plan calf growth, dairy rations, Qurbani feed and wanda costs in rupees."
};

export async function generateMetadata({params}:Props){
  const {lang}=await params;
  if(isLang(lang)) return {title:titles[lang], description:descriptions[lang], alternates:pageAlternates(lang,hub)};
}

export default async function Livestock({params}:Props){
  const {lang}=await params;
  if(!isLang(lang)) notFound();
  const ur=lang==="ur";
  return <div className="bg-cc-cream text-cc-green">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
      "@context":"https://schema.org","@type":"ItemList",name:titles[lang],numberOfItems:directory.length,
      itemListElement:directory.map(([id,u,e],i)=>({"@type":"ListItem",position:i+1,name:lang==="ar"?searchCopy[id].ar.title:ur?u:e,url:`${SITE_URL}/${lang}${route(id)}`}))
    })}}/>
    <SiteHeader lang={lang} path={hub}/>
    <main>
      <ToolPageHero title={titles[lang]} lead={descriptions[lang]}/>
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
              <h2 className="mt-2 text-xl font-bold leading-[2.1]">{lang==="ar"?searchCopy[id].ar.title:ur?u:e}</h2>
              <p className="text-sm leading-[2] text-cc-muted">{lang==="ar"?searchCopy[id].ar.desc:ur?s:d}</p>
            </Link>;
          })}
          <div className="grid content-center gap-3 rounded-3xl bg-cc-green p-5 font-bold text-white">
            {["blog","goat-kids","goat-feed","feed-balancing"].map((slug,i)=>
              <Link key={slug} className="text-sm leading-[2] underline underline-offset-4" href={`/${lang}/${slug}`}>
                {(lang==="ar"?["دليل البحوث","الجداء","الماعز البالغ","قطيع الألبان"]:ur?["تحقیقی بلاگز","بکری کے بچے","بکروں اور بکریوں کا راشن","گائے اور بھینس کا مشترکہ راشن"]:["Research guides","Goat kids","Adult goats","Mixed dairy herd"])[i]}
              </Link>)}
          </div>
        </div>
      </div>
    </main>
    <SiteFooter lang={lang}/>
  </div>;
}
