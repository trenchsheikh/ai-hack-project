import test from "node:test";
import assert from "node:assert/strict";
import {readApiResponse,readListingsResponse} from "../src/intelligence/api-response.js";
test("valid catalogue responses pass through",async()=>{const body={items:[{id:"job-1"}],total:1};assert.deepEqual(await readListingsResponse(Response.json(body),{count:true}),body);});
test("empty 404 and HTML error responses do not produce JSON syntax errors",async()=>{for(const response of [new Response(null,{status:404}),new Response("<html>Service unavailable</html>",{status:502,headers:{"Content-Type":"text/html"}})])await assert.rejects(readApiResponse(response),/temporarily unavailable/);});
test("malformed JSON and unexpected shapes are safely rejected",async()=>{await assert.rejects(readApiResponse(new Response("{",{headers:{"Content-Type":"application/json"}})),/incomplete response/);await assert.rejects(readListingsResponse(Response.json({items:null,total:0})),/unexpected response/);await assert.rejects(readListingsResponse(Response.json({items:[],total:"unknown"}),{count:true}),/unexpected response/);});
test("structured API errors remain meaningful",async()=>{await assert.rejects(readApiResponse(Response.json({error:"Database request unavailable."},{status:503})),/Database request unavailable/);});
