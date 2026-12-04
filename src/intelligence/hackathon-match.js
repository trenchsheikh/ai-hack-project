import {queryTerms} from "../mcp/retrieval.js";
import {safeLink,dateOnly} from "./catalogue.js";
const generic=new Set(["ai","hackathon","hackathons","event","build","builder","building","project","projects","work","skill","skills","technology","tech","challenge","team","experience","learn","learning","people"]);
const aliases={python:["python"],javascript:["javascript","typescript","web development"],design:["design","ux","ui","prototype","prototyping"],finance:["finance","financial","fintech","accounting"],healthcare:["healthcare","medical","medtech","wellness"],nursing:["nursing","care","medical","healthcare"],marketing:["marketing","customer","content"],robotics:["robotics","hardware","robot"],voice:["voice","speech","audio"],automation:["automation","automate","workflow","autonomous"],rag:["rag","retrieval"],education:["education","teaching","learning"],research:["research","analysis"],data:["data","analytics"],coding:["coding","code","programming"],engineering:["engineering","software"],writing:["writing","content"],business:["business","startup","entrepreneurship"]};
export function skillTerms(text=""){return [...new Set(queryTerms(text).filter(t=>!generic.has(t)).flatMap(t=>aliases[t]||[t]))].filter(t=>!generic.has(t)).slice(0,24);}
const escapeRx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const matches=(text,term)=>new RegExp("(^|[^a-z0-9])"+escapeRx(term)+"(s|ing|ed)?(?=$|[^a-z0-9])","i").test(text);
export function prizeInfo(a={}){
 const p=a.prize_pool;
 if(p&&typeof p.amount==="number"&&Number.isFinite(p.amount)&&p.amount>0&&["GBP","USD","EUR","CAD","AUD","INR"].includes(p.currency)&&! /credits|discount|voucher|in.kind/i.test(p.kind||""))return {amount:p.amount,currency:p.currency,label:p.kind||"Advertised prize pool",source_url:safeLink(p.source_url)||null,status:"advertised; confirm with organiser"};
 const description=typeof a.prize_description==="string"?a.prize_description.trim().slice(0,250):"";
 if(description&&!/^(no prizes?|none|unknown|not specified|tbd|to be announced|n\/a)\.?$/i.test(description))return {description,source_url:safeLink(a.prize_source)||null,status:"advertised benefit; confirm with organiser"};
 return null;
}
export function rankHackathons(rows,{skills="",goal="",level="",today=new Date().toISOString().slice(0,10)}={}){
 const st=skillTerms(skills),gt=skillTerms(goal);
 const result=[];
 for(const x of rows||[]){
 const a=x.attributes||{},url=safeLink(x.source_url);
 if(!url||x.kind!=="event"||!dateOnly(x.starts_on)||x.starts_on<today||! /hackathon|hack.day|hackday|hack-a-thon/i.test([x.title,a.category].join(" ")))continue;
 if(/waitlist|sold.out|closed|cancelled|canceled|postponed|not.open/i.test([a.registration_status,a.event_status,a.eligibility].join(" ")))continue;
 const text=[x.title,x.summary,a.category,a.eligibility,a.skills,a.topics].map(v=>typeof v==="string"?v:JSON.stringify(v||"")).join(" ");
 const sm=st.filter(t=>matches(text,t)),gm=gt.filter(t=>matches(text,t));
 if(!sm.length&&!gm.length)continue;
 const prize=prizeInfo(a);
 const beginner=/beginner.friendly|first.timers? welcome|no (coding|experience) (required|needed)|no.code|all skill levels/i.test(text);
 const score=sm.length*4+gm.length*2+(level==="beginner"&&beginner?1:0);
 result.push({id:x.id,title:x.title,starts_on:x.starts_on,ends_on:x.ends_on||null,deadline:x.deadline||a.registration_deadline||null,location:x.location||null,url,fhilo_url:"https://www.fhilo.io/discover/item/"+x.id,link_type:a.link_type||"source listing",last_seen_at:x.last_seen_at||null,matched_skills:sm,matched_goal_terms:gm,match_basis:sm.length?"self-reported skill and listing text":"goal relevance only; skill fit not established",eligibility:a.eligibility||null,beginner_friendly:beginner?true:null,prize,score,why:sm.length?"Put your reported skills to the test: "+sm.join(", ")+".":"Explore your goal through a practical challenge: "+gm.join(", ")+".",contribution:"Ask the organiser about the challenge brief; offer a contribution grounded in your actual skills and team needs.",proof_of_work:["Document your contribution and the problem you solved","Save a demo, prototype or other permitted artifact","Record how you tested and verified AI-assisted output","Explain your individual contribution and lessons learned"],note:"Candidate match, not a skill assessment or guarantee of admission, winning or employment. Confirm rules, costs, eligibility and advertised prizes."});
 }
 return result.sort((a,b)=>b.score-a.score||Number(!!b.prize?.amount)-Number(!!a.prize?.amount)||a.starts_on.localeCompare(b.starts_on)||String(a.id).localeCompare(String(b.id)));
}
