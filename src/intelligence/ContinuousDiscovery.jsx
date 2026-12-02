"use client";
import {useEffect,useRef,useState,useCallback} from "react";
import DiscoveryCard from "./DiscoveryCard";
const PAGE=30, MAX=10000;
export default function ContinuousDiscovery(props){const [format,setFormat]=useState(""),[prizes,setPrizes]=useState(false);return <>{props.kind==="event"&&<div className="event-filter-bar" aria-label="Event filters"><div className="event-filter-tabs">{[["","All events"],["online","💻 Online"],["in-person","📍 In person"],["hybrid","💻 + 📍 Hybrid"]].map(([v,l])=><button type="button" key={v} aria-pressed={format===v} onClick={()=>setFormat(v)}>{l}</button>)}</div><button type="button" className="event-prize-filter" aria-pressed={prizes} onClick={()=>setPrizes(v=>!v)}>🏆 Prize competitions</button></div>}<DiscoveryStream key={JSON.stringify([props.kind,props.region,props.query,format,prizes])} {...props} format={props.kind==="event"?format:""} prizes={props.kind==="event"&&prizes} initialItems={props.kind==="event"&&(format||prizes)?null:props.initialItems}/></>;}
function DiscoveryStream({kind,region="",query="",initialItems=null,saved=[],onSave,format="",prizes=false}){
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
 return <>{items.length>0&&<div className="site-grid discovery-grid">{items.map(x=><DiscoveryCard key={x.id} item={x} saved={saved.some(s=>s.item_id===x.id)} onSave={onSave}/>)}</div>}{!items.length&&!more&&!error&&<div className="site-empty"><h2>No current matches.</h2><p>Try another category or search.</p></div>}{more&&<div ref={sentinel} className="discovery-stream-status" role="status" aria-live="polite">{loading?"Loading more listings…":error?"":" "}</div>}{error&&<div className="discovery-stream-status" role="alert">{error} <button className="fl-action fl-outline" onClick={load}>Retry</button></div>}{!more&&items.length>0&&<p className="discovery-stream-status">You're all caught up · {items.length} listings</p>}</>;
}
