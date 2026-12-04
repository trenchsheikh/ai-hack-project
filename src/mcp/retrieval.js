import {dateOnly} from "../intelligence/catalogue.js";
const stop=new Set("a an the to for of in on and or with me my i we you can could find show give help need want using use please best some what how is are that this these".split(" "));
const aliases={agents:["agent","agentic"],agent:["agent","agentic"],automation:["automation","automate","workflow"],coding:["coding","code","programming"],voice:["voice","speech","audio"],rag:["rag","retrieval"],"lead":["lead","prospecting"],"gen":["generation"],jobs:["job","career"],hackathons:["hackathon"]};
export function queryTerms(q=""){return [...new Set(String(q).toLowerCase().match(/[a-z0-9]+/g)?.filter(x=>x.length>=2&&!stop.has(x)).flatMap(x=>aliases[x]||[x])||[])].slice(0,18);}
export function retrievalArgs(args={},kind=null){
 const after=args.starts_after,before=args.ends_before;
 if((after&&dateOnly(after)!==after)||(before&&dateOnly(before)!==before)||(after&&before&&after>before))return {error:"Invalid date range. Use YYYY-MM-DD."};
 if(args.since&&(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/.test(args.since)||!Number.isFinite(Date.parse(args.since))))return {error:"Use an ISO UTC timestamp for since."};
 if(args.min_prize!=null&&!args.currency)return {error:"Specify a currency with min_prize."};
 return {p_kind:kind||args.kind||null,p_region:args.region||null,p_terms:queryTerms(args.query),p_format:args.format||null,p_category:args.category||null,p_location:args.location||null,p_starts_after:after||null,p_ends_before:before||null,p_since:args.since||null,p_min_prize:args.min_prize??null,p_currency:args.currency||null,p_sort:args.sort_by||"relevance",p_limit:args.limit??20,p_include_global:args.include_global===true,p_all_releases:args.include_package_releases===true};
}
export function workflowMatches(workflows,query="",limit=20){const terms=queryTerms(query);return workflows.map(w=>({w,score:terms.reduce((n,t)=>n+((w.title||"").toLowerCase().includes(t)?4:JSON.stringify([w.question,w.steps,w.prerequisites,w.capability_ids]).toLowerCase().includes(t)?1:0),0)})).filter(x=>!terms.length||x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.w);}
