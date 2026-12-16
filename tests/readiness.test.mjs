import test from "node:test";
import assert from "node:assert/strict";
import {requestFields,paidEvent} from "../src/lib/readiness.js";

test("only direct Cal.com events enable checkout",()=>{
 const url="https://cal.com/example/readiness";
 assert.equal(paidEvent(url),url);
 for(const value of [undefined,"https://cal.com/example","https://cal.com.example.org/a/b","javascript:alert(1)"]) assert.equal(paidEvent(value),null);
});
test("requests whitelist fields and require contact and availability",()=>{
 const input={name:" Alex ",email:"Alex@example.org",availability:"Monday UK",status:"booked"};
 assert.deepEqual(requestFields(input),{name:"Alex",email:"alex@example.org",availability:"Monday UK",goal:""});
 for(const invalid of [null,{}, {...input,email:"bad"}, {...input,availability:" "}, {...input,goal:"x".repeat(401)}]) assert.equal(requestFields(invalid),null);
});
