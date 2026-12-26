import { simplex } from "./nutrition";

export type Line = {
  name:string; kg:number; dm:number; cp:number; tdn:number; ndf:number;
  adf:number|null; cf:number|null; fat:number|null; price:number;
  min:number; max:number; forage:boolean; wet:boolean;
};
export type Targets={amount:number;batch:boolean;cp:number;tdn:number;ndf:number;rough:number};
type Metric="cp"|"tdn"|"ndf"|"adf"|"cf"|"fat";
const fraction=(r:Line,k:Metric)=>(r[k]??0)/(r.wet?100:r.dm)*r.dm/100;
export function mix(rows:Line[]){
  const sum=(f:(r:Line)=>number)=>rows.reduce((s,r)=>s+r.kg*f(r),0);
  const kg=sum(()=>1),dm=sum(r=>r.dm/100);
  const avg=(k:Metric)=>dm>0&&!rows.some(r=>r.kg>0&&r[k]==null)?sum(r=>fraction(r,k))*100/dm:null;
  return {kg,dm,cost:sum(r=>r.price),cp:avg("cp"),cpKg:sum(r=>fraction(r,"cp")),
    tdn:avg("tdn"),ndf:avg("ndf"),fat:avg("fat"),cf:avg("cf"),adf:avg("adf"),
    forage:dm?100*sum(r=>r.forage?r.dm/100:0)/dm:0};
}

// Decision variables are kg as fed. Nutrient bounds reference actual DM.
// Inclusion limits are as-fed percentages for batches and DM shares for rations.
export function formulate(rows:Line[],target:Targets,closest:boolean){
  if(!rows.length||target.amount<=0||rows.some(r=>r.dm<=0||r.price<=0||r.tdn<=0||r.max<r.min))return null;
  const constraints:Parameters<typeof simplex>[1]=[];
  const n=rows.length;
  const basis=rows.map(r=>target.batch?1:r.dm/100);
  constraints.push({a:basis,op:"=",b:target.amount});
  for(const k of ["cp","tdn","ndf"] as const){
    constraints.push({a:rows.map(r=>fraction(r,k)-r.dm*target[k]/10000),op:">=",b:0});
  }
  if(!target.batch)constraints.push({a:rows.map(r=>r.dm/100*(Number(r.forage)-target.rough/100)),op:">=",b:0});
  rows.forEach((r,i)=>{
    for(const op of ["<=",">="] as const){
      constraints.push({a:basis.map((v,j)=>i===j?v:0),op,b:target.amount*(op==="<="?r.max:r.min)/100});
    }
  });
  const c=rows.map(r=>r.price);
  if(closest){
    constraints.forEach(r=>r.a=r.a.concat(rows.map(()=>0)));
    c.fill(0);c.push(...rows.map(()=>1));
    rows.forEach((r,i)=>{
      for(const sign of [1,-1]){
        constraints.push({a:c.map((_,j)=>j===i?sign:j===n+i?-1:0),op:"<=",b:sign*r.kg});
      }
    });
  }
  const sol=simplex(c,constraints);
  if(!sol||sol.some(x=>!Number.isFinite(x)||x< -1e-6))return null;
  for(const r of constraints){
    const diff=r.a.reduce((s,v,i)=>s+v*sol[i],0)-r.b;
    if(r.op==="="?Math.abs(diff)>1e-5:r.op===">="?diff< -1e-5:diff>1e-5)return null;
  }
  return rows.map((r,i)=>({...r,kg:Math.max(0,+sol[i].toFixed(5))}));
}
