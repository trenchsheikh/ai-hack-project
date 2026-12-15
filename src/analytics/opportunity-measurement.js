// Fixed event taxonomy; no ambition text, URLs, contact details or answer text.
export const DIMENSIONS=["literacy","fluency","agency","readiness"];
export const PHASES=["baseline","followup"];
export const STAGES=["need_validated","prototype_built","tested_with_users","launched"];
export const BARRIERS=["no_relevant_resources","cost","eligibility","skills","time","connectivity","other"];
export const SCOPES=["local","online","listing","editorial","directory"];
export const RESOURCE_NEEDS=["people","funding","technology","data","events","work"];
export const validProjectId=v=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
export function opportunityProperties(result,projectId,duration){
 const groups=Array.isArray(result?.groups)?result.groups:[];
 const sum=k=>groups.reduce((n,g)=>n+(Array.isArray(g[k])?g[k].length:0),0);
 const region=typeof result?.region==="string"&&/^(?:[A-Z]{2}|GLOBAL)$/.test(result.region)?result.region:"unspecified";
 return { ...(validProjectId(projectId)?{project_id:projectId}:{}),region,listing_count:sum("items"),evidence_count:sum("evidence"),online_count:sum("online"),pathway_count:sum("pathways"),resource_gap:sum("items")+sum("evidence")+sum("online")===0,graph_version:Number.isInteger(result?.graph?.version)?result.graph.version:0,duration_ms:Math.max(0,Math.min(30000,Math.round(Number(duration)||0)))};
}
export function resourceProperties(projectId,scope,need,id){
 const safeId=typeof id==="string"&&/^(?:evidence|online):[a-z0-9-]{1,48}$/.test(id)?id:undefined;
 return {...(validProjectId(projectId)?{project_id:projectId}:{}),scope:SCOPES.includes(scope)?scope:"directory",need:RESOURCE_NEEDS.includes(need)?need:"unspecified",...(safeId?{source_id:safeId}:{})};
}
export function capabilityEvent(dimension,phase,correct){return DIMENSIONS.includes(dimension)&&PHASES.includes(phase)&&typeof correct==="boolean"?"capability_"+dimension+"_"+phase+"_"+(correct?"correct":"incorrect"):null;}
export const MEASUREMENT_EVENTS=["opportunity_map_requested","opportunity_map_generated","opportunity_map_failed","opportunity_map_resource_gap","opportunity_project_saved","opportunity_prompt_copied","opportunity_listing_reviewed","opportunity_resource_helpful","opportunity_resource_not_helpful",...SCOPES.map(s=>"opportunity_source_"+s+"_clicked"),...STAGES.map(s=>"opportunity_stage_"+s),...BARRIERS.map(s=>"opportunity_barrier_"+s),...DIMENSIONS.flatMap(d=>PHASES.flatMap(p=>[capabilityEvent(d,p,true),capabilityEvent(d,p,false)]))];
export function measurementSummary(events={}){
 const n=k=>Math.max(0,Number(events[k])||0);
 return {requested:n("opportunity_map_requested"),generated:n("opportunity_map_generated"),failed:n("opportunity_map_failed"),gaps:n("opportunity_map_resource_gap"),saved:n("opportunity_project_saved"),copied:n("opportunity_prompt_copied"),sources:Object.fromEntries(SCOPES.map(s=>[s,n("opportunity_source_"+s+"_clicked")])),stages:Object.fromEntries(STAGES.map(s=>[s,n("opportunity_stage_"+s)])),barriers:Object.fromEntries(BARRIERS.map(s=>[s,n("opportunity_barrier_"+s)])),helpful:n("opportunity_resource_helpful"),notHelpful:n("opportunity_resource_not_helpful"),capabilities:Object.fromEntries(DIMENSIONS.map(d=>[d,Object.fromEntries(PHASES.map(p=>{const correct=n(capabilityEvent(d,p,true)),incorrect=n(capabilityEvent(d,p,false)),attempts=correct+incorrect;return [p,{attempts,correct,percent:attempts?Math.round(100*correct/attempts):null}]}))]))};
}
