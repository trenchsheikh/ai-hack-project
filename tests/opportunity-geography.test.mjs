import test from "node:test";
import assert from "node:assert/strict";
import {LOCATIONS,normalizeRegion,inferRegion,geoDiscovery} from "../src/intelligence/opportunity-geography.js";
import {buildOpportunityMap} from "../src/intelligence/opportunity-engine.js";
test("249 ISO locations including Antarctica",()=>{assert.equal(LOCATIONS.length,249);assert.equal(normalizeRegion("GB"),"UK");assert.equal(normalizeRegion("AQ"),"AQ");assert.equal(normalizeRegion("XX"),"");});
test("local sources match country and resource need",()=>{for(const [code,need,url] of [["IN","work","ncs.gov.in"],["FR","work","francetravail.fr"],["AQ","work","bas.ac.uk"],["KE","work","nea.go.ke"]]){const r=geoDiscovery(code,need,["engineering"]);assert.ok(r.directories.some(s=>s.url.includes(url)));assert.ok(r.localCoverage);assert.ok(r.search.url.includes("google.com"));}assert.ok(!geoDiscovery("AQ","work",["engineering"]).directories.some(s=>s.url.includes("francetravail.fr")));});
test("country and city inference",()=>{assert.equal(inferRegion("Find work in India"),"IN");assert.equal(inferRegion("Find work in Paris"),"FR");assert.equal(inferRegion("Research in Antarctica"),"AQ");});
test("unsupported local coverage is explicitly separated",()=>{const r=geoDiscovery("BT","funding",["education"]);assert.equal(r.localCoverage,false);assert.equal(r.search.status,"external_search");});
test("opportunity engine returns location specific directories",async()=>{const r=await buildOpportunityMap({goal:"Become an electrician in India",region:"IN",needs:"work"},async()=>[]);assert.equal(r.region,"IN");assert.ok(r.groups[0].geo.directories.some(s=>s.url.includes("ncs.gov.in")));});
