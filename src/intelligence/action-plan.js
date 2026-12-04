import {toolkits,workflows,agentSkill,getToolkit} from "./capability-toolkits.js";
import {queryTerms} from "../mcp/retrieval.js";
export const AUDIENCES=["student","employed","job_seeker","everyday"];
export const LEVELS=["beginner","comfortable","technical"];
const generic=new Set(["ai","tool","tools","work","task","project","build","learn","help","better","using","use","want","month","week"]);
export function planInput(b){
 if(!b||!AUDIENCES.includes(b.audience)||!LEVELS.includes(b.level)||typeof b.goal!=="string"||b.goal.trim().length<8||b.goal.length>300)return null;
 if(b.occupation&&!getToolkit(b.occupation))return null;
 if(b.region&&(typeof b.region!=="string"||!/^(?:[A-Z]{2}|GLOBAL|INTERNATIONAL)$/.test(b.region)))return null;
 if(b.skills!=null&&(typeof b.skills!=="string"||b.skills.length>240))return null;
 if(b.location!=null&&(typeof b.location!=="string"||b.location.length>100))return null;
 return {audience:b.audience,goal:b.goal.trim(),level:b.level,occupation:b.occupation||"",region:b.region||"",skills:(b.skills||"").trim(),location:(b.location||"").trim()};
}
export function buildActionPlan(input){
 const p=planInput(input);if(!p)return {error:"Choose your situation, experience and a specific goal (8–300 characters)."};
 const terms=queryTerms(p.goal).filter(t=>!generic.has(t));
 const candidates=(p.occupation?getToolkit(p.occupation).workflows:workflows).map(w=>{
 const title=w.title.toLowerCase(),details=[w.question,w.prerequisites,...w.steps,...w.capability_ids].join(" ").toLowerCase();
 const matched=terms.filter(t=>title.includes(t)||details.includes(t));
 const score=matched.reduce((n,t)=>n+(title.includes(t)?5:1),0);
 return {w,score,matched};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.w.id.localeCompare(b.w.id));
 const hit=candidates[0];
 if(!hit)return {status:"needs_specific_goal",message:"No sufficiently relevant workflow was found. Try describing the actual task or selecting a profession. For now, do not choose an AI tool just because it is popular.",event:null};
 const w=hit.w,skill=agentSkill(w),toolkit=getToolkit(w.occupation_id);
 const audienceAdvice={
 student:"Use public or synthetic material to create a small portfolio example; never use confidential coursework or misrepresent AI assistance.",
 employed:"Start with a non-sensitive example. Obtain workplace approval before using internal data or connecting a service; do not assume existing subscriptions grant permission.",
 job_seeker:"Build a demonstrable work sample and explain the decisions you made. This is not a validated hiring or skills-gap assessment.",
 everyday:"Try the smallest useful task first. Compare it with doing the task manually before paying for a tool."
 };
 const steps=p.level==="beginner"?["Spend the first 10 minutes preparing a small public or synthetic example and checking the instructions.",...skill.instructions]:skill.instructions;
 const template=["# "+w.output,"## Objective","What problem did I choose and why?","## Inputs and permissions","What data did I use, and was I allowed to use it?","## Process","What did AI help with? What did I do myself?","## Verification","What original sources or independent checks did I use? Record a real error or state that none was observed; do not invent one.","## Judgment","When did I stop, reject, or revise an AI suggestion?","## Outcome","Attach the artifact, record measured time and quality against a manual baseline, and explain limitations.","## Human checkpoint",w.human_checkpoint].join("\n\n");
 return {status:"candidate",workflow:{id:w.id,title:w.title,profession:toolkit.title,url:"https://www.fhilo.io/api/capabilities?workflow="+encodeURIComponent(w.id),risk:w.risk,matched_terms:hit.matched,steps,prerequisites:w.prerequisites,human_checkpoint:w.human_checkpoint,stop_conditions:skill.stop_conditions,evidence:skill.evidence},tool:skill.candidate_tools[0]||null,tool_note:"Candidate tool, not a verified cheapest or best option. Check access, current price, data policy and workplace permission before use.",advice:audienceAdvice[p.audience],artifact:{title:w.output,template,checks:["Show the original input and final artifact","Independently verify at least one important claim or output","Record actual errors, uncertainty and corrections","Explain a human decision and compare time/quality with the manual baseline"]},event_terms:hit.matched.slice(0,5),event:null,note:"Editorial guidance from Fhilo's toolkit, not a measured ROI, professional advice, or guarantee of task fit."};
}
