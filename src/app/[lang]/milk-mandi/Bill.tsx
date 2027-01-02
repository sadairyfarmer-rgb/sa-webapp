"use client";
import {useEffect,useState} from "react";
import {calculate,format,offset,readMonth,seed,todayPK,type Fields,type Rates} from "@/lib/mandi";

export default function Bill({lang}:{lang:string}){
  const t=(ur:string,en:string,ar:string)=>lang==="ur"?ur:lang==="ar"?ar:en;
  const title=t("کراچی دودھ منڈی","Karachi milk market","سوق الحليب في كراتشي");
  const shifts=[t("صبح","Morning","صباحاً"),t("شام","Evening","مساءً")];
  const per=t("روپے فی من","PKR per maund","روبية لكل 40 كغ");
  const kg=t("کلو","kg","كغ"), mun=t("من","Maund","وحدة 40 كغ");
  const commission=t("کرایہ یا کمیشن فی من (±)","Freight or commission per maund (±)","النقل أو العمولة لكل 40 كغ (±)");
  const [today,setToday]=useState("");
  const [from,setFrom]=useState("");
  const [count,setCount]=useState(1);
  const [rates,setRates]=useState<Rates>(seed);
  const [error,setError]=useState(false);
  const [tick,setTick]=useState(0);
  const [rows,setRows]=useState<Record<string,Fields>>({});
  const [info,setInfo]=useState<Fields>({});
  const [preview,setPreview]=useState(false);
  useEffect(()=>{
    setToday(todayPK());setFrom(todayPK());
    const timer=setInterval(()=>{setToday(todayPK());setTick(v=>v+1)},300000);
    return ()=>clearInterval(timer);
  },[]);
  const start=from||today;
  const dates=start?Array.from({length:count},(_,i)=>offset(start,i)):[];
  const months=Array.from(new Set([today,...dates].filter(Boolean).map(d=>d.slice(0,7)))).join(",");
  useEffect(()=>{
    if(!months)return;
    let active=true;
    Promise.allSettled(months.split(",").map(readMonth)).then(results=>{
      if(!active)return;
      setError(results.some(r=>r.status==="rejected"));
      setRates(Object.assign({},seed,...results.map(r=>r.status==="fulfilled"?r.value:{})));
    });
    return ()=>{active=false};
  },[months,tick]);
  const bill=dates.map(day=>calculate(day,rows[day]||{},rates,info.fee||"0"));
  const weight=bill.reduce((n,b)=>n+b.weight,0);
  const amount=bill.reduce((n,b)=>n+b.amount,0);
  const balance=amount+Number(info.old||0)-Number(info.paid||0);
  const invalid=bill.some(b=>b.invalid)||Number(info.paid||0)<0||!Number.isFinite(balance)||!from;
  const ready=!invalid&&weight>0;
  const total=t("کل رقم","Total PKR","المجموع");
  const due=t("بقایا","Balance PKR","الرصيد");
  const old=t("پچھلا بقایا","Previous balance","الرصيد السابق");
  const paid=t("وصولی","Paid","المدفوع");
  const qty=(v:number)=>format(Math.floor(v/40))+" "+mun+" "+format(Math.round((v%40)*1000)/1000)+" "+kg;
  const lines=[title,info.name,...bill.filter(b=>b.weight).map(b=>[
    b.day,...b.parts.map((p,i)=>p.weight?shifts[i]+" "+format(p.weight)+" "+kg+" × ("+p.rate+" + "+b.fee+") / 40":"").filter(Boolean),
    "= "+format(b.amount)].join(" • ")),qty(weight),total+" "+format(amount),old+" "+(info.old||0),paid+" "+(info.paid||0),due+" "+format(balance),"CattleColony.com"].filter(Boolean).join("\n");
  const input="block w-full min-w-0 rounded-xl border border-[#c9d9d0] bg-white px-2 py-2 text-base leading-normal text-[#103d31] focus:outline-emerald-600";
  const button="rounded-xl bg-[#134d3d] px-4 py-2 font-bold text-white disabled:opacity-40";
  function field(key:string,label:string,day="",fallback="",placeholder="0"){
    const values=day?rows[day]||{}:info;
    return <label className="block min-w-0 text-sm leading-loose">{label}
      <input className={input} dir={key==="name"?"auto":"ltr"} type={key==="name"?"text":"number"} step="any" placeholder={key==="name"?"":placeholder} value={values[key]??fallback}
        onChange={e=>{
          const v=e.target.value;
          if(day)setRows({...rows,[day]:{...values,[key]:v}});
          else setInfo({...info,[key]:v});
        }}/>
    </label>
  }
  const history=Object.keys(rates).filter(d=>d<=today).sort().reverse().slice(0,10);
  return <main className="min-h-screen bg-[#f5f6ee] px-3 pt-5 pb-36 leading-loose text-[#133e32] print:bg-white">
    <div className="mx-auto max-w-3xl space-y-4">
      <section className="rounded-3xl bg-[#103e32] p-5 text-white print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-bold leading-loose">{title}</h1><bdi>{today}</bdi></div>
        <div className="my-4 grid grid-cols-2 gap-3">{shifts.map((s,i)=>{
          const r=rates[today]?.[i];
          return <div key={s} className="rounded-2xl bg-white/10 p-3"><h2>{s}</h2>
          {r?<><b className="block text-3xl text-[#ffe193]" dir="ltr">{format(r)}</b><div className="text-sm">{per}</div><div className="text-sm">{format(r/40)} {t("روپے فی کلو","PKR/kg","روبية للكيلو")}</div></>:t("ریٹ کا انتظار ہے","Awaiting rate","بانتظار السعر")}</div>
        })}</div>
        <div className="flex flex-wrap justify-between gap-2 text-sm"><span>{t("مشترکہ کمیٹی • 1 من = 40 کلو","Mushtarika • 1 maund = 40 kg","اللجنة المشتركة • الوحدة 40 كغ")}</span>
        <button className="underline" onClick={()=>setTick(tick+1)}>{t("دوبارہ چیک کریں","Refresh","تحديث")}</button></div>
        {error&&<p role="alert" className="text-amber-200">{t("تازہ ریکارڈ نہیں کھلا۔ بل سے پہلے نرخ کی تصدیق کریں۔","Refresh failed. Verify rates before billing.","تعذر التحديث. تحقق من الأسعار.")}</p>}
      </section>
      <details className="rounded-2xl bg-white p-4 print:hidden"><summary className="cursor-pointer font-bold">{t("گزشتہ نرخ دیکھیں","Rate history","الأسعار السابقة")} • {per}</summary>
        <table className="w-full text-center"><thead><tr><th>{t("تاریخ","Date","التاريخ")}</th><th>{shifts[0]}</th><th>{shifts[1]}</th></tr></thead><tbody>
        {history.map(d=><tr key={d} className="border-t border-gray-100"><td><button className="underline" onClick={()=>{setFrom(d);setPreview(false)}}>{d}</button></td>{rates[d].map((v,i)=><td key={i}>{v?format(v):"—"}</td>)}</tr>)}</tbody></table>
      </details>
      <p className="text-sm print:hidden">{t("1 اور 2 جنوری 2027 کے نرخ کا ماخذ","Source for 1–2 Jan 2027","مصدر أسعار 1 و2 يناير 2027")} • <a className="underline" href="https://gujjarmilkwholesalers.com/mandi-rate" target="_blank" rel="noreferrer">Gujjar Milk Wholesalers</a></p>
      <h2 className="text-xl font-bold">{t("دودھ کا منڈی بل","Milk bill","فاتورة الحليب")}</h2>
      <div className={preview&&ready?"hidden":"space-y-3 print:hidden"}>
        <section className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4">
          <div className="col-span-2">{field("name",t("دکاندار یا فارمر کا نام","Shop or farmer","المتجر أو المزارع"))}</div>
          <label className="min-w-0">{t("شروع کی تاریخ","Start date","تاريخ البدء")}<input className={input} type="date" min="2000-01-01" max="2099-12-31" value={from} onChange={e=>setFrom(e.target.value.slice(0,10).match(/^\d{4}-\d\d-\d\d$/)?.[0]||"")}/></label>
          <label>{t("دن","Days","الأيام")}<select className={input} value={count} onChange={e=>setCount(+e.target.value)}>{Array.from({length:31},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
          <div className="col-span-2">{field("fee",commission)}</div>
        </section>
        {bill.map(b=><section key={b.day} className="space-y-2 rounded-2xl bg-white p-4">
          <div className="flex justify-between font-bold"><bdi>{b.day}</bdi><bdi>{b.invalid?"—":format(b.amount)}</bdi></div>
          {shifts.map((s,i)=><div key={s} className="grid grid-cols-[1fr_1fr_1.6fr] gap-2 border-t border-gray-100 pt-2">
            <b className="col-span-3">{s} {rows[b.day]?.["r"+i]!==undefined&&<button className="text-xs underline" onClick={()=>{const f={...rows[b.day]};delete f["r"+i];setRows({...rows,[b.day]:f})}}>{t("اصل ریٹ بحال کریں","Restore rate","استعادة السعر")}</button>}</b>
            {field("m"+i,mun,b.day)}{field("k"+i,kg,b.day)}{field("r"+i,per,b.day,String(rates[b.day]?.[i]??""),"—")}
          </div>)}
          {field("fee",commission,b.day,"",info.fee||"0")}
          {b.invalid&&<p className="text-red-700">{t("مقدار اور ریٹ چیک کریں۔ پورے من اور باقی کلو لکھیں۔","Check quantity and rate. Enter whole maunds and extra kg.","تحقق من الكمية والسعر.")}</p>}
        </section>)}
        <div className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4">{field("old",old)}{field("paid",paid)}</div>
      </div>
      {ready&&<pre dir="auto" className={(preview?"block":"hidden")+" whitespace-pre-wrap break-words rounded-2xl bg-white p-4 font-sans leading-loose print:block"}>{lines}</pre>}
      <div className="space-y-2 rounded-2xl bg-[#ffebaf] p-4 font-bold print:hidden" aria-live="polite">
        <div>{invalid?"—":qty(weight)}</div><div>{total}　{invalid?"—":format(amount)}</div><div>{due}　{invalid?"—":format(balance)}</div>
      </div>
      <div className="flex flex-wrap gap-2 print:hidden">
        <button className={button} disabled={!ready} onClick={()=>setPreview(!preview)}>{preview&&ready?t("ترمیم","Edit","تعديل"):t("بل دیکھیں","Preview","معاينة")}</button>
        <button className={button} disabled={!ready} onClick={()=>window.print()}>{t("پرنٹ یا پی ڈی ایف","Print / PDF","طباعة / PDF")}</button>
        <button className={button} disabled={!ready} onClick={()=>window.open("https://wa.me/?text="+encodeURIComponent(lines),"_blank","noopener,noreferrer")}>{t("واٹس ایپ","WhatsApp","واتساب")}</button>
        <button className="underline" onClick={()=>{if(confirm(t("موجودہ بل صاف کریں؟","Clear this bill?","مسح الفاتورة؟"))){setRows({});setInfo({});setCount(1);setFrom(today);setPreview(false)}}}>{t("نیا بل","New bill","فاتورة جديدة")}</button>
      </div>
    </div>
  </main>
}
