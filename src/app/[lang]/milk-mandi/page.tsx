import { notFound } from "next/navigation";
import { isLang } from "@/lib/site";
import { SiteHeader,SiteFooter } from "@/components/SiteChrome";
import { ogFor } from "@/lib/seo";
import Bill from "./Bill";

type Props={params:Promise<{lang:string}>};
export async function generateMetadata({params}:Props){
  const {lang}=await params;
  if(!isLang(lang))return {};
  return ogFor(lang,"/milk-mandi","کراچی دودھ منڈی ریٹ اور بل | Karachi Milk Mandi","صبح اور شام کا ریٹ فی من اور فی کلو دیکھیں اور تاریخ وار دودھ کا بل بنائیں۔");
}
export default async function Page({params}:Props){
  const {lang}=await params;
  if(!isLang(lang))notFound();
  return <><div className="print:hidden"><SiteHeader lang={lang}/></div><Bill lang={lang}/><div className="print:hidden"><SiteFooter lang={lang}/></div></>;
}
