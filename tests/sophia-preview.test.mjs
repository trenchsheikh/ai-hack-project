import test from "node:test";
import assert from "node:assert/strict";
import {sophiaMemberCall} from "../src/sophia/member.js";
import {hostRoute} from "../src/lib/hosts.js";
test("First-party Sophia requests stay on the account host",()=>{
  assert.equal(hostRoute("www.fhilo.io","/api/sophia/tasks","","POST").kind,"deny");
  assert.equal(hostRoute("sophia.fhilo.io","/api/sophia/tasks","","POST").kind,"portal");
});
test("Payment preview never spends or retries a real provider",async()=>{
  for(const scenario of ["retry","failure"]){
    const result=await sophiaMemberCall("11e19872-7a61-4711-bedd-480349559b73","preview_agent_payment",{scenario});
    assert.equal(result.simulated,true);
    assert.equal(result.real_charge,0);
    assert.equal(result.receipt.provider_calls,1);
    assert.equal(result.receipt.charged_micros,scenario==="retry"?5000:0);
  }
});
