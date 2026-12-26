// Run with Node 24 from the repository root. Isolate pure functions from Next and catalogue imports.
import {readFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
import assert from 'node:assert/strict';
const read=f=>readFileSync("src/"+f,"utf8")
const func=(s,i)=>s.slice(s.indexOf(i),s.indexOf("\n}",s.indexOf(i))+2);
const code=func(read("lib/nutrition.ts"),"export function simplex")+read("lib/herd-mix.ts").split("\n").slice(1).join("\n")+read("lib/livestock.ts")+"\nexport "+func(read("components/tools/HerdPlanner.tsx"),"function samples");
const {mix,formulate,directory,route,samples}=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(code)).toString('base64'));
assert.equal(new Set(directory.map(([k])=>route(k))).size,11);
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,[a,b].join(" "));
const batch=samples(true,false),feed=samples(false,true);
const b=mix(batch); near(b.kg,40);near(b.dm,35.68);near(b.cost+200,3960);near(b.cpKg,1.602+1.7088+3.312);
near(mix([feed[0]]).cpKg,.24);near(mix([{...feed[0],wet:true,cp:2.4}]).cp,8);
for(const mode of [true,false])for(const closest of [true,false]){
const a={batch:mode,amount:mode?1000:10,cp:mode?17:15,tdn:mode?75:65,ndf:mode?10:28,rough:mode?0:40};
const rows=mode?batch:feed;
const s=formulate(rows,a,closest);assert.ok(s);const m=mix(s);near(mode?m.kg:m.dm,a.amount);
for(const k of ['cp','tdn','ndf'])assert.ok(m[k]>=a[k]-.001);
assert.ok(m.forage>=a.rough-.001);assert.equal(formulate(rows,{...a,cp:90},closest),null);
assert.ok(m.cost>0);
}
const four = feed.slice(0,4).map((r,i)=>({...r,kg:[10,1,5,2][i]}));
const combined=mix(four);
near(combined.dm,3+.9+.75+1.8);
near(combined.cpKg,.24+.0315+.15+.288);
near(combined.cost,230+40+30+190);
near(combined.forage,100*4.65/6.45);
console.log("Herd calculator checks passed");
