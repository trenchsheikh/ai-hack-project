"use client";
import {useEffect,useState} from "react";

const button={cursor:"pointer",padding:"8px 12px",fontSize:14,fontWeight:600,borderRadius:8,border:"1px solid #d7deeb",background:"white",color:"#1d4ed8"};
function Report({data}){
  if(!data)return null;
  return <div style={{margin:"14px 0",padding:16,borderRadius:12,background:"#eef4ff",overflowWrap:"anywhere"}}>
    {data.evidence&&<p>{data.evidence}</p>}
    {data.workflow&&<strong>{data.workflow.title}</strong>}
    {data.items?.map(item=><p key={item.id} style={{marginBottom:8}}><a style={{textDecoration:"underline"}} href={item.url}>{item.title}</a> {item.starts_on}</p>)}
    {data.application?.event&&<p>{data.application.event.title}</p>}
    {data.draft?.answers?.map((a,i)=><p key={i}><strong>{a.question}</strong><br/>{a.draft}</p>)}
    <p>{data.lookup_warning||data.advice?.proposal||data.error}</p>
    <p>{data.advice?.next_step||data.next_step}</p>
    <p>{data.advice?.verification||data.pairs?.verify}</p>
    {data.ai_status&&data.ai_status!=="off"&&<small>AI status · {data.ai_status.replaceAll("_"," ")}</small>}
  </div>;
}
export default function SavedTasks({getToken}){
  const [records,setRecords]=useState(null),[report,setReport]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const [objective,setObjective]=useState("Find upcoming hackathons in London"),[ai,setAI]=useState(false);
  async function call(name,args={}){
    const token=await getToken();
    if(!token)throw Error();
    const res=await fetch("/api/sophia/tasks",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},
      body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}})});
    const body=await res.json();
    if(!res.ok||!body.result?.structuredContent)throw Error();
    return body.result.structuredContent;
  }
  async function refresh(){
    const data=await call("get_user_context");
    setRecords([...data.tasks,...data.capabilities]);
  }
  useEffect(()=>{refresh().catch(()=>setError("Could not load your records. Sign in again or refresh."));},[]);
  async function act(mode,id){
    if(busy)return;
    setBusy(true);setError("");setReport(null);
    try {
      if(mode==="delete"){
        if(!window.confirm("Permanently delete this saved entry from Fhilo?"))return;
        await call("delete_agent_task",{task_id:id,confirmation:"confirmed"});
        await refresh();
      }else if(mode==="open"){
        const task=await call("get_task_status",{task_id:id});
        setReport(task.result||{error:"Task status · "+task.status});
      }else{
        const save=mode==="save";
        const value=await call(save?"create_agent_task":"ask_sophia",{objective:objective.trim(),allow_ai:ai,...(save?{confirmation:"confirmed",request_id:crypto.randomUUID()}:{})});
        setReport(save?value.result:value);
        if(save)await refresh();
      }
    }catch{setError("Could not confirm the result. Refresh your saved entries before retrying.");}
    finally{setBusy(false);}
  }
  return <section style={{borderBlock:"1px solid #e1e7f0",paddingBlock:18,marginTop:16}}>
    <h2 style={{fontSize:18}}>Ask Sophia</h2>
    <textarea aria-label="Task for Sophia" maxLength={600} rows={3} value={objective} onChange={e=>{setObjective(e.target.value);setAI(false);}} style={{width:"100%",border:"1px solid #cbd5e1",borderRadius:10,padding:12,font:"inherit",marginBlock:10}}/>
    <label style={{display:"block",fontSize:14,marginBottom:12}}><input type="checkbox" checked={ai} onChange={e=>setAI(e.target.checked)}/> Send this request to OpenAI for additional advice</label>
    <div style={{display:"flex",gap:10}}>
      <button style={button} disabled={busy||!objective.trim()} onClick={()=>act("ask")}>Ask once</button>
      <button style={{...button,background:"#2453d5",color:"white"}} disabled={busy||!objective.trim()} onClick={()=>act("save")}>Run and save</button>
    </div>
    <p style={{fontSize:13,marginBlock:10}}>Saved objectives and results are visible to assistants you connect.</p>
    <div aria-live="polite">{busy&&"Working…"}{error&&<p role="alert">{error}</p>}<Report data={report}/></div>
    <h2 style={{fontSize:18,marginTop:18}}>Recent tasks and skills</h2>
    {records?.length===0&&<p>No saved entries yet.</p>}
    {records?.map(r=><div key={r.task_id} style={{paddingBlock:10,borderBottom:"1px solid #e1e7f0",overflowWrap:"anywhere"}}>
      <p>{r.objective||r.capability}</p><small>{r.status.replaceAll("_"," ")}</small>
      <div style={{display:"flex",gap:8,marginTop:6}}>
        <button style={button} disabled={busy} onClick={()=>act("open",r.task_id)}>Open</button>
        <button style={{...button,color:"#a22232"}} disabled={busy} onClick={()=>act("delete",r.task_id)}>Delete</button>
      </div>
    </div>)}
  </section>;
}
