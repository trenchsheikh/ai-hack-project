"use client";
import {useMatches,MatchSwitch} from "../platform/DiscoveryAccount";
import {track} from "../analytics/browser";import {topicLabels} from "../analytics/safe";
import {useEffect,useRef,useState,useCallback} from "react";
import {readListingsResponse} from "./api-response";import DiscoveryCard from "./DiscoveryCard";import EventDashboard from "./EventsDashboard";
import {CalendarDays,Search,Filter,ChevronDown,LayoutGrid,List,Globe,Laptop,MapPin,Trophy,Bookmark} from "lucide-react";
const PAGE=30, MAX=10000;
export default function ContinuousDiscovery(props){
 if(props.kind!=="event")return <DiscoveryStream {...props}/>;
 return <EventDashboard {...props}/>;
}
function DiscoveryStream({kind,region="",query="",initialItems=null,saved=[],onSave,format="",prizes=false,view="grid",onlySaved=false}){
 const [items,setItems]=useState(initialItems||[]),[offset,setOffset]=useState(initialItems?.length||0),[more,setMore]=useState(initialItems===null||initialItems.length===PAGE),[loading,setLoading]=useState(false),[error,setError]=useState("");
 const sentinel=useRef(null),busy=useRef(false),abort=useRef(null);
 useEffect(()=>()=>{abort.current?.abort();busy.current=false;},[]);
 const load=useCallback(async()=>{
  if(busy.current||!more||offset>=MAX)return;
  busy.current=true;setLoading(true);setError("");const controller=new AbortController();abort.current=controller;
  try{const params=new URLSearchParams({kind,region,query,offset:String(offset),limit:String(PAGE),format,prizes:String(prizes)});const res=await fetch("/api/discover?"+params,{signal:controller.signal});const body=await readListingsResponse(res);if(!res.ok||!Array.isArray(body.items))throw Error(body.error||"Unable to load listings");if(controller.signal.aborted)return;if(offset===0)track("discovery_results_loaded",{kind,region,format,prizes,topics:topicLabels(query),result_count:body.items.length,zero_results:body.items.length===0});
   setItems(old=>[...new Map([...old,...body.items].map(x=>[x.id,x])).values()]);setOffset(offset+body.items.length);setMore(body.items.length===PAGE&&offset+body.items.length<MAX);
  }catch(e){if(!controller.signal.aborted)setError(e.message||"Unable to load listings");}finally{if(!controller.signal.aborted){busy.current=false;setLoading(false);}}
 },[kind,region,query,offset,more,format,prizes]);
 useEffect(()=>{if(!more||loading||error)return;const el=sentinel.current;if(!el)return;if(typeof IntersectionObserver==="undefined"){const handle=()=>{if(el.getBoundingClientRect().top<window.innerHeight+480)load();};window.addEventListener("scroll",handle,{passive:true,capture:true});handle();return()=>window.removeEventListener("scroll",handle,true);}const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))load();},{rootMargin:"480px 0px"});observer.observe(el);return()=>observer.disconnect();},[load,more,loading,error]);
 const ranked=useMatches(items,kind==="funding");const visible=onlySaved?items.filter(x=>saved.some(s=>s.item_id===x.id)):ranked;
 return <>{kind==="funding"&&<MatchSwitch/>}{visible.length>0&&<div className={"site-grid discovery-grid"+(kind==="event"?" fh-event-grid fh-event-"+view:"")}>{visible.map(x=><DiscoveryCard key={x.id} item={x} saved={saved.some(s=>s.item_id===x.id)} onSave={onSave?id=>onSave(id,x):undefined}/>)}</div>}{!visible.length&&!more&&!error&&<div className="site-empty"><h2>{onlySaved?"No saved events match these filters.":"No current matches."}</h2><p>{onlySaved?"Save an event or clear your filters.":"Try another category or search."}</p></div>}{more&&<div ref={sentinel} className="discovery-stream-status" role="status" aria-live="polite">{loading?"Loading more listings…":error?"":" "}</div>}{error&&<div className="discovery-stream-status" role="alert">{error} <button className="fl-action fl-outline" onClick={load}>Retry</button></div>}{!more&&items.length>0&&<p className="discovery-stream-status">You're all caught up · {items.length} listings</p>}</>;
}
