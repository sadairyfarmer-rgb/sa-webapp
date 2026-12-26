import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/site";
import { directory, hub, route, isNew } from "@/lib/livestock";
import { pageAlternates } from "@/lib/seo";
import { jakarta } from "@/lib/fonts";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { ToolPageHero, toolPageJsonLd } from "@/components/tools/ToolPage";
import { HerdPlanner } from "@/components/tools/HerdPlanner";
import { searchCopy } from "@/lib/calculator-search";
import { CalculatorExample } from "@/components/CalculatorExample";

type Props = { params: Promise<{ lang:string; kind:string }> };
export const dynamicParams=false;
export function generateStaticParams(){
  return directory.filter(([id])=>isNew(id)).map(([kind])=>({kind}));
}
async function readPage({params}:Props){
  const {lang,kind}=await params;
  const item=directory.find(([id])=>id===kind&&isNew(id));
  if(!isLang(lang)||!item) notFound();
  const [id]=item;
  const {title,desc:lead}=searchCopy[id][lang];
  return {lang,id,path:route(id),title,lead};
}
export async function generateMetadata(props:Props){
  const {lang,path,title,lead}=await readPage(props);
  return {title,description:lead,alternates:pageAlternates(lang,path)};
}
export default async function Page(props:Props){
  const {lang,id,path,title,lead}=await readPage(props);
  const jsonLd=toolPageJsonLd({lang,path,name:title,desc:lead,crumb:title});
  return <div className="bg-cc-cream">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>
    <SiteHeader lang={lang} path={path}/>
    <main>
      <ToolPageHero title={title} lead={lead}/>
      <div className={`stitch ${jakarta.variable} relative mx-auto -mt-14 max-w-6xl px-3 pb-10 sm:px-6`}>
        <div className="rounded-3xl bg-white p-4 shadow-md sm:p-8">
          <Link className="no-print mb-5 inline-block rounded-full bg-cc-mint px-4 py-2 text-sm font-bold text-cc-green" href={`/${lang}${hub}`}>{lang === "ar" ? "جميع الحاسبات الـ11" : lang==="ur"?"تمام 11 کیلکولیٹر":"All 11 calculators"}</Link>
          <HerdPlanner key={id} kind={id} lang={lang} title={title}/>
        </div>
      </div>
      <CalculatorExample lang={lang} id={id}/>
    </main>
    <SiteFooter lang={lang}/>
  </div>;
}
