import test from "node:test";
import assert from "node:assert/strict";
import { SOPHIA_MEMBER_TOOLS, sophiaMemberCall } from "../src/sophia/member.js";
import { validParams } from "../src/mcp/protocol.js";

const uid="11111111-1111-4111-8111-111111111111";
const id="22222222-2222-4222-8222-222222222222";
const saved={objective:"Find a hackathon",request_id:"request01",confirmation:"confirmed"};
function valid(tool,args) {
  return validParams(args,SOPHIA_MEMBER_TOOLS.find(x=>x.name===tool).inputSchema);
}
test("member tool schemas reject hidden identity, missing consent and malformed data",()=>{
  assert.equal(valid("create_agent_task",saved),true);
  assert.equal(valid("create_agent_task",{...saved,user_id:uid}),false);
  assert.equal(valid("create_agent_task",{...saved,confirmation:"yes"}),false);
  assert.equal(valid("get_user_context",{userId:uid}),false);
  assert.equal(valid("get_task_status",{task_id:"2334"}),false);
  assert.equal(valid("delete_agent_task",{task_id:id}),false);
  assert.equal(valid("record_capability",{capability:"Testing",evidence:"Verified output",request_id:"request02"}),false);
  assert.equal(valid("ask_sophia",{objective:"  "}),false);
  assert.equal(valid("ask_sophia",{objective:"Draft",allow_ai:"yes"}),false);
});
test("only the verified subject reaches the DB and engine, AI requires opt-in",async()=>{
  let inputs=[];
  const deps={
    rpc:async (user,action)=>{assert.equal(user,uid);assert.equal(action,"profile");return {profile:{skills:["Python"]}};},
    run:async input=>{inputs.push(input);return {submitted:false};},
  };
  assert.ok((await sophiaMemberCall(null,"ask_sophia",{},deps)).error);
  await sophiaMemberCall(uid,"ask_sophia",{objective:"Find events",userId:id},deps);
  await sophiaMemberCall(uid,"ask_sophia",{objective:"Draft",context:"Builder",event_id:id,allow_ai:true},deps);
  assert.equal(inputs[0].userId,uid);
  assert.equal(inputs[0].allowAI,false);
  assert.deepEqual(inputs[0].profile.skills,["Python"]);
  assert.equal(inputs[1].eventId,id);
  assert.equal(inputs[1].allowAI,true);
});
test("an idempotent retry returns the same result and never reruns the engine",async()=>{
  let record,calls=0;
  const deps={
    rpc:async (user,action,value)=>{
      assert.equal(user,uid);
      if(action==="profile") return {profile:{}};
      if(action==="start"){
        assert.deepEqual(value,{label:saved.objective,request_id:saved.request_id});
        if(record)return {...record,reused:true};
        return record={task_id:id,status:"running",reused:false};
      }
      if(action==="finish") return record=value;
      assert.fail(action);
    },
    run:async ()=>{calls++;return {submitted:false};},
  };
  const args={...saved,context:"Transient",allow_ai:true};
  const first=await sophiaMemberCall(uid,"create_agent_task",args,deps);
  const second=await sophiaMemberCall(uid,"create_agent_task",args,deps);
  assert.equal(first.status,"completed");
  assert.deepEqual(second.result,first.result);
  assert.equal(calls,1);
});
test("rate limit and failed execution never expose service errors",async()=>{
  const deps={
    rpc:async (_,action,value)=>action==="profile"?{profile:{}}:action==="start"?{task_id:id,status:"running"}:value,
    run:async ()=>{throw Error("secret");},
  };
  const failed=await sophiaMemberCall(uid,"create_agent_task",saved,deps);
  assert.equal(failed.status,"failed");
  assert.ok(!JSON.stringify(failed).includes("secret"));
  const limited=await sophiaMemberCall(uid,"create_agent_task",saved,{
    rpc:async (_,action)=>action==="profile"?{profile:{}}:{error:"limit"},
    run:async ()=>assert.fail("limit ignored"),
  });
  assert.equal(limited.error,"limit");
});
test("confirmed capability and deletion use scoped RPC calls only",async()=>{
  const deps={rpc:async (...args)=>args};
  const entry={capability:"Testing",evidence:"Built a test",request_id:"request02"};
  assert.ok((await sophiaMemberCall(uid,"record_capability",entry,deps)).error);
  assert.deepEqual(await sophiaMemberCall(uid,"record_capability",{...entry,confirmation:"confirmed"},deps),
    [uid,"record",{label:"Testing",evidence:entry.evidence,request_id:"request02"}]);
  assert.deepEqual(await sophiaMemberCall(uid,"delete_agent_task",{task_id:id,confirmation:"confirmed"},deps),[uid,"delete",{task_id:id}]);
  assert.deepEqual(await sophiaMemberCall(uid,"get_task_status",{task_id:id},deps),[uid,"status",{task_id:id}]);
  assert.deepEqual(await sophiaMemberCall(uid,"get_user_context",{},deps),[uid,"context",{}]);
});
