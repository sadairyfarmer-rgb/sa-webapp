"use client";

import { useState } from "react";
import type { Lang } from "@/lib/site";
import type { Kind } from "@/lib/livestock";
import { hfRequirement, requirementFor } from "@/lib/nutrition";
import { qurbaniNeed } from "@/lib/young-stock";
import { formulate, mix, type Line } from "@/lib/herd-mix";
import { useCatalog } from "../CatalogProvider";
import { inputClass } from "./ui";

const money=(x:number)=>"Rs "+nf(x);
const nf=(n:number|null,d=2)=>n!=null&&Number.isFinite(n)?n.toLocaleString("en-US",{maximumFractionDigits:d}):"—";
const grid="grid grid-cols-2 gap-3";
const btn="rounded-2xl bg-st-primary px-4 py-3 text-sm font-bold text-white disabled:opacity-40";
const soft="rounded-2xl bg-st-low px-4 py-3 text-sm font-bold text-st-primary disabled:opacity-40";
const caption="block text-sm font-semibold text-st-variant leading-[2.1]";
const box="rounded-[1.25rem] bg-st-low p-4 sm:p-5";
const warn="rounded-2xl bg-orange-wash px-4 py-3 text-sm leading-[2] text-st-secondary";

function samples(batch:boolean,ur:boolean){
  function feed(name:string,en:string,kg:number,dm:number,cp:number,tdn:number,ndf:number,adf:number,cf:number,fat:number,price:number,max:number,forage=false):Line{
    return {name:ur?name:en,kg,dm,cp,tdn,ndf,adf,cf,fat,price,min:0,max,forage,wet:false};
  }
  return [
    ...(batch?[]:[feed("مکئی سائلج","Maize silage",10,30,8,68,48,27,22,3,23,65,true),
      feed("توڑی (بھوسہ)","Wheat straw (toori)",1,90,3.5,42,78,50,40,1.5,40,22,true),
      {...feed("سبز چارہ (برسیم)","Green fodder (berseem)",0,15,20,62,40,0,0,0,6,65,true),adf:null,cf:null,fat:null},
      {...feed("ونڈا","Wanda (concentrate)",0,90,16,72,30,0,0,0,95,40),adf:null,cf:null,fat:null}]),
    feed("مکئی دانہ","Maize grain",batch?20:2,89,9,88,11,4,2,4,75,batch?65:40),
    feed("چوکر","Wheat bran",batch?12:1,89,16,70,42,13,11,4,85,batch?45:30),
    feed("سویا کھل","Soybean meal",batch?8:0.7,90,46,82,13,9,6,2,155,batch?30:20),
  ];
}

export function HerdPlanner({kind,lang,title}:{kind:Kind;lang:Lang;title:string}){
  const ur=lang==="ur", t=(u:string,e:string)=>ur?u:e;
  const {feeds}=useCatalog();
  const beef=kind==="brahman"||kind==="desi",heifer=kind==="heifer",calf=kind==="calf-grower";
  const grow=beef||heifer||calf,batch=kind==="feed-mill",dry=kind==="dry-pregnant";
  const hf=kind==="hf-jersey",buf=kind==="buffalo",milk=hf||buf||kind==="dairy-cow";
  const manual=heifer||calf||dry||batch;
  const init={
    bw:heifer?220:calf?115:beef?350:hf?600:buf||dry?550:500,
    target:heifer?330:calf?200:500,days:heifer?150:calf?120:beef?180:dry?45:30,
    n:1,adult:550,age:heifer?10:calf?5:18,prev:0,interval:0,
    milk:hf?25:buf?10:12,fat:buf?7:hf?3.6:4,protein:3.2,dim:100,bcs:3,rate:210,
    buy:beef?300000:0,sale:beef?600000:0,other:0,cp:batch?17:calf?16:heifer?15:13,
    tdn:batch?75:calf?70:65,ndf:batch?10:28,rough:batch?0:40,
    intake:heifer?2.7:calf?3:2,weight:40,bag:40,packing:100,labour:100,markup:12
  };
  type Key=keyof typeof init;
  const [v,setV]=useState(init);
  const [breed,setBreed]=useState(0),[first,setFirst]=useState(false);
  const [stage,setStage]=useState(1),[status,setStatus]=useState(0);
  const [rows,setRows]=useState(()=>samples(batch,ur).map((line,i)=>{
    if(batch||i>3)return line;
    const item=feeds.find(f=>f.id===["silage","toori","berseem","dairy-feed"][i]);
    if(!item||item.soon||!item.dm||!item.cp||!item.tdn||!item.ndf)return line;
    return {...line,dm:item.dm,cp:item.cp,tdn:item.tdn,ndf:item.ndf,
      adf:item.adf??null,cf:item.cf??null,fat:item.fat??null,price:item.price||line.price};
  }));
  const [undo,setUndo]=useState<Line[]|null>(null);
  const [message,setMessage]=useState("");
  const [pick,setPick]=useState("");
  const breeds=kind==="brahman"?[t("برہمن","Brahman"),t("برہمن کراس","Brahman cross")]:
    buf?[t("نیلی راوی","Nili-Ravi"),t("کنڈی","Kundi"),t("مقامی بھینس","Local buffalo")]:
    hf?[t("ہولسٹین فریزین","Holstein Friesian"),t("جرسی","Jersey")]:
    [t("ساہیوال","Sahiwal"),t("سبی بھاگناڑی","Sibi Bhagnari"),t("چولستانی","Cholistani"),t("ریڈ سندھی","Red Sindhi"),t("دھنی","Dhanni"),t("دیسی کراس","Desi cross"),
    ...(beef||milk?[]:["HF",t("جرسی","Jersey"),t("نیلی راوی","Nili-Ravi"),t("کنڈی","Kundi")])];
  const options=(label:string,list:string[],selected:number,change:(n:number)=>void)=>
    <label className={caption}>{label}<select className="mt-1 block min-h-12 w-full rounded-2xl border border-st-outline-v bg-white px-2 text-base" value={selected}
      onChange={e=>{setMessage("");change(+e.target.value)}}>{list.map((item,i)=><option key={item} value={i}>{item}</option>)}</select></label>;
  const field=(k:Key,label:string,min=0,max=1e8,step="any")=>
    <label className={caption}>{label}<input className={inputClass+" mt-1"} type="number" inputMode="decimal" dir="ltr" required min={min} max={max} step={step}
      value={Number.isNaN(v[k])?"":v[k]} onChange={e=>{setMessage("");setV({...v,[k]:e.target.valueAsNumber})}}/></label>;
  const q=beef?qurbaniNeed(v):null;
  const dairy=milk?(hf?hfRequirement({...v,first}):requirementFor({...v,animal:buf?"buffalo":"cow"})):null;
  const amount=batch?v.weight:q?.dmi??dairy?.dmi??v.bw*v.intake/100;
  const cp=q?.cpPct??dairy?.cpPct??v.cp;
  const tdn=beef?q?.tdn??NaN:dairy?.tdnPct??v.tdn;
  const result=mix(rows);
  const daily=result.cost;
  const gain=(v.target-v.bw)/v.days;
  const full=v.buy+v.days*daily+v.other;
  const batchCost=daily+v.packing+v.labour;
  const unit=batchCost/result.kg;
  const unsuitable=rows.some(r=>!r.name.trim()||Object.values(r).some(x=>typeof x==="number"&&(!Number.isFinite(x)||x<0))||
    r.dm<=0||r.dm>100||r.max>100||r.min>r.max||[r.cp,r.tdn,r.ndf,r.fat,r.cf,r.adf].some(x=>x!=null&&x>(r.wet?r.dm:100))||
    (r.adf!=null&&r.adf>r.ndf));
  const invalid=Object.values(v).some(n=>!Number.isFinite(n)||n<0)||![v.n,v.days,v.age,v.dim,v.interval].every(Number.isInteger)||
    v.n<1||v.days<1||v.bw<=0||v.age<1||v.bag<=0||v.weight<=0||v.rough>100||v.ndf>100||v.cp>100||v.tdn>100||
    (grow&&(v.target<=v.bw||!!v.prev!==!!v.interval))||(heifer&&v.adult<v.target)||(beef&&v.bw<150)||
    (milk&&(v.milk<=0||v.fat<=0||v.fat>15))||(hf&&(v.protein<=0||v.protein>10||v.bcs<1||v.bcs>5||v.dim<1))||
    (manual&&!batch&&(v.intake<=0||v.intake>10))||unsuitable;
  const problem=invalid?t("خالی خانے، مقدار اور فیصد چیک کریں۔ ہدف موجودہ وزن سے زیادہ رکھیں۔ پچھلا وزن اور وقفہ دونوں دیں یا دونوں صفر رکھیں۔","Check inputs and percentages. Target must exceed weight. Provide both previous weight and interval or leave both zero."):"";
  const blocked=invalid||!Number.isFinite(tdn)||tdn>100||!rows.length||(beef&&(gain>1||stage===0));
  function apply(closest:boolean){
    const plan=formulate(rows,{batch,amount,cp,tdn,rough:v.rough,ndf:v.ndf},closest);
    if(!plan){setMessage(t("حل نہیں ملا۔ اجزا کی قیمت، TDN اور حدود چیک کریں۔ پچھلی خوراک برقرار ہے۔","No solution. Check prices, TDN and inclusion limits. Mix unchanged."));return}
    setUndo(rows);setRows(plan);
    setMessage(t("مقداریں تبدیل ہو گئیں۔ حتمی خوراک سے پہلے معدنیات، ریشہ اور فیٹ کی جانچ کریں۔","Quantities updated. Review minerals, fibre and fat before feeding."));
  }
  function patch(i:number,p:Partial<Line>){
    setMessage("");setRows(rows.map((r,j)=>j===i?{...r,...p}:r));
  }
  const eligible=feeds.filter(f=>!f.soon&&f.dm>0);
  function add(){
    const f=eligible.find(x=>x.id===pick);
    const line:Line={name:f?.name[lang]??t("نیا جزو","New feed"),kg:0,dm:f?.dm??90,cp:f?.cp??0,tdn:f?.tdn??0,ndf:f?.ndf??0,adf:f?.adf??null,cf:f?.cf??null,fat:f?.fat??null,price:f?.price??0,forage:!!f?.forage,min:0,max:0,wet:false};
    setRows([...rows,line]);setPick("");setMessage(t("نئے جزو کے لیے زیادہ سے زیادہ حصہ درج کریں۔","Enter a maximum share for the new ingredient."));
  }
  const row=(label:string,x:string)=><div className="flex flex-wrap items-center justify-between gap-1 border-b border-st-outline-v/40 py-2 text-sm leading-[2]"><span>{label}</span><bdi className="latin font-bold" dir="ltr">{x}</bdi></div>;
  const pct=(n:number|null)=>n==null?"—":nf(n)+"%";
  const profile=beef?t("150 کلو یا زائد کے لیے عمومی بیف ماڈل۔ خشک مادہ وزن کا 2.5% ہے۔ نسل ریکارڈ کے لیے ہے۔","General beef model for 150 kg and above. DM at 2.5% of weight. Breed is recorded only."):
    manual?t("قابلِ ترمیم ہدف مثال ہیں۔ اپنی لیب رپورٹ اور ماہر کے اہداف درج کریں۔","Editable targets are examples. Enter lab results and advisor targets."):
    hf?t("ہولسٹین کا تخمینہ۔ جرسی کے لیے وزن، فیٹ اور اصل کھپت الگ چیک کریں۔","Holstein model. For Jersey, check actual weight, fat and intake."):
    buf?t("سندھ کے مشاہدے اور 6% فیٹ والے دودھ پر مبنی تخمینہ۔","Sindh intake baseline with 6% fat-corrected milk."):
    t("دیسی اور کراس گائے کے لیے ویب سائٹ کا تخمینہ۔","Site estimate for local and crossbred dairy cows.");
  const mismatch=Math.abs((batch?result.kg:result.dm)-amount)>.01;
  const capped=rows.some(r=>{
    const share=100*(batch?r.kg/result.kg:r.kg*r.dm/100/result.dm);
    return share>r.max+.01||share<r.min-.01;
  });
  const summary=[title,batch?nf(result.kg)+" kg":breeds[breed]+" · "+v.bw+" kg × "+v.n,
    ...rows.filter(r=>r.kg>0).map(r=>r.name+" "+nf(r.kg,4)+" kg"),
    "DM "+nf(result.dm)+" kg · CP "+pct(result.cp)+" · TDN "+pct(result.tdn),
    batch?money(batchCost):money(daily)+t(" فی جانور روزانہ"," /head/day"),profile].join("\n");
  return <div className="text-st-on">
    <p className="mb-3 text-sm leading-[2.2] text-st-variant">{t("ابتدائی اعداد اور قیمتیں صرف مثال ہیں۔","Initial values and prices are examples.")} {profile}</p>
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <div className={grid}>
          {batch?<>{field("weight",t("مطلوبہ بیچ kg","Target batch kg"),1)}
            {field("bag",t("بوری کا وزن kg","Bag kg"),1)}
            {field("packing",t("پورے بیچ کی پیکنگ Rs","Packing Rs/batch"))}
            {field("labour",t("مزدوری و دیگر Rs","Other costs Rs/batch"))}
            {field("markup",t("لاگت پر اضافہ %","Markup %"))}</>:<>
            {options(t("نسل","Breed"),breeds,breed,b=>{setBreed(b);if(hf)setV({...v,bw:b?430:600,milk:b?18:25,fat:b?5:3.6,protein:b?3.8:3.2})})}
            {field("n",t("جانوروں کی تعداد","Head count"),1,100000,"1")}
            {field("bw",t("وزن kg","Weight kg"),beef?150:1,2000)}
            {field("days",dry&&status?t("بچہ دینے تک دن","Days to calving"):t("مدت دن","Days"),1,3650,"1")}
          </>}
          {grow&&<>
            {field("age",t("عمر ماہ","Age months"),1,240,"1")}
            {field("target",t("مطلوبہ وزن kg","Target kg"),1,2000)}
            {heifer&&field("adult",t("بالغ وزن kg","Mature weight kg"),1,2000)}
            {beef&&options(t("مرحلہ","Phase"),[t("عادت ڈالنا","Adaptation"),t("بڑھوتری","Growing"),t("تیاری","Finishing")],stage,setStage)}
            {field("prev",t("پچھلا وزن kg، اختیاری","Previous kg, optional"))}
            {field("interval",t("وزنوں کا وقفہ دن","Days between weights"),0,3650,"1")}
            {field("buy",t("خرید فی جانور Rs","Purchase Rs/head"))}
            {field("sale",t("فروخت فی جانور Rs","Sale Rs/head"))}
            {field("other",t("مدت کا دیگر خرچ Rs","Other Rs/head for period"))}
          </>}
          {dry&&options(t("حالت","Status"),[t("خشک، غیر حاملہ","Dry, open"),t("خشک اور حاملہ","Dry, pregnant")],status,setStatus)}
          {milk&&<>
            {field("milk",t("دودھ روزانہ kg","Milk kg/day"),.1,120)}
            {field("fat",t("دودھ کی فیٹ %","Milk fat %"),.1,15)}
            {field("rate",t("دودھ Rs فی کلو","Milk Rs/kg"))}
          </>}
          {hf&&<>
            {field("protein",t("دودھ پروٹین %","Milk protein %"),.1,10)}
            {field("bcs",t("جسمانی حالت 1 تا 5","BCS 1–5"),1,5)}
            {field("dim",t("دودھ کے دن","Days in milk"),1,1200,"1")}
            {options(t("دورِ شیر","Lactation"),[t("پہلا","First"),t("دوسرا یا زائد","Later")],first?0:1,x=>setFirst(x===0))}
          </>}
        </div>
        <details className={box+" mt-4"} open={manual}>
          <summary className="cursor-pointer font-bold leading-[2]">{t("غذائی اہداف اور حدود","Nutrient targets & limits")}</summary>
          <div className={grid+" mt-2"}>
            {manual&&!batch&&field("intake",t("وزن کا DMI %","DMI % of BW"),.1,10)}
            {manual&&<>{field("cp",t("کم از کم CP %","Min CP %"),0,100)}{field("tdn",t("کم از کم TDN %","Min TDN %"),0,100)}</>}
            {field("ndf",t("کم از کم NDF %","Min NDF %"),0,100)}
            {!batch&&field("rough",t("چارہ کم از کم DM %","Min forage DM %"),0,100)}
          </div>
        </details>
      </div>
      <div aria-live="polite">
        {problem?<p className={warn}>{problem}</p>:<>
          <div className="rounded-3xl bg-st-primary p-5 text-white">
            <h2 className="text-sm leading-[2]">{batch?t("بیچ کا ہدف","Target batch"):t("فی جانور روزانہ خشک مادے کا ہدف","Daily DM target per head")}</h2>
            <bdi dir="ltr" className="latin block py-1 text-3xl font-extrabold text-st-secondary-c">{nf(amount)} kg</bdi>
            {row(t("پروٹین ہدف","CP target"),pct(cp))}
            {row(t("توانائی ہدف","TDN target"),pct(tdn))}
            {!batch&&row(t("خام پروٹین روزانہ","Daily protein"),nf(amount*cp*10,0)+" g")}
            {grow&&row(t("مطلوبہ روزانہ اضافہ","Required gain"),nf(gain*1000,0)+" g")}
          </div>
          {grow&&<>
            {row(t("درمیانی ہدف کلو","Midpoint weight"),nf((v.bw+v.target)/2)+" kg")}
            {v.interval>0&&row(t("ریکارڈ سے روزانہ اضافہ","Measured gain"),nf(1000*(v.bw-v.prev)/v.interval,0)+" g")}
            {heifer&&row(t("بالغ وزن کا موجودہ حصہ","Current share of mature weight"),pct(100*v.bw/v.adult))}
            {heifer&&row(t("بالغ وزن کا ہدفی حصہ","Target share of mature weight"),pct(100*v.target/v.adult))}
            {calf&&row(t("اگلا وزن، دن ","Next checkpoint, day ")+Math.min(30,v.days),nf(v.bw+gain*Math.min(30,v.days))+" kg")}
          </>}
          {q&&<>{row("NEm / NEg",nf(q.nemReq)+" / "+nf(q.negReq)+" Mcal")}
            {row("ME",nf(q.meKcal,0)+" kcal/kg DM")}
            {(stage===0||gain>1||q.me===null)&&<p className={warn}>{t("عادت ڈالنے کے دوران یا زیادہ ہدف پر خودکار حل بند ہے۔ خوراک بتدریج تبدیل کریں۔","Automatic mixing is disabled during adaptation or for a high target. Transition gradually.")}</p>}</>}
          {dairy&&<>{row("NEL",nf(dairy.nelReq)+" Mcal")}{row("ME",nf(dairy.meKcal,0)+" kcal/kg DM")}</>}
          {buf&&row(t("6% فیٹ والا مساوی دودھ","6% fat corrected milk"),nf(v.milk*(.4+.15*v.fat)/1.3)+" kg")}
          {dry&&status===1&&<>{row(t("آخری 21 دن سے پہلے","Before the last 21 days"),String(Math.max(0,v.days-21)))}
            {row(t("بچہ دینے کے قریب دن","Close-up days"),String(Math.min(21,v.days)))}
            <p className={warn}>{t("یہ خشک دور کا بجٹ ہے۔ آخری ہفتوں کے معدنیات اور راشن الگ تصدیق کریں۔","Dry-period budget. Review transition ration and minerals separately.")}</p></>}
        </>}
      </div>
    </div>
    <section className="mt-7 border-t border-cc-line pt-5">
      <h2 className="text-xl font-bold leading-[2] text-st-primary">{batch?t("ونڈے کا مکسچر","Wanda formulation"):t("فی جانور روزانہ راشن","Daily ration per head")}</h2>
      <p className={caption}>{t("کلو اصل وزن ہے۔ ہر جزو کھول کر لیب رپورٹ، قیمت اور حدود بدلیں۔", "Enter as-fed kg. Expand an ingredient for lab values, prices and limits.")}
        {" "}{batch?t("حد بیچ کے اصل وزن کی فیصد ہے۔","Limits are % of batch as fed."):t("حد کل خشک مادے کا فیصد ہے۔","Limits are % of total dry matter.")}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {rows.map((r,i)=>{
          function input(k:Exclude<keyof Line,"name"|"forage"|"wet">,label:string){
            return <label className={caption}>{label}<input type="number" dir="ltr" inputMode="decimal" min="0" step="any" className={inputClass}
              value={r[k]===null||Number.isNaN(r[k])?"":r[k]??""} onChange={e=>patch(i,{[k]:!e.target.value&&["adf","cf","fat"].includes(k)?null:e.target.valueAsNumber})}/></label>;
          }
          return <div key={i} className={box+" min-w-0"}>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <b className="leading-[2]">{r.name}</b>
              <button className="no-print p-2 text-sm text-st-error" onClick={()=>{setRows(rows.filter((_,j)=>j!==i));setMessage("")}}>{t("حذف","Remove")}</button>
            </div>
            <div className={grid}>{input("kg",t("مقدار kg","As-fed kg"))}{input("price",t("روپے فی کلو","Rs/kg"))}</div>
            <details className="mt-2">
              <summary className="latin cursor-pointer text-sm font-bold leading-loose text-st-primary" dir="ltr">DM {pct(r.dm)} · CP {pct(r.cp)} · TDN {pct(r.tdn)}</summary>
              <label className={caption}>{t("نام","Name")}<input value={r.name} className="block w-full rounded-xl bg-white px-3 py-2" onChange={e=>patch(i,{name:e.target.value})}/></label>
              <div className={grid}>
                {options(t("لیب بنیاد","Lab basis"),[t("خشک","Dry matter"),t("اصل وزن","As fed")],+r.wet,x=>patch(i,{wet:!!x}))}
                {options(t("قسم","Type"),[t("ونڈا","Concentrate"),t("چارہ","Forage")],+r.forage,x=>patch(i,{forage:!!x}))}
                {input("dm","DM %")}{input("cp","CP %")}{input("tdn","TDN %")}{input("ndf","NDF %")}
                {input("adf","ADF %")}{input("cf","CF %")}{input("fat","Fat %")}
                {input("min",t("کم از کم %","Min %"))}{input("max",t("زیادہ سے زیادہ %","Max %"))}
              </div>
            </details>
          </div>;
        })}
      </div>
      <div className="no-print mt-4 flex flex-wrap gap-2">
        <select aria-label={t("اجزا","Feeds")} value={pick} onChange={e=>setPick(e.target.value)} className="min-h-12 min-w-0 max-w-full flex-1 rounded-2xl border border-st-outline-v px-2">
          <option value="">{t("اپنا جزو","Custom ingredient")}</option>
          {eligible.map(f=><option value={f.id} key={f.id}>{f.name[lang]}</option>)}
        </select>
        <button className={soft} onClick={add}>{t("＋ شامل کریں","＋ Add")}</button>
      </div>
      <div className="no-print mt-3 flex flex-wrap gap-2">
        <button className={btn} disabled={blocked} onClick={()=>apply(false)}>{t("کم خرچ فارمولا","Least cost")}</button>
        <button className={soft} disabled={blocked} onClick={()=>apply(true)}>{t("کم تبدیلی سے توازن","Balance with fewest kg changed")}</button>
        {undo&&<button className={soft} onClick={()=>{setRows(undo);setUndo(null);setMessage("")}}>{t("پچھلا راشن","Undo mix")}</button>}
      </div>
      <p className={caption}>{t("حل میں وزن، CP، TDN، NDF، اجزا کی حدود اور راشن میں چارے کی کم از کم مقدار شامل ہیں۔ وٹامن، معدنیات اور محفوظ حدیں ماہر سے چیک کرائیں۔","Solver checks weight, CP, TDN, NDF, inclusion limits and minimum ration forage. Review vitamins, minerals and safe limits with a nutritionist.")}</p>
      {message&&<p role="status" className={warn}>{message}</p>}
    </section>
    {!invalid&&result.kg>0?<section className="mt-5 space-y-3">
      {(mismatch||capped||(!batch&&result.forage+.01<v.rough)||(result.cp??0)+.01<cp||(result.tdn??0)+.01<tdn||(result.ndf??0)+.01<v.ndf||!Number.isFinite(tdn))&&
       <p className={warn}>{t("موجودہ مکسچر ہدف یا حدود سے مختلف ہے۔ نیچے اصل حساب دیکھیں۔","Current mix differs from targets or limits. Review actual values below.")}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={box}>
          <h2 className="font-bold leading-[2] text-st-primary">{t("موجودہ مکسچر کا تجزیہ","Current mix analysis")}</h2>
          {row(t("اصل وزن","As fed"),nf(result.kg,3)+" kg")}
          {row("DM",nf(result.dm,3)+" kg · "+pct(100*result.dm/result.kg))}
          {row("CP",pct(result.cp)+" · "+nf(result.cpKg*1000,0)+" g")}
          {row("TDN",pct(result.tdn))}
          {row("ME",nf((result.tdn??0)*.04409*.82*1000,0)+" kcal/kg DM")}
          {row("NDF / ADF",pct(result.ndf)+" / "+pct(result.adf))}
          {row("CF / Fat",pct(result.cf)+" / "+pct(result.fat))}
          {!batch&&row(t("خشک مادے میں چارہ","Forage DM"),pct(result.forage))}
          {!batch&&row(t("ہدف سے پروٹین کا فرق","CP above/below target"),nf(result.cpKg*1000-amount*cp*10,0)+" g")}
          <p className={caption}>{t("غذائی فیصد خشک بنیاد پر ہیں۔ نامعلوم کے لیے ڈیش ہے۔","Nutrients on DM basis. A dash means missing data.")}</p>
        </div>
        <div className={box}>
          <h2 className="font-bold leading-[2] text-st-primary">{t("لاگت کا حساب","Cost breakdown")}</h2>
          {batch?<>{row(t("اجزا","Ingredients"),money(daily))}
            {row(t("موجودہ بیچ کی لاگت","Actual batch cost"),money(batchCost))}
            {row(t("فی کلو","Per kg"),money(unit))}
            {row(t("مکمل بوریاں","Full bags"),String(Math.floor((result.kg+1e-7)/v.bag)))}
            {row(t("باقی وزن","Loose weight"),nf(Math.max(0,result.kg-Math.floor((result.kg+1e-7)/v.bag)*v.bag),3)+" kg")}
            {row(t("فی بوری لاگت","Cost per bag"),money(unit*v.bag))}
            {row(t("فی بوری فروخت","Selling price per bag"),money(unit*v.bag*(1+v.markup/100)))}
            {row(t("مکمل مکسچر کا منافع","Margin on entire mix"),money(batchCost*v.markup/100))}
          </>:<>
            {row(t("فی جانور روزانہ","Daily feed/head"),money(daily))}
            {row(t("پوری تعداد کا روزانہ خرچ","Group feed/day"),money(daily*v.n))}
            {row(t("مدت کی خوراک، سب جانور","Group feed for period"),money(daily*v.n*v.days))}
            {grow&&<>{row(t("فی کلو ہدفی اضافہ","Feed per kg planned gain"),money(daily/gain))}
              {row(t("کل لاگت فی جانور","Break-even per head"),money(full))}
              {v.sale>0&&row(t("پوری تعداد کا متوقع منافع","Group projected profit"),money((v.sale-full)*v.n))}</>}
            {milk&&<>{row(t("گروپ کا روزانہ دودھ","Group milk per day"),nf(v.milk*v.n)+" kg")}
              {row(t("فی کلو دودھ پر خوراک","Feed per kg of milk"),money(daily/v.milk))}
              {row(t("خوراک نکال کر روزانہ آمدنی، سب جانور","Daily group income after feed"),money((v.milk*v.rate-daily)*v.n))}</>}
            <p className={caption}>{t("مقدار اور نرخ مستقل فرض ہیں۔ وقت کے ساتھ وزن اور کھپت دوبارہ درج کریں۔","Constant intake and prices assumed. Recalculate as weight and intake change.")}</p>
          </>}
        </div>
      </div>
      {!batch&&<details open className={box}><summary className="cursor-pointer font-bold">{t("سب جانوروں کی روزانہ خوراک","Daily mix for all animals")}</summary>
        {rows.map((r,i)=><div key={i}>{row(r.name,nf(r.kg*v.n,3)+" kg")}</div>)}</details>}
      <div className="no-print flex flex-wrap gap-2">
        <button className={btn} onClick={()=>window.print()}>{t("پرنٹ / PDF","Print / PDF")}</button>
        <a className={soft} target="_blank" rel="noopener noreferrer" href={"https://wa.me/?text="+encodeURIComponent(summary)}>{t("واٹس ایپ","WhatsApp")}</a>
      </div>
    </section>:<p className={warn}>{problem||t("مقدار درج کریں۔","Enter a quantity.")}</p>}
  </div>;
}
