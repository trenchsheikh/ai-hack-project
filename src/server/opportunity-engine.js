import "server-only";
import {buildOpportunityMap} from "../intelligence/opportunity-engine";
import {searchMcpIntelligence} from "./db";
import {retrievalArgs} from "../mcp/retrieval";
import {createOpportunityGuard,clientBucket,validOpportunityShape} from "../intelligence/opportunity-guard";
import {HttpError} from "./http";
const enter=createOpportunityGuard();
export async function getOpportunityMap(input,headers){
 if(!validOpportunityShape(input))return {error:"Invalid opportunity request."};
 const slot=enter(headers?clientBucket(headers):"mcp");
 if(!slot.allowed)throw new HttpError(429,"Too many requests. Try again shortly.");
 try{return await buildOpportunityMap(input,({kind,terms,region})=>searchMcpIntelligence(retrievalArgs({query:terms.join(" "),limit:12,include_global:true,...(region&&["event","funding","opportunity"].includes(kind)?{region}:{}),...(kind==="event"?{starts_after:new Date().toISOString().slice(0,10)}:{})},kind)));}finally{slot.release();}
}
