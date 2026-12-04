import test from "node:test";import assert from "node:assert/strict";
import {queryTerms,retrievalArgs,workflowMatches} from "../src/mcp/retrieval.js";
import {DISCOVERY_TOOLS} from "../src/mcp/intelligence-tools.js";
import {validParams} from "../src/mcp/protocol.js";
import {workflows} from "../src/intelligence/capability-toolkits.js";
test("normal language expands useful synonyms and removes filler",()=>{const t=queryTerms("Find me agent automation coding");for(const x of ["agent","agentic","automate","code"])assert.ok(t.includes(x));assert.ok(!t.includes("me"));});
test("structured filters are bounded and validated",()=>{const s=DISCOVERY_TOOLS.find(x=>x.name==="find_hackathons").inputSchema;assert.ok(validParams({region:"UK",format:"in_person",limit:12,include_global:false,min_prize:500,currency:"GBP"},s));assert.ok(!validParams({limit:51},s));assert.ok(!validParams({limit:"10"},s));assert.ok(!validParams({include_global:"true"},s));assert.equal(retrievalArgs({region:"UK"}).p_include_global,false);assert.ok(retrievalArgs({min_prize:100}).error);assert.ok(retrievalArgs({starts_after:"2026-02-30"}).error);assert.ok(retrievalArgs({since:"yesterday"}).error);});
test("automation retrieves profession workflows instead of an empty catalogue",()=>{assert.ok(workflowMatches(workflows,"automation").length);assert.ok(workflowMatches(workflows,"RAG assistant").some(w=>w.title==="Build a RAG assistant"));assert.equal(workflowMatches(workflows,"automation",3).length,3);});
