"use client";
import {House,CalendarDays,Plug,Search,Bookmark,Zap,ArrowRight,Gamepad2} from "lucide-react";
import {useEffect,useState} from "react";
export const sidebarItems=[["Home","/app",House],["Discover","/app/discover",Search],["Saved","/app/discover?view=saved",Bookmark],["Events","/app/events",CalendarDays],["Build","/app/discover?kind=workflow",Zap],["Game","/app/game",Gamepad2],["Connect","/app/connections",Plug]];
export default function Sidebar({active,onNavigate,demo=false}){
 const [count,setCount]=useState(null);
 useEffect(()=>{const update=e=>setCount(e.detail);window.addEventListener("fhilo:saved-count",update);if(demo){try{const saved=JSON.parse(localStorage.getItem("fhilo:discovery-saved")||"null");const old=JSON.parse(localStorage.getItem("fhilo:event-bookmarks")||"[]");setCount(Array.isArray(saved)?saved.length:old.length);}catch{}}return()=>window.removeEventListener("fhilo:saved-count",update);},[demo]);
 function link([label,href,Icon]){const selected=active===label||active===href||(!href.includes("?")&&href!=="/app"&&active?.startsWith(href+"/"));const content=<><Icon size={21} strokeWidth={1.8} aria-hidden="true"/><span>{label}</span>{label==="Saved"&&count!==null&&count>0&&<small>{count}</small>}</>;return onNavigate?<button key={label} type="button" className="site-rail-link" aria-current={selected?"page":undefined} onClick={()=>onNavigate(label)}>{content}</button>:<a key={label} className="site-rail-link" href={href} aria-current={selected?"page":undefined}>{content}</a>;}
 return <aside className="site-rail fh-dashboard-rail" aria-label="Sophia sidebar"><nav className="site-rail-nav" aria-label="Member navigation">{sidebarItems.map(link)}</nav></aside>;
}