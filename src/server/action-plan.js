import "server-only";
import {buildActionPlan,planInput} from "../intelligence/action-plan";
import {searchMcpIntelligence,getEventDetailsBatch} from "./db";
import {retrievalArgs} from "../mcp/retrieval";
import {skillTerms,rankHackathons} from "../intelligence/hackathon-match";
export async function recommendHackathons(input){
 const {skills="",goal="",level="",region="",location=""}=input;
 const terms=skillTerms(skills+" "+goal);
 if(!terms.length)return {items:[],note:"Describe your skills or a specific goal to find relevant hackathons."};
 if(!region&&!location)return {items:[],note:"Choose a region or city to find relevant hackathons."};
 const today=new Date().toISOString().slice(0,10);
 const common={category:"hackathon",starts_after:today,limit:50,...(region==="GLOBAL"?{region:"GLOBAL",format:"online"}:{region:region||undefined,location:location||undefined})};
 const options=retrievalArgs({...common,query:terms.join(" ").slice(0,160)},"event");
 const rows=await searchMcpIntelligence(options);const reviews=await getEventDetailsBatch(rows.map(x=>x.id)).catch(()=>new Map());const items=rankHackathons(rows.map(x=>({...x,attributes:{...x.attributes,...reviews.get(x.id)?.details}})),{skills,goal,level,today}).slice(0,3);
 return {items,note:items.length?"Ranked by evidence of skill and goal fit; advertised cash prizes break relevance ties. Confirm registration, eligibility, dates and benefits with the organiser.":"No sufficiently relevant upcoming hackathon found in your chosen area. Try a broader region or different skill."};
}
export async function getActionPlan(input){
 const plan=buildActionPlan(input);if(plan.error)return plan;
 const p=planInput(input);
 try{
 const result=await recommendHackathons(p);
 return {...plan,hackathons:result.items,event:result.items[0]||null,event_note:result.note};
 }catch{return {...plan,hackathons:[],event_note:"Hackathon lookup temporarily unavailable; any workflow and artifact remain available."};}
}
