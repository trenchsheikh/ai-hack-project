import "server-only";
import {buildOpportunityMap} from "../intelligence/opportunity-engine";
import {searchMcpIntelligence} from "./db";
import {retrievalArgs} from "../mcp/retrieval";
export async function getOpportunityMap(input){
 return buildOpportunityMap(input,({kind,terms,region})=>searchMcpIntelligence(retrievalArgs({query:terms.join(" "),limit:12,include_global:true,...(region&&["event","funding","opportunity"].includes(kind)?{region}:{}),...(kind==="event"?{starts_after:new Date().toISOString().slice(0,10)}:{})},kind)));
}
