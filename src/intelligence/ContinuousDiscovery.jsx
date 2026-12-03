"use client";
import {useEffect,useRef,useState,useCallback} from "react";
import DiscoveryCard from "./DiscoveryCard";
import {CalendarDays,Search,Filter,ChevronDown,LayoutGrid,List,Globe,Laptop,MapPin,Trophy,Bookmark} from "lucide-react";
const PAGE=30, MAX=10000;
export default function ContinuousDiscovery(props){
 if(props.kind!=="event")return <DiscoveryStream {...props}/>;
 return <EventDashboard {...props}/>;
}
function EventDashboard(props){
 const [query,setQuery]=useState(props.query||""),[submitted,setSubmitted]=useState(props.query||""),[region,setRegion]=useState(props.region||""),[format,setFormat]=useState(props.format||""),[prizes,setPrizes]=useState(Boolean(props.prizes)),[view,setView]=useState("grid"),[filters,setFilters]=useState(false),[localSaved,setLocalSaved]=useState([]),[onlySaved,setOnlySaved]=useState(false);
 const filterRef=useRef(null);
 useEffect(()=>{if(props.onSave)return;try{const stored=JSON.parse(localStorage.getItem("fhilo:event-bookmarks")||"[]");if(Array.isArray(stored))setLocalSaved(stored.filter(v=>typeof v==="string"));}catch{}},[Boolean(props.onSave)]);
 useEffect(()=>{const t=setTimeout(()=>setSubmitted(query.trim()),300);return ()=>clearTimeout(t);},[query]);
 useEffect(()=>{if(!filters)return;function close(e){if(!filterRef.current?.contains(e.target))setFilters(false);}function escape(e){if(e.key==="Escape")setFilters(false);}document.addEventListener("pointerdown",close);document.addEventListener("keydown",escape);return()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",escape);};},[filters]);
 function toggleLocal(id){setLocalSaved(old=>{const next=old.includes(id)?old.filter(v=>v!==id):[...old,id];try{localStorage.setItem("fhilo:event-bookmarks",JSON.stringify(next));}catch{}return next;});}
 const saved=props.onSave?props.saved||[]:localSaved.map(item_id=>({item_id}));
 const matchingInitial=region===(props.region||"")&&submitted===(props.query||"")&&format===(props.format||"")&&prizes===Boolean(props.prizes);
 const count=Number(Boolean(region))+Number(Boolean(format))+Number(prizes)+Number(onlySaved);
 return <section className="fh-event-dashboard">
  <header className="fh-event-header"><div className="fh-event-heading"><div className="fh-event-eyebrow"><span><CalendarDays size={22}/></span>EVENTS DASHBOARD</div><h2>Upcoming AI &amp; Tech Events</h2><p>Curated events, competitions, and initiatives from around the world.</p></div>
  <div className="fh-event-toolbar"><form className="fh-event-search" onSubmit={e=>{e.preventDefault();setSubmitted(query.trim());}}><Search size={20}/><input aria-label="Search events" placeholder="Search events, topics, or locations..." maxLength={160} value={query} onChange={e=>setQuery(e.target.value)}/></form>
  <div className="fh-event-filter-wrap" ref={filterRef}><button className="fh-event-filter-button" type="button" aria-expanded={filters} aria-controls="fh-event-filters" onClick={()=>setFilters(v=>!v)}><Filter size={19}/> Filters{count>0&&<span className="fh-event-filter-count">{count}</span>}<ChevronDown size={16}/></button>
  {filters&&<div className="fh-event-filter-popover" id="fh-event-filters"><label>Region<select value={region} onChange={e=>setRegion(e.target.value)}><option value="">Worldwide</option><option value="UK">United Kingdom</option><option value="US">United States</option><option value="INTERNATIONAL">Other countries</option><option value="GLOBAL">Global online</option></select></label><label>Format<select value={format} onChange={e=>setFormat(e.target.value)}><option value="">All events</option><option value="online">Online</option><option value="in-person">In person</option><option value="hybrid">Hybrid</option></select></label><label className="fh-event-check"><input type="checkbox" checked={prizes} onChange={e=>setPrizes(e.target.checked)}/><Trophy size={16}/> Prize competitions</label><label className="fh-event-check"><input type="checkbox" checked={onlySaved} onChange={e=>setOnlySaved(e.target.checked)}/><Bookmark size={16}/> Saved events</label><div className="fh-event-filter-footer"><button type="button" onClick={()=>{setRegion("");setFormat("");setPrizes(false);setOnlySaved(false);}}>Reset</button><button type="button" onClick={()=>setFilters(false)}>Done</button></div></div>}</div>
  <div className="fh-event-view" role="group" aria-label="Event layout"><button type="button" title="Grid view" aria-label="Grid view" aria-pressed={view==="grid"} onClick={()=>setView("grid")}><LayoutGrid size={21}/></button><button type="button" title="List view" aria-label="List view" aria-pressed={view==="list"} onClick={()=>setView("list")}><List size={23}/></button></div></div></header>
  <DiscoveryStream key={JSON.stringify([region,submitted,format,prizes])} {...props} region={region} query={submitted} format={format} prizes={prizes} initialItems={matchingInitial?props.initialItems:null} saved={saved} onSave={props.onSave||toggleLocal} view={view} onlySaved={onlySaved}/>
 </section>;
}
function DiscoveryStream({kind,region="",query="",initialItems=null,saved=[],onSave,format="",prizes=false,view="grid",onlySaved=false}){
 const [items,setItems]=useState(initialItems||[]),[offset,setOffset]=useState(initialItems?.length||0),[more,setMore]=useState(initialItems===null||initialItems.length===PAGE),[loading,setLoading]=useState(false),[error,setError]=useState("");
 const sentinel=useRef(null),busy=useRef(false),abort=useRef(null);
 useEffect(()=>()=>{abort.current?.abort();busy.current=false;},[]);
 const load=useCallback(async()=>{
  if(busy.current||!more||offset>=MAX)return;
  busy.current=true;setLoading(true);setError("");const controller=new AbortController();abort.current=controller;
  try{const params=new URLSearchParams({kind,region,query,offset:String(offset),limit:String(PAGE),format,prizes:String(prizes)});const res=await fetch("/api/discover?"+params,{signal:controller.signal});const body=await res.json();if(!res.ok||!Array.isArray(body.items))throw Error(body.error||"Unable to load listings");if(controller.signal.aborted)return;
   setItems(old=>[...new Map([...old,...body.items].map(x=>[x.id,x])).values()]);setOffset(offset+body.items.length);setMore(body.items.length===PAGE&&offset+body.items.length<MAX);
  }catch(e){if(!controller.signal.aborted)setError(e.message||"Unable to load listings");}finally{if(!controller.signal.aborted){busy.current=false;setLoading(false);}}
 },[kind,region,query,offset,more,format,prizes]);
 useEffect(()=>{if(!more||loading||error)return;const el=sentinel.current;if(!el)return;if(typeof IntersectionObserver==="undefined"){const handle=()=>{if(el.getBoundingClientRect().top<window.innerHeight+480)load();};window.addEventListener("scroll",handle,{passive:true,capture:true});handle();return()=>window.removeEventListener("scroll",handle,true);}const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))load();},{rootMargin:"480px 0px"});observer.observe(el);return()=>observer.disconnect();},[load,more,loading,error]);
 const visible=onlySaved?items.filter(x=>saved.some(s=>s.item_id===x.id)):items;
 return <>{visible.length>0&&<div className={"site-grid discovery-grid"+(kind==="event"?" fh-event-grid fh-event-"+view:"")}>{visible.map(x=><DiscoveryCard key={x.id} item={x} saved={saved.some(s=>s.item_id===x.id)} onSave={onSave?id=>onSave(id,x):undefined}/>)}</div>}{!visible.length&&!more&&!error&&<div className="site-empty"><h2>{onlySaved?"No saved events match these filters.":"No current matches."}</h2><p>{onlySaved?"Save an event or clear your filters.":"Try another category or search."}</p></div>}{more&&<div ref={sentinel} className="discovery-stream-status" role="status" aria-live="polite">{loading?"Loading more listings…":error?"":" "}</div>}{error&&<div className="discovery-stream-status" role="alert">{error} <button className="fl-action fl-outline" onClick={load}>Retry</button></div>}{!more&&items.length>0&&<p className="discovery-stream-status">You're all caught up · {items.length} listings</p>}</>;
}
