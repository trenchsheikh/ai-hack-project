import test from "node:test";
import assert from "node:assert/strict";
import {dispatch} from "../src/mcp/protocol.js";
import {publicSophia,publicHandoff} from "../src/sophia/public.js";
import {askSophia} from "../src/sophia/engine.js";
const invoke=(name,args)=>dispatch({id:1,jsonrpc:"2.0",method:"tools/call",params:{name,arguments:args}},{
  tools:[publicSophia],call:(_,input)=>askSophia(publicHandoff(input),{})
});
test("Public handoff supplies PAIRS without private data, spending or writes",async()=>{
  const objective="Build a RAG assistant";
  const out=(await invoke("ask_sophia",{objective})).result.structuredContent;
  assert.equal(out.ai_status,"off");
  assert.ok(out.pairs);
  assert.equal(out.submitted,false);
  for(const injection of [{userId:"other"},{allow_ai:true},{profile:{}},{confirmation:"confirmed"}])
    assert.equal((await invoke("ask_sophia",{objective,...injection})).error.code,-32602);
  assert.equal((await invoke("get_user_context",{})).error.code,-32602);
});
