"use client";
import {useState} from "react";
import {Bookmark,MapPin,BriefcaseBusiness,CalendarDays,ArrowRight,Coins} from "lucide-react";
import {safeLink,dateOnly} from "./catalogue";
import {employers,employerMark,brandAssets} from "./employers";
import "./job-card.css";
const colorAssets=new Set(["google","deepmind","meta","microsoft","nvidia","mistralai","cohere","togetherai","huggingface","figma","xai","anthropic","perplexity"]);
const preferred=["OpenAI","Anthropic","Google DeepMind","Google","Meta","Apple","Amazon","Netflix","Microsoft AI","NVIDIA","Mistral AI","Perplexity","Cohere","Scale AI","Together AI","xAI","Hugging Face","Figma","Stripe","Databricks","Vercel","GitHub","Cursor"];
export function EmployerLogo({name,slug=employerMark(name),directory=false}){const [failed,setFailed]=useState(false);const image=slug&&(colorAssets.has(slug)?"/brands/jobs/"+slug+".svg":brandAssets.has(slug)?"/brands/"+slug+".svg":null);return <span className={"fh-job-logo fh-job-logo-"+(slug||"other")+(directory?" fh-job-logo-directory":"")} aria-hidden="true">{image&&!failed?<img src={image} alt="" width="29" height="29" loading="lazy" onError={()=>setFailed(true)}/>:<span>{String(name||"?").split(/\s+/).slice(0,2).map(s=>s[0]).join("").toUpperCase()}</span>}</span>;}
function dateLabel(v){const d=dateOnly(v);if(!d)return "";return new Date(d+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});}
function tagsFor(x){const a=x.attributes||{},tags=Array.isArray(a.skills)?a.skills.filter(s=>typeof s==="string"):[];const title=x.title||"";const rules=[[/\bengineer(?:ing)?\b/i,"Engineering"],[/\binfrastructure\b/i,"Infrastructure"],[/\bAI\b|artificial intelligence/i,"AI"],[/\bmachine learning\b/i,"Machine learning"],[/\bresearch\b/i,"Research"],[/\bproduct\b/i,"Product"],[/\bdesign\b/i,"Design"],[/\bdata\b/i,"Data"],[/\bsecurity\b/i,"Security"],[/\bplatform\b/i,"Platform"],[/\bfull.stack\b/i,"Full-stack"],[/\binference\b/i,"Inference"]];return [...new Set([a.department,...tags,...rules.filter(([r])=>r.test(title)).map(([,s])=>s)].filter(Boolean))].slice(0,4);}
export default function JobCard({item:x,onSave,saved=false,publicDetail=true}){
 const a=x.attributes||{},company=a.employer||"Employer not supplied",url=safeLink(x.source_url),detail="https://www.fhilo.io/discover/item/"+encodeURIComponent(x.id),tags=tagsFor(x);
 return <article className="site-opportunity discovery-card fh-category-card fh-job-card">
 <div className="fh-job-top"><EmployerLogo name={company}/><div className="fh-job-heading"><strong>{company}</strong>{x.location&&<p><MapPin size={13}/>{x.location}</p>}</div>{onSave&&<button type="button" className="fh-job-save" aria-label={(saved?"Remove saved ":"Save ")+x.title} aria-pressed={saved} onClick={()=>onSave(x.id)}><Bookmark size={20} strokeWidth={1.7} fill={saved?"currentColor":"none"}/></button>}</div>
 <h2>{publicDetail?<a href={detail}>{x.title}</a>:x.title}</h2>
 <p className="fh-job-description">{x.summary||"See the employer’s original vacancy for the full role description."}</p>
 {tags.length>0&&<div className="fh-job-tags">{tags.map(t=><span key={t}>{t}</span>)}</div>}
 <div className="fh-job-meta"><div className="fh-job-facts">{a.employment_type&&<span><BriefcaseBusiness size={15}/>{a.employment_type}</span>}{a.published_on&&<span><CalendarDays size={15}/>Posted {dateLabel(a.published_on)}</span>}{!a.published_on&&a.source_updated_on&&<span><CalendarDays size={15}/>Updated {dateLabel(a.source_updated_on)}</span>}{a.salary&&<span className="fh-job-salary"><Coins size={15}/>{a.salary}</span>}</div>{url&&<a className="fh-job-link" href={url} target="_blank" rel="noopener noreferrer">View opportunity <ArrowRight size={15}/></a>}</div>
 </article>;
}
export function CompanyCareers(){const ordered=[...employers].sort((a,b)=>{const p=n=>preferred.includes(n)?preferred.indexOf(n):999;return p(a[0])-p(b[0]);});return <section className="fh-company-careers"><div className="fh-company-intro"><h3>Top employers</h3><p>Browse career sites from leading AI labs, FAANG and top tech companies.</p></div><div className="fh-company-grid">{ordered.map(([name,slug,url])=><a key={name} href={url} target="_blank" rel="noopener noreferrer" title={"Visit "+name+" careers"}><EmployerLogo name={name} slug={slug} directory/><span>{name}</span></a>)}</div></section>;}
