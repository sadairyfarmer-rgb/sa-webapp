export type Rates = Record<string, [number|null,number|null]>;
export const todayPK = () => new Date(Date.now()+18000000).toISOString().slice(0,10);
export function offset(day:string, n:number) {
  return new Date(Date.parse(day+"T00:00:00Z")+n*86400000).toISOString().slice(0,10);
}
export const pathFor = (day:string) => "mandi/"+day.slice(0,7)+".json";
export const format = (v:number) => v.toLocaleString("en-US",{maximumFractionDigits:2});
export const seed:Rates = {
  "2027-01-01":[8500,8300],
  "2027-01-02":[8200,8000]
};
export async function readMonth(day:string):Promise<Rates>{
  const base=process.env.NEXT_PUBLIC_SUPABASE_URL;
  if(!base) throw Error();
  const res=await fetch(base+"/storage/v1/object/public/images/"+pathFor(day)+"?v="+Date.now(),{cache:"no-store",signal:AbortSignal.timeout(9000)});
  if(!res.ok){
    const err=await res.json();
    if(res.status===404 || String(err.statusCode)==="404" || err.error==="not_found") return {};
    throw Error();
  }
  const data=await res.json();
  if(!data || Array.isArray(data) || typeof data!=="object") throw Error();
  for(const [key,pair] of Object.entries(data)){
    if(key.slice(0,7)!==day.slice(0,7)||!Array.isArray(pair)||pair.length!==2||
      !pair.every(n=>n===null || (Number.isFinite(n)&&n>0))) throw Error();
  }
  return data;
}
export type Fields = Record<string,string>;
export function calculate(day:string, f:Fields, rates:Rates, commission:string){
  const fee=Number(f.fee||commission);
  const parts=[0,1].map(i=>{
    const mun=Number(f["m"+i]||0), kg=Number(f["k"+i]||0);
    const weight=mun*40+kg;
    const rate=Number(f["r"+i]??rates[day]?.[i]??0);
    const invalid=mun<0||kg<0||!Number.isInteger(mun)||!Number.isFinite(weight)||
      (weight>0 && (!(rate>0)||rate+fee<0||!Number.isFinite(rate+fee)));
    return {weight,rate,invalid,amount:weight*(rate+fee)/40};
  });
  return {day,parts,fee,invalid:parts.some(p=>p.invalid),weight:parts[0].weight+parts[1].weight,
    amount:Math.round((parts[0].amount+parts[1].amount)*100)/100};
}
