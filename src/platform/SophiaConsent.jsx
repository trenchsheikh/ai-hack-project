"use client";
import SavedTasks from "./SavedTasks";
import {useEffect,useState} from "react";

export default function SophiaConsent({mode,account,getToken}){
  const [request,setRequest]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const [revoked,setRevoked]=useState(false);
  const manage=mode==="access";
  async function send(action){
    const token=await getToken();
    if(!token)throw Error();
    const r=await fetch("/oauth/consent",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},
      body:JSON.stringify({action,binding:request?.binding}),cache:"no-store"});
    if(!r.ok)throw Error();
    return r.json();
  }
  useEffect(()=>{
    sessionStorage.removeItem("fhilo-oauth");
    if(manage)return;
    let active=true;
    send("preview").then(data=>{if(active)setRequest(data);})
      .catch(()=>{if(active)setError("This connection could not be verified. Start again in your assistant.");});
    return ()=>{active=false;};
  },[manage]);
  async function act(action){
    if(busy)return;
    setBusy(true);setError("");
    try{
      const data=await send(action);
      if(data.redirect)location.replace(data.redirect);
      else if(data.ok)setRevoked(true);
      else throw Error();
    }catch{
      setError(manage?"Could not revoke access. Please retry.":"Could not complete this connection. Start again in your assistant.");
    }finally{setBusy(false);}
  }
  const button={padding:"12px 18px",fontSize:15,cursor:"pointer",border:"1px solid #cbd5e1",borderRadius:10,background:"#fff",color:"#102136"};
  return <main style={{minHeight:"100dvh",display:"grid",placeItems:"center",padding:20,background:"#f5f7fc",color:"#102136"}}>
    <section style={{padding:"clamp(22px,5vw,40px)",maxWidth:500,borderRadius:24,background:"white",boxShadow:"0 14px 50px #17345510",lineHeight:1.55}}>
      <strong style={{color:"#2453d5"}}>fhilo · Sophia</strong>
      <h1 style={{fontSize:26,lineHeight:1.2,margin:"17px 0"}}>{manage?"Manage assistant access":request?"Connect "+request.client+" to Sophia?":"Checking your connection"}</h1>
      <p style={{overflowWrap:"anywhere"}}>Signed in as {account}</p>
      {manage&&<SavedTasks getToken={getToken}/>}
      {manage?<p style={{margin:"20px 0"}}>{revoked?"All Sophia assistant connections have been revoked.":"Disconnect every assistant that uses Sophia through OAuth. Saved tasks and evidence remain in Fhilo. Copies already shared with assistants will remain with them."}</p>:
        request&&<>
          <p style={{margin:"20px 0"}}>For up to 30 days, {request.client} can read your Fhilo preferences, see and manage saved tasks and results, and record evidence of your skills. Other assistants you authorise can access shared records.</p>
          <p>On request, Sophia can send your objective and approved context to OpenAI. This connection gives no wallet access and cannot submit applications. Revoke access from Connect at any time.</p>
        </>}
      {error&&<p role="alert" style={{color:"#a22432",marginTop:16}}>{error}</p>}
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:24,alignItems:"center"}}>
        {!manage&&request&&!error?<><button disabled={busy} style={{...button,background:"#2453d5",color:"#fff"}} onClick={()=>act("allow")}>Allow access</button>
          <button disabled={busy} style={button} onClick={()=>act("deny")}>Cancel</button></>:<>
          {manage&&!revoked&&<button disabled={busy} style={{...button,color:"#a22432"}} onClick={()=>act("revoke_all")}>Revoke all connections</button>}
          <a href="/demo?tab=Connect">Back to Fhilo</a>
        </>}
      </div>
    </section>
  </main>;
}
