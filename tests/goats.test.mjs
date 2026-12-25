import { test } from "node:test";
import assert from "node:assert/strict";
import { goatPlan } from "../src/components/tools/goat-model.js";
import { mountGoats } from "../src/components/tools/goat-app.js";

const rows=[{g:100,dm:90,cp:19,tdn:76,price:125}];
test("starter solids include milk exactly once",()=>{
 const a=goatPlan(0,{bw:8,days:30,milk:1.2,solids:13,mcp:25,rate:200,gain:150},rows);
 assert.equal(a.dm,246); assert.equal(a.cp,56.1); assert.equal(a.expense,252.5);
});
test("target gain, budget and minerals",()=>{
 const a=goatPlan(2,{bw:40,age:12,target:70,days:180,buy:45000,sale:110000,other:5000,ca:.6,p:.3},rows);
 assert.equal(a.adg,30000/180); assert.equal(a.ratio,2);assert.equal(a.profit,57750);
});
test("saleable volume does not change lactation energy",()=>{
 const v={bw:50,milk:3,kids:1,rate:300,fat:4.5,protein:3.5,gest:0,days:30};
 const a=goatPlan(3,v,rows);
 assert.equal(a.income,600);assert.equal(a.me,goatPlan(3,{...v,kids:0},rows).me);
 assert.equal(a.milkMP,152.25);
});
test("late gestation boundaries and twin allowance",()=>{
 for(const [gest,me] of [[90,0],[91,.4],[100,.4],[101,1.9],[120,3.1],[150,5.7]]){
 const a=goatPlan(4,{bw:50,gest,litter:2,birth:3,milk:0,days:30},rows);
 assert.equal(a.gestME,me);
 if(gest===120)assert.equal(a.gestMP,38.4);
 }
});
test("render both languages and every mode with live feed names escaped",()=>{
 for(const lang of ["ur","en"])for(const kids of [true,false]){
  const nodes={},events={};
  const root={querySelector:k=>k==="input:invalid"?null:nodes[k]??={},addEventListener:(k,f)=>events[k]=f};
  mountGoats(root,lang,kids,[{name:{ur:"<bad>",en:"<bad>"},dm:90,cp:18,tdn:75,price:100}]);
  for(const i of kids?[0,1]:[2,3,4]){
   events.click({target:{closest:()=>({dataset:{mode:String(i)}})}});
   assert.doesNotMatch(nodes["#go-result"].innerHTML,/NaN|undefined|Infinity/);
   assert.match(nodes["#go-result"].innerHTML,/MJ/);
   assert.match(nodes["#go-feeds"].innerHTML,/&lt;bad&gt;/);
   if(i===3){events.input({type:'input',target:{tagName:'INPUT',dataset:{key:'kids'},value:'9'}});assert.equal(nodes["#go-result"].innerHTML,'')}
  }
 }
});
