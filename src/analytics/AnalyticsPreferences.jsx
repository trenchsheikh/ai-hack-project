"use client";
import {useEffect,useState} from "react";
import {analyticsChoice,setAnalyticsChoice,analyticsConfigured,track} from "./browser";
import {publicPath} from "./safe";
export default function AnalyticsPreferences(){
 const [choice,setChoice]=useState(null),[open,setOpen]=useState(false);
 useEffect(()=>{setChoice(analyticsChoice());function click(e){const a=e.target instanceof Element?e.target.closest("a[href]"):null;if(!a||a.closest("[data-private-analytics],form"))return;try{const url=new URL(a.href);if(!["http:","https:"].includes(url.protocol))return;const local=publicPath(url.href);if(local){if(local.startsWith("/discover/item/"))track("discovery_opened");else if(local==="/join")track("community_join_clicked");else if(local==="/partner")track("partner_enquiry_clicked");else if(local==="/connect")track("mcp_connect_clicked");else if(url.hostname==="sophia.fhilo.io")track("sophia_link_clicked",{path:local});}else track("external_link_clicked",{destination_host:url.hostname});}catch{}}
 document.addEventListener("click",click,true);return()=>document.removeEventListener("click",click,true);},[]);
 if(!analyticsConfigured||choice===null)return null;
 function select(v){setAnalyticsChoice(v);setChoice(v?"yes":"no");setOpen(false);}
 return <aside className="ph-no-autocapture" data-private-analytics style={{position:"fixed",bottom:14,left:14,zIndex:1000,maxWidth:"min(390px,calc(100vw - 28px))",fontSize:13}}>{!choice||open?<div role="region" aria-label="Analytics preferences" style={{background:"#fff",border:"1px solid #dce1eb",borderRadius:14,padding:16,color:"#161b26",boxShadow:"0 8px 30px #15213c20"}}><strong>Help improve fhilo</strong><p style={{margin:"7px 0 12px"}}>Allow optional usage analytics to understand what works. No form text or session recordings. You can change your choice anytime. <a href="https://www.fhilo.io/cookies">Learn more</a>.</p><div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button type="button" onClick={()=>select(false)} className="fl-action fl-outline">Reject analytics</button><button type="button" onClick={()=>select(true)} className="fl-action">Allow analytics</button></div></div>:<button type="button" onClick={()=>setOpen(true)} style={{background:"#fff",color:"#555",border:"1px solid #dce1eb",borderRadius:8,padding:"5px 9px",cursor:"pointer"}}>Privacy choices</button>}</aside>;
}
