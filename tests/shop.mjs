// Node 24, from the project root. These checks cover the dated AB Trader cash list.
import assert from "node:assert/strict";
import { stock, groups, parseQuantity, matches, summarize, RATE_DATE } from "../src/lib/feed-shop.ts";

assert.equal(RATE_DATE, "2026-12-21");
assert.equal(new Set(stock.map(p => p.id)).size, 45);
assert.equal(Object.keys(groups).length, 6);
assert.equal(stock.filter(p => p.price !== null).length, 39);
assert.deepEqual(stock.filter(p => p.price === null).map(p => p.id),
  ["masoor","mongi","mash-kutta","moth-kutta","hdf-pala","pdf-pala"]);
assert.ok(stock.every(p => p.ur && p.en && p.ar && (p.price === null || p.price > 0)));
assert.deepEqual(stock.filter(p => p.unit !== "kg").map(p => [p.id,p.unit,p.price]), [
  ["chokar",34,2850],["sa-feed",40,3800],["ndf-pala",48,4400],["hdf-pala",48,null],
  ["pdf-pala",48,null],["fazlani-atti",40,3350],["master-feed",40,3800],["cow-mat","piece",5200],
]);
const find = id => stock.find(p => p.id === id);
for (const word of ["مکئی", "makai", "Maize", "ذرة"]) assert.ok(matches(find("makai"), word));
assert.equal(parseQuantity(find("makai"), "۲٫۵"), 2.5);
assert.equal(parseQuantity(find("makai"), "٢٫٥"), 2.5);
for (const bad of ["", "-1", "NaN", "Infinity", "0", "1.5", "1e3"]) {
  assert.equal(summarize({chokar:bad}).valid, false);
  assert.equal(summarize({"cow-mat":bad}).valid, false);
}
const mixed = summarize({makai:"40",chokar:"2",masoor:"1"});
assert.equal(mixed.unpriced,1);
assert.equal(mixed.subtotal,8600);
assert.equal(mixed.lines.find(l => l.p.id === "masoor").paisa,null);
assert.equal(summarize({makai:"0.25"}).subtotal,18.13);
assert.equal(summarize({masoor:"5"}).valid,true);
assert.equal(summarize({}).valid,false);
console.log("Shop prices, units, search and cart passed.");
