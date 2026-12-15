import test from "node:test";
import assert from "node:assert/strict";
import {planOpportunity,GRAPH_NODES,GRAPH_EDGES} from "../src/intelligence/opportunity-graph.js";
import {buildOpportunityMap} from "../src/intelligence/opportunity-engine.js";
test("accessibility expands to transport and assistive technology",()=>{const g=planOpportunity("Build an AI accessibility app for London",["data","technology"]);assert.equal(g.paths.length,2);assert.ok(g.paths.some(p=>p.terms.includes("step free access")));});
test("graph respects categories and unknown domains",()=>{assert.equal(planOpportunity("Explore an unknown ambition",["data"]).paths.length,0);assert.equal(planOpportunity("Create a climate data project",["data"]).paths.length,1);});
test("graph has valid edge references",()=>{const ids=new Set(GRAPH_NODES.map(n=>n._id));assert.ok(GRAPH_EDGES.every(e=>ids.has(e.from)&&ids.has(e.to)));});
test("graph expansion reaches retrieval without claiming confirmed matches",async()=>{const calls=[];const r=await buildOpportunityMap({goal:"Build an AI accessibility app for London",needs:"data"},async q=>{calls.push(q);return [];});assert.ok(calls.some(q=>q.terms.includes("step free access")));assert.equal(r.groups[0].items.length,0);assert.equal(r.graph.source,"editorial_snapshot");assert.ok(r.groups[0].pathways.length);});

test("broader ambitions offer concrete next steps",()=>{for(const goal of ["Become an electrician","Record an album","Open a shop","Start a charity"]){const g=planOpportunity(goal,["work","funding","data","people"],"UK");assert.ok(g.paths.some(p=>p.action));}});
test("UK source directories are not offered for US requests",()=>{const g=planOpportunity("Change career",["work"],"US");assert.ok(g.sources.every(s=>s.region==="GLOBAL"));});
