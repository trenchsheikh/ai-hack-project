import test from "node:test";import assert from "node:assert/strict";
import {toolkits,workflows,capabilities,tools,evidence,agentSkill,searchWorkflows} from "../src/intelligence/capability-toolkits.js";
import {CAPABILITY_TOOLS,capabilityCall} from "../src/mcp/capability-tools.js";
import {hostRoute} from "../src/lib/hosts.js";
test("20 roles, 100 distinct workflows with resolvable graph references",()=>{assert.equal(toolkits.length,20);assert.equal(workflows.length,100);assert.equal(new Set(workflows.map(w=>w.id)).size,100);for(const t of toolkits){assert.equal(t.workflows.length,5);for(const w of t.workflows){assert.equal(w.occupation_id,t.id);assert.ok(w.steps.length>=4&&w.output&&w.prerequisites&&w.human_checkpoint);assert.ok(w.capability_ids.every(id=>capabilities[id]));assert.ok(w.tool_ids.every(id=>tools[id]));assert.ok(w.evidence_ids.every(id=>evidence[id]));assert.ok(w.stop_conditions.length);if(w.risk==="high")assert.equal(w.autonomy_ceiling,"inform_or_draft");}}});
test("search and task tools return the same workflow data",()=>{const matches=searchWorkflows("RAG assistant","ai-engineering");assert.ok(matches.length>0);assert.equal(matches[0].title,"Build a RAG assistant");assert.equal(searchWorkflows("RAG assistant","medicine").length,0);assert.deepEqual(capabilityCall("get_agent_skill",{id:matches[0].id}).skill,agentSkill(matches[0]));assert.equal(capabilityCall("get_toolkit",{id:"not-real"}).error,"Unknown toolkit");assert.equal(capabilityCall("search_occupations",{}).items.length,20);assert.ok(CAPABILITY_TOOLS.every(t=>t.annotations.readOnlyHint));});
test("capability endpoint is explicitly read only",()=>{assert.equal(hostRoute("sophia.fhilo.io","/api/capabilities").kind,"portal");assert.equal(hostRoute("sophia.fhilo.io","/api/capabilities","","POST").kind,"deny");});

import {publicCall} from "../src/mcp/tools.js";
import {dispatch,PUBLIC_TOOLS} from "../src/mcp/protocol.js";
test("standard MCP search and fetch expose citable workflows with safety boundaries",async()=>{
 const ctx={tools:PUBLIC_TOOLS,call:publicCall};
 const call=(name,args)=>dispatch({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}},ctx);
 const r=await call("search",{query:"RAG assistant"});
 const hit=r.result.structuredContent.results.find(x=>x.id.startsWith("workflow/"));
 assert.ok(hit);
 assert.match(hit.url,/\/api\/capabilities\?workflow=/);
 const result=await call("fetch",{id:hit.id});
 const doc=result.result.structuredContent;
 assert.equal(doc.id,hit.id);
 assert.equal(doc.url,hit.url);
 const skill=JSON.parse(doc.text);
 assert.ok(skill.human_checkpoint&&skill.evidence.length&&skill.stop_conditions.length);
 assert.equal((await call("fetch",{id:"workflow/not-real"})).result.isError,true);
});
