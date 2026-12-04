import "server-only";
import {buildActionPlan,planInput} from "../intelligence/action-plan";
import {searchMcpIntelligence} from "./db";
import {retrievalArgs} from "../mcp/retrieval";
import {safeLink} from "../intelligence/catalogue";
export async function getActionPlan(input){
 const plan=buildActionPlan(input);if(plan.error||plan.status!=="candidate")return plan;
 const p=planInput(input);
 if(!p.region)return {...plan,event_note:"Choose a region to search for a relevant event."};
 try{
 const options=retrievalArgs({region:p.region,query:plan.event_terms.join(" "),limit:8,starts_after:new Date().toISOString().slice(0,10),...(p.region==="GLOBAL"?{format:"online"}:{})},"event");
 const rows=await searchMcpIntelligence(options);
 const hit=rows.find(x=>safeLink(x.source_url)&&plan.event_terms.some(t=>[x.title,x.summary].join(" ").toLowerCase().includes(t)));
 return {...plan,event:hit?{id:hit.id,title:hit.title,starts_on:hit.starts_on,location:hit.location,url:hit.source_url,fhilo_url:"https://www.fhilo.io/discover/item/"+hit.id,last_seen_at:hit.last_seen_at,matched_terms:plan.event_terms.filter(t=>[hit.title,hit.summary].join(" ").toLowerCase().includes(t))}:null,event_note:hit?"Source-linked candidate event; check registration, cost, location and eligibility with the organiser.":"No sufficiently relevant current event found for the selected region."};
 }catch{return {...plan,event_note:"Event lookup temporarily unavailable; workflow and artifact remain available."};}
}
