import {safeLink,dateOnly} from "./catalogue.js";
import {queryTerms} from "../mcp/retrieval.js";
import {planOpportunity} from "./opportunity-graph.js";

export const NEEDS=[
 {id:"people",title:"People & networks",description:"Find collaborators, researchers and communities.",kinds:[]},
 {id:"funding",title:"Funding & credits",description:"Explore grants and technology support.",kinds:["funding"]},
 {id:"technology",title:"Tools & infrastructure",description:"Find technology to build with.",kinds:["tool","model"]},
 {id:"data",title:"Data & evidence",description:"Find datasets and official documentation.",kinds:["resource"]},
 {id:"events",title:"Events & communities",description:"Find places to build and meet people.",kinds:["event"]},
 {id:"work",title:"Real opportunities",description:"Find relevant jobs, fellowships and projects.",kinds:["opportunity"]}
];
const text=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
const ignored=new Set(["build","building","make","create","project","idea","app","application","startup","start","looking","find","someone","people","need","want","using","would","like"]);
export function opportunityInput(input){
 if(!input||typeof input!=="object"||Array.isArray(input))return {error:"Enter an ambition."};
 const goal=text(input.goal,300);
 if(goal.length<8)return {error:"Describe your ambition in at least eight characters."};
 const terms=queryTerms(goal).filter(t=>!ignored.has(t)).slice(0,8);
 if(!terms.length)return {error:"Add a topic or a concrete problem to your ambition."};
 const ids=typeof input.needs==="string"?input.needs.split(",").map(s=>s.trim()):Array.isArray(input.needs)?input.needs:[];
 const needs=NEEDS.filter(n=>!ids.length||ids.includes(n.id)).map(n=>n.id);
 if(!needs.length)return {error:"Select at least one resource type."};
 const region=["UK","US","GLOBAL"].includes(input.region)?input.region:/\b(?:London|England|Scotland|Wales|United Kingdom)\b/i.test(goal)&&!/\b(?:Ontario|Canada)\b/i.test(goal)?"UK":"";
 return {goal,terms,needs,region};
}
export function externalSources(need,terms){
 const q=encodeURIComponent(terms.join(" "));
 const entry=(title,url,note)=>({title,url,note,status:"external_search"});
 switch(need){
 case "people":return [entry("GitHub developers","https://github.com/search?type=users&q="+q,"Search public developer profiles; interest and availability are not known."),entry("LinkedIn people","https://www.linkedin.com/search/results/people/?keywords="+q,"Search professional profiles in your own account; no scraping or automatic outreach."),entry("OpenAlex research","https://openalex.org/works?page=1&search="+q,"Find research and its authors; verify contact details independently.")];
 case "funding":return [entry("StartupList","https://startuplist.ai/","Explore startup credits; confirm eligibility and current terms."),entry("UKRI funding finder","https://www.ukri.org/opportunity/","Explore current UK research and innovation funding.")];
 case "technology":return [entry("GitHub repositories","https://github.com/search?type=repositories&q="+q,"Inspect public projects, maintenance and licence."),entry("Hugging Face models","https://huggingface.co/models?search="+q,"Check model licences, hardware and usage costs.")];
 case "data":return [entry("Hugging Face datasets","https://huggingface.co/datasets?search="+q,"Review dataset licences, provenance and suitability."),entry("Data.gov.uk","https://www.data.gov.uk/search?q="+q,"Explore UK public data; check licence and update date.")];
 case "events":return [entry("Luma discovery","https://luma.com/discover","Find events on the registration platform; independently check organisers and terms.")];
 case "work":return [entry("LinkedIn jobs","https://www.linkedin.com/jobs/search/?keywords="+q,"Search live vacancies; confirm eligibility and compensation with the employer.")];
 default:return [];
 }
}
export function evaluateRows(rows,terms,today=new Date().toISOString().slice(0,10)){
 const accepted=[],seen=new Set();let rejected=0;
 for(const x of Array.isArray(rows)?rows:[]){
  const a=x.attributes||{},url=safeLink(x.source_url),title=text(x.title,180),deadline=dateOnly(x.deadline),eventDate=dateOnly(x.ends_on)||dateOnly(x.starts_on);
  const hay=[title,x.summary,x.description,a.category,a.organiser,a.employer,a.agency,JSON.stringify(a.topics||[]),JSON.stringify(a.skills||[])].filter(Boolean).join(" ").toLowerCase();
  const matches=terms.filter(t=>hay.includes(t));
  if(!url||!title||!matches.length||(deadline&&deadline<today)||(x.kind==="event"&&eventDate&&eventDate<today)||a.registration_status==="closed"||["closed","expired","cancelled","canceled"].includes(String(x.status||a.status||"").toLowerCase())||seen.has(url)){rejected++;continue;}
  seen.add(url);
  accepted.push({id:text(x.id,64)||url,title,kind:x.kind,description:text(x.summary||x.description,240),url,provider:text(a.organiser||a.employer||a.agency||a.provider,120),deadline:deadline||null,region:text(x.region,40),eligibility:text(a.eligibility,240),last_checked:text(a.last_verified_at||x.last_seen_at,40),matches,status:"source_linked",score:matches.length});
 }
 return {items:accepted.sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title)).slice(0,3),rejected};
}
export async function buildOpportunityMap(input,search,today){
 const p=opportunityInput(input);if(p.error)return p;
 const graph=planOpportunity(p.goal,p.needs,p.region);
 const groups=await Promise.all(NEEDS.filter(n=>p.needs.includes(n.id)).map(async n=>{
  const pathways=graph.paths.filter(x=>x.need===n.id);
  const expanded=[...new Set(pathways.flatMap(x=>x.terms))].slice(0,8);
  const querySets=expanded.length?[p.terms,...pathways.slice(0,2).map(x=>x.terms.slice(0,5))]:[p.terms];
  const responses=await Promise.allSettled(n.kinds.flatMap(kind=>querySets.map(terms=>search({kind,terms,region:p.region}))));
  const rows=responses.flatMap(r=>r.status==="fulfilled"&&Array.isArray(r.value)?r.value:[]);
  const {items,rejected}=evaluateRows(rows,[...new Set([...p.terms.filter(t=>!expanded.length||t!=="ai"),...expanded])],today);
  return {id:n.id,title:n.title,description:n.description,items,rejected,pathways,external:[...new Map((pathways.length?pathways.slice(0,2).flatMap(x=>externalSources(n.id,x.terms.slice(0,1))):externalSources(n.id,p.terms)).map(x=>[x.url,x])).values()],catalogue_status:!n.kinds.length?"external_only":responses.every(r=>r.status==="fulfilled")?"available":responses.some(r=>r.status==="fulfilled")?"partial":"unavailable"};
 }));
 return {goal:p.goal,groups,graph:{domains:graph.domains,source:"editorial_snapshot",version:3,sources:graph.sources},method:"Editorial graph expansion plus lexical catalogue retrieval with coded source, date, relevance and duplicate checks. External searches are links, not verified people or confirmed offers.",note:"Check eligibility, availability and costs at the original source. No outreach, application or booking is made automatically."};
}
