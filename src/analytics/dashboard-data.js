import {measurementSummary} from "./opportunity-measurement.js";
export const ranges=[7,14,30];
export function period(v){const n=Number(v);return ranges.includes(n)?n:7;}
export function summarizeCatalogue(data){
 const active=(data?.catalogue||[]).filter(x=>x.status==="active"), byKind={},byRegion={};
 for(const x of active){byKind[x.kind]=(byKind[x.kind]||0)+Number(x.count);byRegion[x.region]=(byRegion[x.region]||0)+Number(x.count);}
 return {active:active.reduce((n,x)=>n+Number(x.count),0),new7:active.reduce((n,x)=>n+Number(x.new_7d),0),seen7:active.reduce((n,x)=>n+Number(x.seen_7d),0),byKind,byRegion,sources:(data?.sources||[]).filter(x=>x.enabled).length};
}
const safeName=v=>typeof v==="string"&&/^[A-Za-z0-9_$ /:.-]{1,100}$/.test(v)?v:"unknown";
export function summarizeUsage(rows,days,now=new Date()){
 const start=new Date(now);start.setUTCDate(start.getUTCDate()-days+1);const cutoff=start.toISOString().slice(0,10);
 const selected=rows.filter(r=>r.day>=cutoff&&r.day<=now.toISOString().slice(0,10));
 const events={},tools={},sections={},traffic={},daily={};let errors=0,latencySum=0,latencyCount=0;
 for(const r of selected){const n=Math.max(0,Number(r.total)||0),e=safeName(r.event),label=safeName(r.label);events[e]=(events[e]||0)+n;
 const d=daily[r.day]||={web:0,mcp:0};
 if(e==="$pageview"){d.web+=n;traffic[label]=(traffic[label]||0)+n;}
 if(e==="$mcp_tool_call"){d.mcp+=n;tools[label]=(tools[label]||0)+n;errors+=Number(r.errors)||0;latencySum+=Number(r.duration_sum)||0;latencyCount+=Number(r.duration_count)||0;}
 if(e==="dashboard_section_selected")sections[label]=(sections[label]||0)+n;
 }
 const counts={pageviews:events.$pageview||0,mcp:events.$mcp_tool_call||0,clicks:events.$autocapture||0,plans:events.action_plan_generated||0,joins:events.community_join_clicked||0,sourceClicks:["discovery_source_clicked","job_source_clicked","funding_source_clicked","recommended_hackathon_clicked"].reduce((n,e)=>n+(events[e]||0),0),errors,avgLatency:latencyCount?Math.round(latencySum/latencyCount):null};
 const series=Array.from({length:days},(_,i)=>{const date=new Date(start);date.setUTCDate(start.getUTCDate()+i);const day=date.toISOString().slice(0,10);return {day,web:daily[day]?.web||0,mcp:daily[day]?.mcp||0};});
 return {counts,events,tools,sections,traffic,series,opportunity:measurementSummary(events)};
}
export function parseUsageRows(payload){const data=payload?.results;if(!Array.isArray(data))throw Error("Unexpected PostHog response.");return data.map(r=>{if(!Array.isArray(r)||r.length!==7||!/^\d{4}-\d{2}-\d{2}$/.test(String(r[0])))throw Error("Unexpected analytics endpoint columns.");return {day:String(r[0]),event:String(r[1]),label:String(r[2]),total:Number(r[3]),errors:Number(r[4]),duration_sum:Number(r[5]),duration_count:Number(r[6])};});}
