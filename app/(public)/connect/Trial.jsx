"use client";
import {useState} from "react";
export default function Trial(){
  const [busy,setBusy]=useState(false),[result,setResult]=useState(null);
  async function run(){
    setBusy(true);
    try{
      const response=await fetch("/api/mcp",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json, text/event-stream"},
        body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"ask_sophia",arguments:{objective:"Find upcoming hackathons in London",location:"London"}}})});
      const body=await response.json();
      const value=body.result?.structuredContent;
      if(!response.ok||!value?.items)throw Error();
      setResult(value);
    }catch{setResult({items:[],next_step:"The live search failed. Try again in a moment."});}
    finally{setBusy(false);}
  }
  return <>
    <h2>Try a live search</h2>
    <p>“Sophia, find upcoming hackathons in London.”</p>
    <button type="button" className="fl-action fl-outline" onClick={run} disabled={busy}>{busy?"Searching…":"Ask Sophia"}</button>
    <div aria-live="polite">
      {result?.items?.map(item=><p key={item.id}><a href={item.url}>{item.title}</a><br/>{item.starts_on}</p>)}
      {result&&<p>{result.lookup_warning||(result.items.length?"Check fees and eligibility on the organiser’s site before applying.":result.next_step)}</p>}
    </div>
  </>;
}
