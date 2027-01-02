"use client";
import {useEffect,useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {todayPK,pathFor,readMonth,seed} from "@/lib/mandi";

export function MandiEditor({sb}:{sb:SupabaseClient}){
  const [day,setDay]=useState(todayPK);
  const [values,setValues]=useState(["",""]);
  const [original,setOriginal]=useState("");
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    let active=true;
    setOriginal(""); setStatus(""); setValues(["",""]);
    if(day) readMonth(day).then(data=>{
      if(active){
        setOriginal(JSON.stringify(data[day]??null));
        setValues((data[day]??seed[day]??[null,null]).map(v=>String(v??"")));
      }
    }).catch(()=>{if(active)setStatus("ریکارڈ نہیں کھلا۔ صفحہ دوبارہ کھولیں۔")});
    return ()=>{active=false};
  },[day]);
  async function publish(){
    setBusy(true); setStatus("");
    try{
      const data=await readMonth(day);
      if(JSON.stringify(data[day]??null)!==original){setStatus("ریٹ بدل چکا ہے۔ صفحہ دوبارہ کھولیں۔");return}
      const [am,pm]=values.map(v=>Number(v)||null);
      data[day]=[am,pm];
      const {error}=await sb.storage.from("images").upload(pathFor(day),new Blob([JSON.stringify(data)],{type:"application/json"}),{upsert:true,cacheControl:"0",contentType:"application/json"});
      if(error) throw error;
      setOriginal(JSON.stringify(data[day]));
      setStatus("ریٹ محفوظ ہو گیا۔ عوامی صفحے پر تاریخ اور نرخ چیک کریں۔");
    }catch{setStatus("ریٹ محفوظ نہیں ہو سکا۔ اسٹوریج کی اجازت اور کنکشن چیک کریں۔")}
    finally{setBusy(false)}
  }
  return <form dir="rtl" onSubmit={e=>{e.preventDefault();void publish()}} className="grid gap-4 rounded-2xl bg-white p-5 leading-loose">
    <h2 className="font-bold">کراچی دودھ منڈی • روپے فی 40 کلو</h2>
    <label>تاریخ <input type="date" required disabled={busy} value={day} max={todayPK()} onChange={e=>setDay(e.target.value)}/></label>
    {["صبح","شام"].map((label,i)=><label key={label}>{label} <input className="rounded-xl border p-2" type="number" min="0.01" step="0.01" disabled={!original||busy} value={values[i]} onChange={e=>{setStatus("");setValues(values.map((v,j)=>i===j?e.target.value:v))}}/></label>)}
    <p>صرف تصدیق شدہ ریٹ لکھیں۔ خالی خانہ اس وقت کا ریٹ ہٹا دے گا۔</p>
    <button disabled={!original||busy||!values.some(Boolean)} className="rounded-xl bg-st-primary p-3 text-white disabled:opacity-50">ریٹ شائع کریں</button>
    <p role="status">{status}</p>
  </form>
}
