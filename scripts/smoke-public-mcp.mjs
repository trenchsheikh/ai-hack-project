// Run with Node 22+: node scripts/smoke-public-mcp.mjs [public origin]
import assert from "node:assert/strict";
const base=new URL(process.argv[2]||"https://www.fhilo.io");
assert.ok(base.protocol==="https:"||base.hostname==="localhost","Use HTTPS or localhost");
const url=new URL("/api/mcp",base);let id=0,version="2025-11-25";
async function rpc(method,params={},notification=false){
 const payload={jsonrpc:"2.0",...(notification?{}:{id:++id}),method,params};
 const res=await fetch(url,{method:"POST",redirect:"error",headers:{"Content-Type":"application/json","Accept":"application/json, text/event-stream","MCP-Protocol-Version":version},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
 if(notification){assert.equal(res.status,202);return;}
 assert.equal(res.status,200,method+" HTTP response");
 assert.match(res.headers.get("content-type")||"",/application\/json/);
 const data=await res.json();assert.equal(data.jsonrpc,"2.0");assert.equal(data.id,payload.id);return data;
}
async function call(name,args){
 const r=await rpc("tools/call",{name,arguments:args});assert.ok(!r.error&&!r.result.isError,name+" failed");return r.result.structuredContent??JSON.parse(r.result.content[0].text);
}
const init=await rpc("initialize",{protocolVersion:version,capabilities:{},clientInfo:{name:"fhilo-launch-smoke",version:"1.0"}});
assert.ok(init.result?.capabilities?.tools);version=init.result.protocolVersion;
await rpc("notifications/initialized",{},true);
const list=(await rpc("tools/list")).result.tools;
for(const name of ["search","fetch","search_occupations","get_toolkit","assess_task","get_agent_skill","find_funding","compare_ai_models"])assert.ok(list.some(t=>t.name===name),name+" missing");
assert.ok(list.every(t=>t.annotations?.readOnlyHint===true),"Public MCP must be read-only");
assert.ok(!list.some(t=>["get_my_profile","find_candidates","update_my_profile"].includes(t.name)));
const occupations=await call("search_occupations",{});assert.equal(occupations.items.length,20);
const result=await call("search",{query:"RAG assistant"});const hit=result.results.find(x=>x.id.startsWith("workflow/"));assert.ok(hit,"No workflow search hit");
const doc=await call("fetch",{id:hit.id});assert.equal(doc.url,hit.url);const skill=JSON.parse(doc.text);assert.ok(skill.human_checkpoint&&skill.stop_conditions.length&&skill.evidence.length);
const rejected=await rpc("tools/call",{name:"get_my_profile",arguments:{}});assert.equal(rejected.error.code,-32602);
const source=await fetch(doc.url,{signal:AbortSignal.timeout(15000)});assert.equal(source.status,200,"Workflow source URL unavailable");const sourceDoc=await source.json();assert.equal(sourceDoc.workflow.id,skill.workflow_id);
const hackathons=await call("find_hackathons",{limit:3});for(const h of hackathons.items){assert.match(h.url,/^https:\/\/www\.fhilo\.io\/discover\/item\//);assert.equal(h.source_url,h.url);const urls=JSON.stringify(h).match(/https?:\/\/[^"\s]+/g)||[];assert.ok(urls.every(u=>u.startsWith("https://www.fhilo.io/discover/item/")));const fetched=await call("get_discovery",{id:h.id});assert.equal(fetched.items[0].url,h.url);const page=await fetch(h.url,{signal:AbortSignal.timeout(15000)});assert.equal(page.status,200,"Event detail page unavailable");}const catalogue=await call("compare_ai_models",{});assert.ok(Array.isArray(catalogue.items),"Model catalogue unavailable");
console.log("Public MCP passed: initialization, notifications, "+list.length+" read-only tools, 20 professions, citable workflow, privacy rejection and catalogue access. Model records returned: "+catalogue.items.length);
