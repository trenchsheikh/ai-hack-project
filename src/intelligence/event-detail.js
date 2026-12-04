import {safeLink} from "./catalogue.js";
export const discoveryUrl=id=>"https://www.fhilo.io/discover/item/"+encodeURIComponent(id);
const isEvent=x=>x?.kind==="event";
const string=v=>typeof v==="string"&&v.trim()?v.trim():null;
const strings=v=>Array.isArray(v)?[...new Set(v.map(string).filter(Boolean))]:string(v)?[v.trim()]:[];
export function eventProfile(x,review){
 const a={...x.attributes,...(review?.details||{})};
 const list=(...v)=>[...new Set(v.flatMap(strings))].slice(0,30);
 const p=a.prize_pool;
 const prize=p&&typeof p.amount==="number"&&p.amount>0&&/^[A-Z]{3}$/.test(p.currency||"")?{amount:p.amount,currency:p.currency,kind:string(p.kind)||"advertised value"}:null;
 return {title:x.title,about:string(a.about)||x.summary,location:x.location,venue:string(a.venue),format:string(a.format),organiser:string(a.organiser),starts_on:x.starts_on,ends_on:x.ends_on,deadline:a.registration_deadline||x.deadline||null,submission_deadline:string(a.submission_deadline_text)||string(a.submission_deadline),registration_status:string(a.registration_status),price:string(a.price),prize,prize_description:string(a.prize_description),prizes:list(a.prizes,a.prize_breakdown),travel:string(a.travel)||string(a.travel_reimbursement),accommodation:string(a.accommodation),capacity:string(a.capacity)||(typeof a.capacity==="number"?String(a.capacity):null),eligibility:string(a.eligibility),team_size:string(a.team_size),selection:string(a.selection)||string(a.selection_criteria),criteria:list(a.judging_criteria,a.criteria),topics:list(a.topics,a.themes,a.industries,a.skills,a.topic).filter(v=>!/^hackathon$/i.test(v)),sponsors:list(a.sponsors,a.sponsored_companies),partners:list(a.partners),application_steps:list(a.application_steps),submission_requirements:list(a.submission_requirements),timeline:list(a.timeline),sources:[...new Map([{label:"Original event listing",url:x.source_url},...(Array.isArray(a.sources)?a.sources:[]),...(safeLink(a.prize_source)?[{label:"Prize information",url:a.prize_source}]:[]),...(safeLink(a.attribution_url)?[{label:"Discovery source",url:a.attribution_url}]:[])].filter(s=>safeLink(s?.url)).map(s=>[s.url,{label:string(s.label)||"Source",url:s.url}])).values()],reviewed_at:review?.reviewed_at||null,source_checked:a.last_verified_at||null,registration_url:safeLink(a.registration_url)||safeLink(x.source_url)};
}
const replaceLinks=(v,url)=>{if(typeof v==="string")return v.replace(/https?:\/\/[^\s<>"')\]]+/gi,url);if(Array.isArray(v))return v.map(x=>replaceLinks(x,url));if(v&&typeof v==="object")return Object.fromEntries(Object.entries(v).filter(([k])=>!/(?:url|href|link|source_page|sources)$/i.test(k)).map(([k,x])=>[k,replaceLinks(x,url)]));return v;};
export function discoveryForAgent(x,review=null){
 const url=discoveryUrl(x.id);
 const clean=replaceLinks(review&&isEvent(x)?{...x,attributes:{...x.attributes,...review.details}}:x,url);
 const details=isEvent(x)?replaceLinks(eventProfile(x,review),url):undefined;
 return {...clean,...(details?{event_details:details}:{}),url,fhilo_url:url,source_url:url,note:"Open the Fhilo detail page for the original organiser source and registration information."};
}
export function recommendationForAgent(x){const url=discoveryUrl(x.id);return {...replaceLinks(x,url),url,fhilo_url:url};}
export function planForAgent(plan){if(!plan||typeof plan!=="object")return plan;return {...plan,...(Array.isArray(plan.hackathons)?{hackathons:plan.hackathons.map(recommendationForAgent)}:{}),...(plan.event?{event:recommendationForAgent(plan.event)}:{})};}
const normalizeTitle=v=>v.toLowerCase().replace(/[\s\p{P}]+20\d{2}$/u,"").replace(/[^a-z0-9]/g,"");
export function similarEvents(x,rows,limit=3){const p=eventProfile(x),terms=new Set(p.topics.flatMap(t=>t.toLowerCase().split(/[^a-z0-9]+/)).filter(t=>t.length>2&&t!=="hackathon"));return rows.filter(r=>r.id!==x.id&&r.kind==="event"&&normalizeTitle(r.title)!==normalizeTitle(x.title)).map(r=>({r,score:eventProfile(r).topics.flatMap(t=>t.toLowerCase().split(/[^a-z0-9]+/)).filter(t=>terms.has(t)).length*3+(r.region===x.region?1:0)})).filter(v=>v.score>=3).sort((a,b)=>b.score-a.score).slice(0,limit).map(v=>v.r);}
