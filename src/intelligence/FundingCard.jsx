"use client";
import {ArrowUpRight,Bookmark,CalendarDays,Coins} from "lucide-react";
import {safeLink} from "./catalogue";
import "./funding-card.css";

const regions={UK:"United Kingdom",US:"United States",UK_US:"UK & US",GLOBAL:"Global",INTERNATIONAL:"International"};
const dateLabel=v=>v?new Date(v.slice(0,10)+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}):"";
export default function FundingCard({item:x,onSave,saved=false,publicDetail=true}){
 const a=x.attributes||{},url=safeLink(x.source_url),detail="https://www.fhilo.io/discover/item/"+encodeURIComponent(x.id);
 const provider=a.agency||a.organiser||a.provider||(x.source_id==="uk-grants"?"Innovate UK":x.source_id==="grants-us"?"Grants.gov":"Funding provider not supplied");
 return <article className="site-opportunity discovery-card fh-category-card fh-funding-card">
  <div className="fh-funding-art" aria-hidden="true"><span/><span/></div>
  <div className="fh-funding-top"><span className="fh-funding-tag"><i aria-hidden="true"/>Funding</span>{onSave&&<button type="button" className="fh-funding-save" aria-label={saved?"Remove saved "+x.title:"Save "+x.title} aria-pressed={saved} onClick={()=>onSave(x.id)}><Bookmark size={20} strokeWidth={1.6} fill={saved?"currentColor":"none"}/></button>}</div>
  <div className="fh-funding-provider">{provider}</div>
  <h2>{publicDetail?<a href={detail}>{x.title}</a>:x.title}</h2>
  <p className="fh-funding-summary">{x.summary||"See the official funding notice for scope and eligibility."}</p>
  <div className="fh-funding-facts"><span><CalendarDays size={17} aria-hidden="true"/>{x.deadline?"Closes "+dateLabel(x.deadline)+(a.deadline_time?" · "+a.deadline_time:""):"Deadline not specified"}</span><span><Coins size={17} aria-hidden="true"/>{a.funding||"Award amount not supplied"}</span></div>
  <div className="fh-funding-location">{[regions[x.region],x.location].filter(Boolean).join(" · ")}{a.eligibility&&a.eligibility!=="Check official notice"?" · "+a.eligibility:""}</div>
  <div className="site-actions fh-funding-actions">{publicDetail&&<a href={detail} className="fh-funding-details">Details</a>}{url&&<a href={url} data-analytics="funding_source_clicked" data-item-id={x.id} data-kind="funding" target="_blank" rel="noopener noreferrer" className="fh-funding-primary">Funding details <ArrowUpRight size={15} aria-hidden="true"/></a>}</div>
 </article>;
}
