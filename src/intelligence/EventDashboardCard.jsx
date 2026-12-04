"use client";
import {track} from "../analytics/browser";
import {useState} from "react";
import {Globe,Laptop,MapPin,Users,Bookmark,CalendarDays,Database,ScanLine,SquareCheck,ArrowRight,Bell,Share2,Trophy,Clock,Ticket} from "lucide-react";
import {safeLink,dateOnly} from "./catalogue";
const regionNames={UK:"United Kingdom",US:"United States",UK_US:"UK & US",GLOBAL:"Global",INTERNATIONAL:"International"};
const displayDate=v=>{const d=dateOnly(v);return d?new Date(d+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}):"";};
function formatOf(x){const f=String(x.attributes?.format||"").toLowerCase(),l=String(x.location||"").toLowerCase();if(f.includes("hybrid")||f.includes("online option")||l.includes("& online"))return [Laptop,"Hybrid"];if(f.includes("online")||f.includes("virtual")||l==="online")return [Laptop,"Online"];if(f.includes("in person")||f.includes("in-person"))return [Users,"In person"];return [Globe,"Format not confirmed"];}
function icsText(v){return String(v||"").replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");}
function addDay(s){const d=new Date(s+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10);}
function calendarReminder(x,detail){
 const start=dateOnly(x.starts_on)||dateOnly(x.deadline);if(!start)return;
 const end=dateOnly(x.ends_on)||start, stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
 const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//fhilo//Events//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+icsText(x.id)+"@fhilo.io","DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:"+start.replace(/-/g,""),"DTEND;VALUE=DATE:"+addDay(end<start?start:end).replace(/-/g,""),"SUMMARY:"+icsText(x.title),"DESCRIPTION:"+icsText(detail),"LOCATION:"+icsText(x.location),"URL:"+detail,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY","DESCRIPTION:"+icsText("Reminder: "+x.title),"END:VALARM","END:VEVENT","END:VCALENDAR",""];
 const url=URL.createObjectURL(new Blob([lines.join("\r\n")],{type:"text/calendar;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download="fhilo-event.ics";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function EventDashboardCard({item:x,onSave,saved=false,publicDetail=true}){
 const a=x.attributes||{},[FormatIcon,format]=formatOf(x),RegionIcon=x.region==="GLOBAL"?Globe:MapPin;
 const detail="https://www.fhilo.io/discover/item/"+encodeURIComponent(x.id),source=safeLink(a.attribution_url),website=safeLink(x.source_url),href=publicDetail?detail:website;
 const topics=[...new Set([...(Array.isArray(a.themes)?a.themes:[]),...(Array.isArray(a.industries)?a.industries:[]),a.category].filter(t=>typeof t==="string"&&t.trim()).map(t=>t.trim()))].slice(0,3);
 const start=displayDate(x.starts_on),end=displayDate(x.ends_on),captured=displayDate(x.last_seen_at),verified=displayDate(a.last_verified_at);
 const registrationOpen=String(a.registration_status||"").toLowerCase()==="open";
 const [notice,setNotice]=useState("");
 async function share(){track("event_share_requested",{item_id:x.id});try{if(navigator.share){await navigator.share({title:x.title,url:detail});return;}if(navigator.clipboard){await navigator.clipboard.writeText(detail);setNotice("Link copied");return;}setNotice("Share link: "+detail);}catch(e){if(e.name!=="AbortError")setNotice("Share link: "+detail);}}
 const prize=a.prize_pool;let prizeLabel=typeof a.prize_description==="string"?a.prize_description:"";if(prize&&typeof prize.amount==="number"&&Number.isFinite(prize.amount)&&prize.amount>0&&["USD","GBP","EUR","CAD","AUD","INR"].includes(prize.currency))prizeLabel=new Intl.NumberFormat("en-GB",{style:"currency",currency:prize.currency,maximumFractionDigits:0}).format(prize.amount)+(prize.kind==="cash"?" cash prize pool":prize.kind==="advertised prize value"?" advertised prize value":" in advertised prizes");
 return <article className="site-opportunity discovery-card event-card fh-event-card">
  <div className="fh-event-card-content"><div className="fh-event-top"><div className="fh-event-pills"><span className="fh-event-region"><RegionIcon size={16}/>{a.country_name||regionNames[x.region]||"Location not confirmed"}</span><span><FormatIcon size={17}/>{format}</span></div>{onSave&&<button type="button" className="fh-event-bookmark" aria-label={(saved?"Remove saved ":"Save ")+x.title} title={saved?"Remove saved event":"Save event"} aria-pressed={saved} onClick={()=>onSave(x.id)}><Bookmark size={24} strokeWidth={1.8} fill={saved?"currentColor":"none"}/></button>}</div>
  <h2>{href?<a href={href}>{x.title}</a>:x.title}</h2>
  {topics.length>0&&<div className="fh-event-topics">{topics.map(t=><span key={t}>{t.replace(/\bai\b/gi,"AI")}</span>)}</div>}
  {a.organiser&&<p className="fh-event-organiser">{a.organiser}</p>}
  <p className="fh-event-summary">{x.summary||"Event description not supplied by the organiser."}</p>
  <div className="fh-event-facts">
   {x.location&&x.location.toLowerCase()!=="online"&&<div><MapPin size={19}/><span>{x.location}</span></div>}
   <div><CalendarDays size={19}/><strong>Date</strong><span>{start?start+(end&&end!==start?" – "+end:""):"Not confirmed"}</span></div>
   {(a.registration_deadline||x.deadline)&&<div><Clock size={19}/><strong>Deadline</strong><span>{displayDate(a.registration_deadline||x.deadline)}</span></div>}
   {a.price&&<div><Ticket size={19}/><strong>Tickets</strong><span>{a.price}</span></div>}
   {prizeLabel&&<div className="fh-event-prize"><Trophy size={19}/><strong>{prizeLabel}</strong></div>}
   {a.eligibility&&<div><Users size={19}/><span>{a.eligibility}</span></div>}
   <div><Ticket size={19}/><strong>Registration</strong><span>{registrationOpen?"Open according to source":"Check with organiser"}</span></div>
   {a.source_name&&<div><Database size={19}/><strong>Source</strong><span>{source?<a href={source} target="_blank" rel="noopener noreferrer">{a.source_name}</a>:a.source_name}{a.licence?" · "+a.licence:""}</span></div>}
  </div></div>
  <div className="fh-event-bottom"><div className="fh-event-status"><span><ScanLine size={19}/>{captured?"Captured "+captured:"Capture date unavailable"}</span>{verified&&<span className="fh-event-verified" title={"Source information verified "+verified}><SquareCheck size={17}/> Source checked</span>}</div>
  <div className="fh-event-actions">{href&&<a className="fh-event-primary" href={href} data-analytics="event_detail_clicked" data-item-id={x.id}>View details <ArrowRight size={19}/></a>}<div className="fh-event-icon-actions"><button type="button" title="Add calendar reminder" aria-label={"Add calendar reminder for "+x.title} disabled={!dateOnly(x.starts_on)&&!dateOnly(x.deadline)} onClick={()=>{calendarReminder(x,detail);track("event_calendar_downloaded",{item_id:x.id});setNotice("Calendar reminder file created");}}><Bell size={21}/></button><button type="button" title="Share event" aria-label={"Share "+x.title} onClick={share}><Share2 size={21}/></button></div></div>{notice&&<p className="fh-event-notice" role="status">{notice}</p>}</div>
 </article>;
}
