"use client";
import {useState} from "react";
import {Bookmark,MapPin,BriefcaseBusiness,CalendarDays,ArrowUpRight} from "lucide-react";
import {safeLink} from "./catalogue";
import {employers,employerMark,brandAssets} from "./employers";
import "./job-card.css";
function Logo({name,slug=employerMark(name)}){const [failed,setFailed]=useState(false);return <span className={"fh-job-logo fh-job-logo-"+(slug||"other")} aria-hidden="true">{slug&&brandAssets.has(slug)&&!failed?<img src={"/brands/"+slug+".svg"} alt="" width="29" height="29" loading="lazy" onError={()=>setFailed(true)}/>:<span>{String(name||"?").split(/\s+/).slice(0,2).map(s=>s[0]).join("").toUpperCase()}</span>}</span>;}
const dateLabel=v=>v?new Date(v.slice(0,10)+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}):"";
export default function JobCard({item:x,onSave,saved=false,publicDetail=true}){
 const a=x.attributes||{},company=a.employer||"Employer not supplied",url=safeLink(x.source_url),detail="https://www.fhilo.io/discover/item/"+encodeURIComponent(x.id),employment=a.employment_type;
 return <article className="site-opportunity discovery-card fh-category-card fh-job-card">
  <div className="fh-job-top"><Logo name={company}/><div className="fh-job-heading"><h2>{publicDetail?<a href={detail}>{x.title}</a>:x.title}</h2><p>{company}</p></div>{onSave&&<button type="button" className="fh-job-save" aria-label={saved?"Remove saved "+x.title:"Save "+x.title} aria-pressed={saved} onClick={()=>onSave(x.id)}><Bookmark size={21} strokeWidth={1.6} fill={saved?"currentColor":"none"}/></button>}</div>
  <p className="fh-job-description">{x.summary||"See the employer’s official vacancy for the full role description."}</p>
  <div className="fh-job-meta">{x.location&&<span><MapPin size={17}/>{x.location}</span>}{employment&&<span><BriefcaseBusiness size={17}/>{employment}</span>}{a.published_on&&<span><CalendarDays size={17}/>Posted {dateLabel(a.published_on)}</span>}{!a.published_on&&a.source_updated_on&&<span><CalendarDays size={17}/>Updated {dateLabel(a.source_updated_on)}</span>}{url&&<a className="fh-job-link" href={url} target="_blank" rel="noopener noreferrer">View job <ArrowUpRight size={15}/></a>}</div>
 </article>;
}
export function CompanyCareers(){return <details className="fh-company-careers"><summary>Browse company career sites <small>FAANG, AI labs and major technology companies</small></summary><p>Direct employer career pages. These are not individual job listings; not every employer exposes an approved public vacancy feed.</p><div>{employers.map(([name,slug,url])=><a key={name} href={url} target="_blank" rel="noopener noreferrer"><Logo name={name} slug={slug}/><span>{name}</span><ArrowUpRight size={13}/></a>)}</div></details>;}
