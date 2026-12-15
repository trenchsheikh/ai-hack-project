import test from "node:test";
import assert from "node:assert/strict";
import {LOCATIONS,normalizeRegion,inferRegion,geoDiscovery} from "../src/intelligence/opportunity-geography.js";
import {buildOpportunityMap} from "../src/intelligence/opportunity-engine.js";
test("249 ISO locations including Antarctica",()=>{assert.equal(LOCATIONS.length,249);assert.equal(normalizeRegion("GB"),"UK");assert.equal(normalizeRegion("AQ"),"AQ");assert.equal(normalizeRegion("XX"),"");});
test("local sources match country and resource need",()=>{for(const [code,need,url] of [["IN","work","ncs.gov.in"],["FR","work","francetravail.fr"],["AQ","work","bas.ac.uk"],["KE","work","nea.go.ke"]]){const r=geoDiscovery(code,need,["engineering"]);assert.ok(r.directories.some(s=>s.url.includes(url)));assert.ok(r.localCoverage);assert.ok(r.search.url.includes("google.com"));}assert.ok(!geoDiscovery("AQ","work",["engineering"]).directories.some(s=>s.url.includes("francetravail.fr")));});
test("country and city inference",()=>{assert.equal(inferRegion("Find work in India"),"IN");assert.equal(inferRegion("Find work in Paris"),"FR");assert.equal(inferRegion("Research in Antarctica"),"AQ");});
test("unsupported local coverage is explicitly separated",()=>{const r=geoDiscovery("BT","funding",["education"]);assert.equal(r.localCoverage,false);assert.equal(r.search.status,"external_search");});
test("opportunity engine returns location specific directories",async()=>{const r=await buildOpportunityMap({goal:"Become an electrician in India",region:"IN",needs:"work"},async()=>[]);assert.equal(r.region,"IN");assert.ok(r.groups[0].geo.directories.some(s=>s.url.includes("ncs.gov.in")));});

test("all ISO locations have provider queries and local search routes",()=>{for(const place of LOCATIONS){for(const need of ["people","funding","technology","data","events","work"]){const r=geoDiscovery(place.code,need,["education"]);assert.ok(r.search?.url,place.code+" "+need);if(["people","data","work"].includes(need))assert.ok(r.providerQueries.length,place.code+" "+need);}}});
test("French data is locally scoped",()=>{assert.ok(geoDiscovery("FR","data",["climate"]).directories.some(s=>s.url.includes("data.gouv.fr")));assert.ok(!geoDiscovery("IN","data",["climate"]).directories.some(s=>s.url.includes("data.gouv.fr")));});
test("non-Latin goals reach local discovery",async()=>{const r=await buildOpportunityMap({goal:"भारत में रोजगार के अवसर",region:"IN",needs:"work"},async()=>[]);assert.equal(r.region,"IN");assert.ok(r.groups[0].geo.directories.some(s=>s.url.includes("ncs.gov.in")));});
