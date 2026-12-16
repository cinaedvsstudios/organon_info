// Pure JavaScript state regression tests. Run: node tests/settings.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const ctx = vm.createContext({window:{}, console});
const app = read("app.js"), extra = read("extras.js");
new vm.Script(app);
new vm.Script(extra);
vm.runInContext(extra, ctx);
const pre = app.slice(app.indexOf("  const $"), app.indexOf("  let state=defaults()"));
const result=vm.runInContext(pre + `
const old=validate({version:1,theme:"lcars",cards:[{id:"old",type:"weather",config:{name:"Berlin",lat:52.52,lon:13.405}}]});
const sample=defaults();
sample.overviews[0].featured=freshCard("air");
sample.overviews[0].featured.refreshInterval=300;
sample.overviews[0].featured.notifyChanges=true;
sample.overviews[0].cards[0].design="instrument";
sample.lcarsSound=true;
sample.cycleInterval=60;
sample.textSize=120;
sample.overviews.push({id:"second",name:"Second",cards:[freshCard("notes")]});
sample.navigation.left.push({target:"overview:second",label:"Second"});
const loaded=validate(JSON.parse(JSON.stringify(sample)));
const types=Object.keys(modules);
const typeChecks=types.map(type=>{const s=defaults();s.cards=[freshCard(type)];return validate(JSON.parse(JSON.stringify(s))).cards[0].type===type});
({old:old.overviews.length===1&&old.cards[0].refreshInterval===0&&old.lcarsSound===false,
roundTrip:loaded.overviews[0].featured.refreshInterval===300&&loaded.overviews[0].featured.notifyChanges&&loaded.cards[0].design==="instrument"&&loaded.lcarsSound&&loaded.cycleInterval===60&&loaded.textSize===120&&loaded.overviews.length===2&&loaded.navigation.left.at(-1).target==="overview:second",
types:types.length, allTypes:typeChecks.every(Boolean),refreshable:Object.values(modules).filter(m=>m.refreshable).length})
`,ctx);
assert.ok(result.old,"Legacy settings migration");
assert.ok(result.roundTrip,"Settings round trip");
assert.ok(result.allTypes,"All registered module defaults");
console.log("PASS",result);
