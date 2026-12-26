"use client";

import { useState } from "react";
import type { PublicLang } from "@/lib/site";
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

export function HerdPlanner({kind,lang,title}:{kind:Kind;lang:PublicLang;title:string}){
  const ur=lang==="ur", t=(u:string,e:string,a:string)=>lang==="ar"?a:ur?u:e;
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
    if(lang==="ar")line={...line,name:["سيلاج الذرة","تبن القمح","برسيم أخضر","علف مركز","ذرة","نخالة القمح","كسب الصويا"][i+(batch?4:0)]};
    if(batch||i>3)return line;
    const item=feeds.find(f=>f.id===["silage","toori","berseem","dairy-feed"][i]);
    if(!item||item.soon||!item.dm||!item.cp||!item.tdn||!item.ndf)return line;
    return {...line,dm:item.dm,cp:item.cp,tdn:item.tdn,ndf:item.ndf,
      adf:item.adf??null,cf:item.cf??null,fat:item.fat??null,price:item.price||line.price};
  }));
  const [undo,setUndo]=useState<Line[]|null>(null);
  const [message,setMessage]=useState("");
  const [pick,setPick]=useState("");
  const breeds=kind==="brahman"?[t("برہمن","Brahman", "براهمان"),t("برہمن کراس","Brahman cross", "هجين براهمان")]:
    buf?[t("نیلی راوی","Nili-Ravi", "نيلي رافي"),t("کنڈی","Kundi", "كوندي"),t("مقامی بھینس","Local buffalo", "جاموس محلي")]:
    hf?[t("ہولسٹین فریزین","Holstein Friesian", "هولشتاين فريزيان"),t("جرسی","Jersey", "جيرسي")]:
    [t("ساہیوال","Sahiwal", "ساهيوال"),t("سبی بھاگناڑی","Sibi Bhagnari", "سيبي بهاغناري"),t("چولستانی","Cholistani", "تشوليستاني"),t("ریڈ سندھی","Red Sindhi", "سندي أحمر"),t("دھنی","Dhanni", "دهاني"),t("دیسی کراس","Desi cross", "هجين محلي"),
    ...(beef||milk?[]:["HF",t("جرسی","Jersey", "جيرسي"),t("نیلی راوی","Nili-Ravi", "نيلي رافي"),t("کنڈی","Kundi", "كوندي")])];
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
  const problem=invalid?t("خالی خانے، مقدار اور فیصد چیک کریں۔ ہدف موجودہ وزن سے زیادہ رکھیں۔ پچھلا وزن اور وقفہ دونوں دیں یا دونوں صفر رکھیں۔","Check inputs and percentages. Target must exceed weight. Provide both previous weight and interval or leave both zero.", "تحقق من القيم والنسب. يجب أن يتجاوز الهدف الوزن الحالي. أدخل الوزن السابق والفترة معًا أو اتركهما صفرًا."):"";
  const blocked=invalid||!Number.isFinite(tdn)||tdn>100||!rows.length||(beef&&(gain>1||stage===0));
  function apply(closest:boolean){
    const plan=formulate(rows,{batch,amount,cp,tdn,rough:v.rough,ndf:v.ndf},closest);
    if(!plan){setMessage(t("حل نہیں ملا۔ اجزا کی قیمت، TDN اور حدود چیک کریں۔ پچھلی خوراک برقرار ہے۔","No solution. Check prices, TDN and inclusion limits. Mix unchanged.", "تعذر إيجاد حل. راجع الأسعار وTDN وحدود المكونات. بقيت الخلطة كما هي."));return}
    setUndo(rows);setRows(plan);
    setMessage(t("مقداریں تبدیل ہو گئیں۔ حتمی خوراک سے پہلے معدنیات، ریشہ اور فیٹ کی جانچ کریں۔","Quantities updated. Review minerals, fibre and fat before feeding.", "تم تحديث الكميات. تحقق من المعادن والألياف والدهون قبل التغذية."));
  }
  function patch(i:number,p:Partial<Line>){
    setMessage("");setRows(rows.map((r,j)=>j===i?{...r,...p}:r));
  }
  const eligible=feeds.filter(f=>!f.soon&&f.dm>0);
  function add(){
    const f=eligible.find(x=>x.id===pick);
    const line:Line={name:f?.name[lang]??t("نیا جزو","New feed", "مكون جديد"),kg:0,dm:f?.dm??90,cp:f?.cp??0,tdn:f?.tdn??0,ndf:f?.ndf??0,adf:f?.adf??null,cf:f?.cf??null,fat:f?.fat??null,price:f?.price??0,forage:!!f?.forage,min:0,max:0,wet:false};
    setRows([...rows,line]);setPick("");setMessage(t("نئے جزو کے لیے زیادہ سے زیادہ حصہ درج کریں۔","Enter a maximum share for the new ingredient.", "حدد النسبة القصوى للمكون الجديد."));
  }
  const row=(label:string,x:string)=><div className="flex flex-wrap items-center justify-between gap-1 border-b border-st-outline-v/40 py-2 text-sm leading-[2]"><span>{label}</span><bdi className="latin font-bold" dir="ltr">{x}</bdi></div>;
  const pct=(n:number|null)=>n==null?"—":nf(n)+"%";
  const profile=beef?t("150 کلو یا زائد کے لیے عمومی بیف ماڈل۔ خشک مادہ وزن کا 2.5% ہے۔ نسل ریکارڈ کے لیے ہے۔","General beef model for 150 kg and above. DM at 2.5% of weight. Breed is recorded only.", "نموذج عام لأبقار اللحم بدءًا من 150 كجم. المادة الجافة 2.5% من الوزن. السلالة للتسجيل فقط."):
    manual?t("قابلِ ترمیم ہدف مثال ہیں۔ اپنی لیب رپورٹ اور ماہر کے اہداف درج کریں۔","Editable targets are examples. Enter lab results and advisor targets.", "الأهداف المعروضة أمثلة. أدخل التحاليل وأهداف المختص."):
    hf?t("ہولسٹین کا تخمینہ۔ جرسی کے لیے وزن، فیٹ اور اصل کھپت الگ چیک کریں۔","Holstein model. For Jersey, check actual weight, fat and intake.", "نموذج هولشتاين. تحقق من الوزن والدهن والاستهلاك الفعلي لجيرسي."):
    buf?t("سندھ کے مشاہدے اور 6% فیٹ والے دودھ پر مبنی تخمینہ۔","Sindh intake baseline with 6% fat-corrected milk.", "مرجع السند مع حليب مصحح لدهن 6%."):
    t("دیسی اور کراس گائے کے لیے ویب سائٹ کا تخمینہ۔","Site estimate for local and crossbred dairy cows.", "تقدير الموقع للأبقار المحلية والهجينة.");
  const mismatch=Math.abs((batch?result.kg:result.dm)-amount)>.01;
  const capped=rows.some(r=>{
    const share=100*(batch?r.kg/result.kg:r.kg*r.dm/100/result.dm);
    return share>r.max+.01||share<r.min-.01;
  });
  const summary=[title,batch?nf(result.kg)+" kg":breeds[breed]+" · "+v.bw+" kg × "+v.n,
    ...rows.filter(r=>r.kg>0).map(r=>r.name+" "+nf(r.kg,4)+" kg"),
    "DM "+nf(result.dm)+" kg · CP "+pct(result.cp)+" · TDN "+pct(result.tdn),
    batch?money(batchCost):money(daily)+t(" فی جانور روزانہ"," /head/day", " للرأس يوميًا"),profile].join("\n");
  return <div className="text-st-on">
    <p className="mb-3 text-sm leading-[2.2] text-st-variant">{t("ابتدائی اعداد اور قیمتیں صرف مثال ہیں۔","Initial values and prices are examples.", "القيم والأسعار الأولية أمثلة.")} {profile}</p>
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <div className={grid}>
          {batch?<>{field("weight",t("مطلوبہ بیچ kg","Target batch kg", "وزن الخلطة كجم"),1)}
            {field("bag",t("بوری کا وزن kg","Bag kg", "وزن الكيس كجم"),1)}
            {field("packing",t("پورے بیچ کی پیکنگ Rs","Packing Rs/batch", "التعبئة بالروبية للخلطة"))}
            {field("labour",t("مزدوری و دیگر Rs","Other costs Rs/batch", "مصاريف أخرى للخلطة"))}
            {field("markup",t("لاگت پر اضافہ %","Markup %", "هامش الزيادة %"))}</>:<>
            {options(t("نسل","Breed", "السلالة"),breeds,breed,b=>{setBreed(b);if(hf)setV({...v,bw:b?430:600,milk:b?18:25,fat:b?5:3.6,protein:b?3.8:3.2})})}
            {field("n",t("جانوروں کی تعداد","Head count", "عدد الرؤوس"),1,100000,"1")}
            {field("bw",t("وزن kg","Weight kg", "الوزن كجم"),beef?150:1,2000)}
            {field("days",dry&&status?t("بچہ دینے تک دن","Days to calving", "أيام حتى الولادة"):t("مدت دن","Days", "الأيام"),1,3650,"1")}
          </>}
          {grow&&<>
            {field("age",t("عمر ماہ","Age months", "العمر بالشهور"),1,240,"1")}
            {field("target",t("مطلوبہ وزن kg","Target kg", "الهدف كجم"),1,2000)}
            {heifer&&field("adult",t("بالغ وزن kg","Mature weight kg", "وزن النضج كجم"),1,2000)}
            {beef&&options(t("مرحلہ","Phase", "المرحلة"),[t("عادت ڈالنا","Adaptation", "التأقلم"),t("بڑھوتری","Growing", "النمو"),t("تیاری","Finishing", "التسمين النهائي")],stage,setStage)}
            {field("prev",t("پچھلا وزن kg، اختیاری","Previous kg, optional", "الوزن السابق اختياري"))}
            {field("interval",t("وزنوں کا وقفہ دن","Days between weights", "الأيام بين الوزنتين"),0,3650,"1")}
            {field("buy",t("خرید فی جانور Rs","Purchase Rs/head", "سعر شراء الرأس"))}
            {field("sale",t("فروخت فی جانور Rs","Sale Rs/head", "سعر بيع الرأس"))}
            {field("other",t("مدت کا دیگر خرچ Rs","Other Rs/head for period", "مصاريف أخرى للرأس خلال الفترة"))}
          </>}
          {dry&&options(t("حالت","Status", "الحالة"),[t("خشک، غیر حاملہ","Dry, open", "جافة غير حامل"),t("خشک اور حاملہ","Dry, pregnant", "جافة حامل")],status,setStatus)}
          {milk&&<>
            {field("milk",t("دودھ روزانہ kg","Milk kg/day", "الحليب كجم يوميًا"),.1,120)}
            {field("fat",t("دودھ کی فیٹ %","Milk fat %", "دهن الحليب %"),.1,15)}
            {field("rate",t("دودھ Rs فی کلو","Milk Rs/kg", "سعر كيلو الحليب"))}
          </>}
          {hf&&<>
            {field("protein",t("دودھ پروٹین %","Milk protein %", "بروتين الحليب %"),.1,10)}
            {field("bcs",t("جسمانی حالت 1 تا 5","BCS 1–5", "حالة الجسم 1–5"),1,5)}
            {field("dim",t("دودھ کے دن","Days in milk", "أيام الإدرار"),1,1200,"1")}
            {options(t("دورِ شیر","Lactation", "موسم الإدرار"),[t("پہلا","First", "الأول"),t("دوسرا یا زائد","Later", "لاحق")],first?0:1,x=>setFirst(x===0))}
          </>}
        </div>
        <details className={box+" mt-4"} open={manual}>
          <summary className="cursor-pointer font-bold leading-[2]">{t("غذائی اہداف اور حدود","Nutrient targets & limits", "أهداف التغذية وحدودها")}</summary>
          <div className={grid+" mt-2"}>
            {manual&&!batch&&field("intake",t("وزن کا DMI %","DMI % of BW", "المادة الجافة من الوزن %"),.1,10)}
            {manual&&<>{field("cp",t("کم از کم CP %","Min CP %", "أدنى بروتين %"),0,100)}{field("tdn",t("کم از کم TDN %","Min TDN %", "أدنى TDN %"),0,100)}</>}
            {field("ndf",t("کم از کم NDF %","Min NDF %", "أدنى NDF %"),0,100)}
            {!batch&&field("rough",t("چارہ کم از کم DM %","Min forage DM %", "أدنى نسبة علف خشن جاف %"),0,100)}
          </div>
        </details>
      </div>
      <div aria-live="polite">
        {problem?<p className={warn}>{problem}</p>:<>
          <div className="rounded-3xl bg-st-primary p-5 text-white">
            <h2 className="text-sm leading-[2]">{batch?t("بیچ کا ہدف","Target batch", "الخلطة المستهدفة"):t("فی جانور روزانہ خشک مادے کا ہدف","Daily DM target per head", "المادة الجافة اليومية للرأس")}</h2>
            <bdi dir="ltr" className="latin block py-1 text-3xl font-extrabold text-st-secondary-c">{nf(amount)} kg</bdi>
            {row(t("پروٹین ہدف","CP target", "هدف البروتين"),pct(cp))}
            {row(t("توانائی ہدف","TDN target", "هدف TDN"),pct(tdn))}
            {!batch&&row(t("خام پروٹین روزانہ","Daily protein", "البروتين اليومي"),nf(amount*cp*10,0)+" g")}
            {grow&&row(t("مطلوبہ روزانہ اضافہ","Required gain", "الزيادة المطلوبة"),nf(gain*1000,0)+" g")}
          </div>
          {grow&&<>
            {row(t("درمیانی ہدف کلو","Midpoint weight", "متوسط الوزن"),nf((v.bw+v.target)/2)+" kg")}
            {v.interval>0&&row(t("ریکارڈ سے روزانہ اضافہ","Measured gain", "النمو المقاس"),nf(1000*(v.bw-v.prev)/v.interval,0)+" g")}
            {heifer&&row(t("بالغ وزن کا موجودہ حصہ","Current share of mature weight", "النسبة الحالية من وزن النضج"),pct(100*v.bw/v.adult))}
            {heifer&&row(t("بالغ وزن کا ہدفی حصہ","Target share of mature weight", "النسبة المستهدفة من وزن النضج"),pct(100*v.target/v.adult))}
            {calf&&row(t("اگلا وزن، دن ","Next checkpoint, day ", "القياس التالي في اليوم ")+Math.min(30,v.days),nf(v.bw+gain*Math.min(30,v.days))+" kg")}
          </>}
          {q&&<>{row("NEm / NEg",nf(q.nemReq)+" / "+nf(q.negReq)+" Mcal")}
            {row("ME",nf(q.meKcal,0)+" kcal/kg DM")}
            {(stage===0||gain>1||q.me===null)&&<p className={warn}>{t("عادت ڈالنے کے دوران یا زیادہ ہدف پر خودکار حل بند ہے۔ خوراک بتدریج تبدیل کریں۔","Automatic mixing is disabled during adaptation or for a high target. Transition gradually.", "يتوقف الخلط التلقائي خلال التأقلم أو عند ارتفاع الهدف. انتقل تدريجيًا.")}</p>}</>}
          {dairy&&<>{row("NEL",nf(dairy.nelReq)+" Mcal")}{row("ME",nf(dairy.meKcal,0)+" kcal/kg DM")}</>}
          {buf&&row(t("6% فیٹ والا مساوی دودھ","6% fat corrected milk", "حليب مصحح لدهن 6%"),nf(v.milk*(.4+.15*v.fat)/1.3)+" kg")}
          {dry&&status===1&&<>{row(t("آخری 21 دن سے پہلے","Before the last 21 days", "قبل آخر 21 يومًا"),String(Math.max(0,v.days-21)))}
            {row(t("بچہ دینے کے قریب دن","Close-up days", "أيام قرب الولادة"),String(Math.min(21,v.days)))}
            <p className={warn}>{t("یہ خشک دور کا بجٹ ہے۔ آخری ہفتوں کے معدنیات اور راشن الگ تصدیق کریں۔","Dry-period budget. Review transition ration and minerals separately.", "ميزانية الجفاف. راجع عليقة الانتقال والمعادن منفصلة.")}</p></>}
        </>}
      </div>
    </div>
    <section className="mt-7 border-t border-cc-line pt-5">
      <h2 className="text-xl font-bold leading-[2] text-st-primary">{batch?t("ونڈے کا مکسچر","Wanda formulation", "تركيب العلف المركز"):t("فی جانور روزانہ راشن","Daily ration per head", "عليقة الرأس اليومية")}</h2>
      <p className={caption}>{t("کلو اصل وزن ہے۔ ہر جزو کھول کر لیب رپورٹ، قیمت اور حدود بدلیں۔", "Enter as-fed kg. Expand an ingredient for lab values, prices and limits.", "أدخل الوزن المقدّم بالكيلو. افتح المكوّن لعرض التحليل والسعر والحدود.")}
        {" "}{batch?t("حد بیچ کے اصل وزن کی فیصد ہے۔","Limits are % of batch as fed.", "الحدود من وزن الخلطة المقدمة."):t("حد کل خشک مادے کا فیصد ہے۔","Limits are % of total dry matter.", "الحدود من إجمالي المادة الجافة.")}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {rows.map((r,i)=>{
          function input(k:Exclude<keyof Line,"name"|"forage"|"wet">,label:string){
            return <label className={caption}>{label}<input type="number" dir="ltr" inputMode="decimal" min="0" step="any" className={inputClass}
              value={r[k]===null||Number.isNaN(r[k])?"":r[k]??""} onChange={e=>patch(i,{[k]:!e.target.value&&["adf","cf","fat"].includes(k)?null:e.target.valueAsNumber})}/></label>;
          }
          return <div key={i} className={box+" min-w-0"}>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <b className="leading-[2]">{r.name}</b>
              <button className="no-print p-2 text-sm text-st-error" onClick={()=>{setRows(rows.filter((_,j)=>j!==i));setMessage("")}}>{t("حذف","Remove", "حذف")}</button>
            </div>
            <div className={grid}>{input("kg",t("مقدار kg","As-fed kg", "الوزن المقدّم كجم"))}{input("price",t("روپے فی کلو","Rs/kg", "روبية/كجم"))}</div>
            <details className="mt-2">
              <summary className="latin cursor-pointer text-sm font-bold leading-loose text-st-primary" dir="ltr">DM {pct(r.dm)} · CP {pct(r.cp)} · TDN {pct(r.tdn)}</summary>
              <label className={caption}>{t("نام","Name", "الاسم")}<input value={r.name} className="block w-full rounded-xl bg-white px-3 py-2" onChange={e=>patch(i,{name:e.target.value})}/></label>
              <div className={grid}>
                {options(t("لیب بنیاد","Lab basis", "أساس التحليل"),[t("خشک","Dry matter", "المادة الجافة"),t("اصل وزن","As fed", "الوزن المقدّم")],+r.wet,x=>patch(i,{wet:!!x}))}
                {options(t("قسم","Type", "النوع"),[t("ونڈا","Concentrate", "مركز"),t("چارہ","Forage", "خشن")],+r.forage,x=>patch(i,{forage:!!x}))}
                {input("dm","DM %")}{input("cp","CP %")}{input("tdn","TDN %")}{input("ndf","NDF %")}
                {input("adf","ADF %")}{input("cf","CF %")}{input("fat","Fat %")}
                {input("min",t("کم از کم %","Min %", "أدنى %"))}{input("max",t("زیادہ سے زیادہ %","Max %", "أقصى %"))}
              </div>
            </details>
          </div>;
        })}
      </div>
      <div className="no-print mt-4 flex flex-wrap gap-2">
        <select aria-label={t("اجزا","Feeds", "الأعلاف")} value={pick} onChange={e=>setPick(e.target.value)} className="min-h-12 min-w-0 max-w-full flex-1 rounded-2xl border border-st-outline-v px-2">
          <option value="">{t("اپنا جزو","Custom ingredient", "مكوّن مخصص")}</option>
          {eligible.map(f=><option value={f.id} key={f.id}>{f.name[lang]}</option>)}
        </select>
        <button className={soft} onClick={add}>{t("＋ شامل کریں","＋ Add", "＋ إضافة")}</button>
      </div>
      <div className="no-print mt-3 flex flex-wrap gap-2">
        <button className={btn} disabled={blocked} onClick={()=>apply(false)}>{t("کم خرچ فارمولا","Least cost", "أقل تكلفة")}</button>
        <button className={soft} disabled={blocked} onClick={()=>apply(true)}>{t("کم تبدیلی سے توازن","Balance with fewest kg changed", "موازنة بأقل تغيير في الوزن")}</button>
        {undo&&<button className={soft} onClick={()=>{setRows(undo);setUndo(null);setMessage("")}}>{t("پچھلا راشن","Undo mix", "تراجع")}</button>}
      </div>
      <p className={caption}>{t("حل میں وزن، CP، TDN، NDF، اجزا کی حدود اور راشن میں چارے کی کم از کم مقدار شامل ہیں۔ وٹامن، معدنیات اور محفوظ حدیں ماہر سے چیک کرائیں۔","Solver checks weight, CP, TDN, NDF, inclusion limits and minimum ration forage. Review vitamins, minerals and safe limits with a nutritionist.", "يفحص الحل الوزن والبروتين وTDN وNDF وحدود المكونات والعلف الخشن. راجع الفيتامينات والمعادن والحدود الآمنة مع مختص.")}</p>
      {message&&<p role="status" className={warn}>{message}</p>}
    </section>
    {!invalid&&result.kg>0?<section className="mt-5 space-y-3">
      {(mismatch||capped||(!batch&&result.forage+.01<v.rough)||(result.cp??0)+.01<cp||(result.tdn??0)+.01<tdn||(result.ndf??0)+.01<v.ndf||!Number.isFinite(tdn))&&
       <p className={warn}>{t("موجودہ مکسچر ہدف یا حدود سے مختلف ہے۔ نیچے اصل حساب دیکھیں۔","Current mix differs from targets or limits. Review actual values below.", "تختلف الخلطة عن الأهداف أو الحدود. راجع القيم أدناه.")}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={box}>
          <h2 className="font-bold leading-[2] text-st-primary">{t("موجودہ مکسچر کا تجزیہ","Current mix analysis", "تحليل الخلطة")}</h2>
          {row(t("اصل وزن","As fed", "الوزن المقدّم"),nf(result.kg,3)+" kg")}
          {row("DM",nf(result.dm,3)+" kg · "+pct(100*result.dm/result.kg))}
          {row("CP",pct(result.cp)+" · "+nf(result.cpKg*1000,0)+" g")}
          {row("TDN",pct(result.tdn))}
          {row("ME",nf((result.tdn??0)*.04409*.82*1000,0)+" kcal/kg DM")}
          {row("NDF / ADF",pct(result.ndf)+" / "+pct(result.adf))}
          {row("CF / Fat",pct(result.cf)+" / "+pct(result.fat))}
          {!batch&&row(t("خشک مادے میں چارہ","Forage DM", "المادة الجافة للعلف الخشن"),pct(result.forage))}
          {!batch&&row(t("ہدف سے پروٹین کا فرق","CP above/below target", "فرق البروتين عن الهدف"),nf(result.cpKg*1000-amount*cp*10,0)+" g")}
          <p className={caption}>{t("غذائی فیصد خشک بنیاد پر ہیں۔ نامعلوم کے لیے ڈیش ہے۔","Nutrients on DM basis. A dash means missing data.", "القيم على أساس جاف. الشرطة تعني غياب البيانات.")}</p>
        </div>
        <div className={box}>
          <h2 className="font-bold leading-[2] text-st-primary">{t("لاگت کا حساب","Cost breakdown", "تفاصيل التكلفة")}</h2>
          {batch?<>{row(t("اجزا","Ingredients", "المكونات"),money(daily))}
            {row(t("موجودہ بیچ کی لاگت","Actual batch cost", "التكلفة الفعلية للخلطة"),money(batchCost))}
            {row(t("فی کلو","Per kg", "لكل كجم"),money(unit))}
            {row(t("مکمل بوریاں","Full bags", "أكياس كاملة"),String(Math.floor((result.kg+1e-7)/v.bag)))}
            {row(t("باقی وزن","Loose weight", "الوزن المتبقي"),nf(Math.max(0,result.kg-Math.floor((result.kg+1e-7)/v.bag)*v.bag),3)+" kg")}
            {row(t("فی بوری لاگت","Cost per bag", "تكلفة الكيس"),money(unit*v.bag))}
            {row(t("فی بوری فروخت","Selling price per bag", "سعر بيع الكيس"),money(unit*v.bag*(1+v.markup/100)))}
            {row(t("مکمل مکسچر کا منافع","Margin on entire mix", "هامش الخلطة كاملة"),money(batchCost*v.markup/100))}
          </>:<>
            {row(t("فی جانور روزانہ","Daily feed/head", "علف الرأس يوميًا"),money(daily))}
            {row(t("پوری تعداد کا روزانہ خرچ","Group feed/day", "علف المجموعة يوميًا"),money(daily*v.n))}
            {row(t("مدت کی خوراک، سب جانور","Group feed for period", "علف المجموعة للفترة"),money(daily*v.n*v.days))}
            {grow&&<>{row(t("فی کلو ہدفی اضافہ","Feed per kg planned gain", "العلف لكل كجم نمو مستهدف"),money(daily/gain))}
              {row(t("کل لاگت فی جانور","Break-even per head", "تعادل الرأس"),money(full))}
              {v.sale>0&&row(t("پوری تعداد کا متوقع منافع","Group projected profit", "ربح المجموعة المتوقع"),money((v.sale-full)*v.n))}</>}
            {milk&&<>{row(t("گروپ کا روزانہ دودھ","Group milk per day", "حليب المجموعة يوميًا"),nf(v.milk*v.n)+" kg")}
              {row(t("فی کلو دودھ پر خوراک","Feed per kg of milk", "علف لكل كيلو حليب"),money(daily/v.milk))}
              {row(t("خوراک نکال کر روزانہ آمدنی، سب جانور","Daily group income after feed", "دخل المجموعة اليومي بعد العلف"),money((v.milk*v.rate-daily)*v.n))}</>}
            <p className={caption}>{t("مقدار اور نرخ مستقل فرض ہیں۔ وقت کے ساتھ وزن اور کھپت دوبارہ درج کریں۔","Constant intake and prices assumed. Recalculate as weight and intake change.", "بافتراض ثبات الأسعار والاستهلاك. أعد الحساب عند تغير الوزن والاستهلاك.")}</p>
          </>}
        </div>
      </div>
      {!batch&&<details open className={box}><summary className="cursor-pointer font-bold">{t("سب جانوروں کی روزانہ خوراک","Daily mix for all animals", "خلطة القطيع اليومية")}</summary>
        {rows.map((r,i)=><div key={i}>{row(r.name,nf(r.kg*v.n,3)+" kg")}</div>)}</details>}
      <div className="no-print flex flex-wrap gap-2">
        <button className={btn} onClick={()=>window.print()}>{t("پرنٹ / PDF","Print / PDF", "طباعة / PDF")}</button>
        <a className={soft} target="_blank" rel="noopener noreferrer" href={"https://wa.me/?text="+encodeURIComponent(summary)}>{t("واٹس ایپ","WhatsApp", "واتساب")}</a>
      </div>
    </section>:<p className={warn}>{problem||t("مقدار درج کریں۔","Enter a quantity.", "أدخل كمية.")}</p>}
  </div>;
}
