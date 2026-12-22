import "server-only";import {HttpError} from "./http";
function config(privileged){const url=process.env.SUPABASE_URL,key=privileged?process.env.SUPABASE_SECRET_KEY:process.env.SUPABASE_PUBLISHABLE_KEY;if(!url||!key)throw new HttpError(503,"Database is not configured.");const base=new URL(url);if(base.protocol!=="https:"&&!(process.env.NODE_ENV==="development"&&base.hostname==="localhost"))throw new Error("Invalid database URL");return {base,key};}
async function request(path,{session,privileged=false,method="GET",data,prefer}={}){if(!privileged&&!session?.token)throw new HttpError(401,"Sign in to continue.");const {base,key}=config(privileged);const headers={apikey:key,Accept:"application/json"};if(!privileged)headers.Authorization="Bearer "+session.token;else if(!key.startsWith("sb_secret_"))headers.Authorization="Bearer "+key;if(data!==undefined)headers["Content-Type"]="application/json";if(prefer)headers.Prefer=prefer;const result=await fetch(new URL("/rest/v1/"+path,base),{method,headers,body:data===undefined?undefined:JSON.stringify(data),cache:"no-store",signal:AbortSignal.timeout(12000)});if(!result.ok)throw new HttpError(result.status===409?409:503,result.status===409?"This item already exists.":"Database request unavailable.");const raw=await result.text();return raw?JSON.parse(raw):null;}
const query=(table,params)=>table+"?"+new URLSearchParams(params).toString();
export async function getProfile(session){return (await request(query("profiles",{select:"display_name,stage,experience,skills,interests,discoverable,adult_confirmed",clerk_user_id:"eq."+session.id,limit:"1"}),{session}))[0]||null;}
export async function saveProfile(session,data){return request(query("profiles",{on_conflict:"clerk_user_id"}),{session,method:"POST",data:{...data,clerk_user_id:session.id},prefer:"resolution=merge-duplicates,return=minimal"});}
export async function opportunities(session){return request(query("opportunities",{select:"id,title,summary,category,compensation,location,required_skills,created_at",status:"eq.published",order:"created_at.desc",limit:"100"}),{session});}
export async function applications(session){return request(query("applications",{select:"id,opportunity_id,status,created_at,opportunities(title)",clerk_user_id:"eq."+session.id,order:"created_at.desc",limit:"100"}),{session});}
export async function apply(session,id){return request("applications",{session,method:"POST",data:{clerk_user_id:session.id,opportunity_id:id},prefer:"return=minimal"});}
export async function saveEnquiry(data){return request("organisation_enquiries",{privileged:true,method:"POST",data,prefer:"return=minimal"});}
export async function candidateSearch(tokenHash,skill){return request("rpc/enterprise_candidate_search",{privileged:true,method:"POST",data:{p_token_hash:tokenHash,p_skill:skill}});}

export async function validEnterpriseToken(hash){const rows=await request(query("enterprise_access",{select:"id",token_hash:"eq."+hash,enabled:"eq.true",expires_at:"gt."+new Date().toISOString(),limit:"1"}),{privileged:true});return rows.length===1;}

export async function accessKind(s){return request("rpc/member_access_kind",{session:s,method:"POST",data:{}});}
export async function withdraw(s,id){return request(query("applications",{id:"eq."+id,clerk_user_id:"eq."+s.id,status:"in.(submitted,reviewing)",select:"id,status"}),{session:s,method:"PATCH",data:{status:"withdrawn"},prefer:"return=representation"});}
export async function events(){const {base,key}=config(false);const r=await fetch(new URL("/rest/v1/"+query("events",{select:"id,title,summary,category,location,starts_at,ends_at,registration_url",status:"eq.published",ends_at:"gte."+new Date().toISOString(),order:"starts_at.asc",limit:"50"}),base),{headers:{apikey:key,Accept:"application/json"},cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)throw new HttpError(503,"Events temporarily unavailable.");return r.json();}
export async function agentKeys(s){return request(query("member_agent_keys",{clerk_user_id:"eq."+s.id,select:"id,label,can_edit,created_at,expires_at,revoked_at",order:"created_at.desc",limit:"50"}),{privileged:true});}
export async function createAgentKey(s,label,hash,canEdit){return request("member_agent_keys",{privileged:true,method:"POST",data:{clerk_user_id:s.id,issuer:s.issuer,label,token_hash:hash,can_edit:canEdit},prefer:"return=minimal"});}
export async function revokeAgentKey(s,id){return request(query("member_agent_keys",{clerk_user_id:"eq."+s.id,id:"eq."+id,revoked_at:"is.null",select:"id"}),{privileged:true,method:"PATCH",data:{revoked_at:new Date().toISOString()},prefer:"return=representation"});}
export async function memberAgentAction(hash,action,data={}){return request("rpc/member_agent_action",{privileged:true,method:"POST",data:{p_hash:hash,p_action:action,p_value:data}});}

export async function candidateMatch(hash,skills){return request("rpc/enterprise_candidate_match",{privileged:true,method:"POST",data:{p_token_hash:hash,p_skills:skills}});}

export async function networkRecords(s){return request(query("network_records",{select:"id,kind,title,description,skills,created_at,updated_at",clerk_user_id:"eq."+s.id,order:"created_at.desc",limit:"100"}),{session:s});}
export async function saveNetworkRecord(s,data,id){return id?request(query("network_records",{id:"eq."+id,clerk_user_id:"eq."+s.id,select:"id"}),{session:s,method:"PATCH",data:{...data,updated_at:new Date().toISOString()},prefer:"return=representation"}):request("network_records?select=id",{session:s,method:"POST",data:{...data,clerk_user_id:s.id},prefer:"return=representation"});}
export async function removeNetworkRecord(s,id){return request(query("network_records",{id:"eq."+id,clerk_user_id:"eq."+s.id,select:"id"}),{session:s,method:"DELETE",prefer:"return=representation"});}
export async function introductions(s){return request(query("network_introductions",{select:"id,organisation,purpose,status,created_at",clerk_user_id:"eq."+s.id,order:"created_at.desc",limit:"50"}),{session:s});}
export async function respondIntroduction(s,id,status){return request(query("network_introductions",{id:"eq."+id,clerk_user_id:"eq."+s.id,status:"eq.pending",select:"id,status"}),{session:s,method:"PATCH",data:{status},prefer:"return=representation"});}
export async function networkAgentAction(hash,action,data={}){return request("rpc/member_network_action",{privileged:true,method:"POST",data:{p_hash:hash,p_action:action,p_value:data}});}
export async function enterpriseIntroduction(hash,id,purpose){return request("rpc/enterprise_request_introduction",{privileged:true,method:"POST",data:{p_hash:hash,p_candidate:id,p_purpose:purpose}});}
export async function enterpriseTeamPool(hash,skills){return request("rpc/enterprise_team_pool",{privileged:true,method:"POST",data:{p_hash:hash,p_skills:skills}});}

export async function opportunityAlerts(s){return request(query("network_alerts",{select:"id,created_at,read_at,opportunities(id,title,summary,category,location,compensation)",clerk_user_id:"eq."+s.id,order:"created_at.desc",limit:"50"}),{session:s});}
export async function readOpportunityAlert(s,id){return request(query("network_alerts",{id:"eq."+id,clerk_user_id:"eq."+s.id,select:"id"}),{session:s,method:"PATCH",data:{read_at:new Date().toISOString()},prefer:"return=representation"});}
export async function enterpriseBriefAction(hash,action,data={}){return request("rpc/enterprise_brief_action",{privileged:true,method:"POST",data:{p_hash:hash,p_action:action,p_value:data}});}

export async function captureIntelligence(source,rows,complete=false,error=null){return request("rpc/capture_intelligence",{privileged:true,method:"POST",data:{p_source:source,p_rows:rows,p_complete:complete,p_error:error}});}
async function publicCatalogueRequest(path,{data}={}){const {base,key}=config(false);const r=await fetch(new URL("/rest/v1/"+path,base),{method:data?"POST":"GET",headers:{apikey:key,Accept:"application/json",...(data?{"Content-Type":"application/json"}:{})},body:data?JSON.stringify(data):undefined,cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)throw new HttpError(503,"Discovery catalogue temporarily unavailable.");return r.json();}
export async function searchIntelligence(o){return publicCatalogueRequest("rpc/search_intelligence_v2",{data:{p_kind:o.kind,p_region:o.region,p_query:o.query,p_limit:o.limit,p_offset:o.offset,p_format:o.format||null,p_prizes:o.prizes===true}});}
export async function getIntelligenceItem(id){return (await publicCatalogueRequest(query("intelligence_items",{id:"eq."+id,select:"*",limit:"1"})))[0]||null;}
export async function savedIntelligence(s){return request(query("intelligence_saved",{clerk_user_id:"eq."+s.id,select:"item_id,created_at,intelligence_items(id,title,kind,source_url,deadline,region)",order:"created_at.desc",limit:"100"}),{session:s});}
export async function saveIntelligence(s,id){return request("intelligence_saved?on_conflict=clerk_user_id,item_id",{session:s,method:"POST",data:{clerk_user_id:s.id,item_id:id},prefer:"resolution=ignore-duplicates,return=minimal"});}
export async function unsaveIntelligence(s,id){return request(query("intelligence_saved",{clerk_user_id:"eq."+s.id,item_id:"eq."+id}),{session:s,method:"DELETE",prefer:"return=minimal"});}
export async function contributeIntelligence(s,data){return request("intelligence_contributions",{session:s,method:"POST",data:{...data,clerk_user_id:s.id},prefer:"return=minimal"});}
export async function intelligenceContributions(s){return request(query("intelligence_contributions",{clerk_user_id:"eq."+s.id,select:"id,kind,title,source_url,status,created_at",order:"created_at.desc",limit:"50"}),{session:s});}
export async function memberIntelligence(hash,name,args){return request("rpc/member_intelligence_action",{privileged:true,method:"POST",data:{p_hash:hash,p_action:name,p_value:args}});}

export async function intelligenceHome(){return publicCatalogueRequest("rpc/intelligence_home",{data:{}});}
export async function claimIntelligence(id){return request("rpc/claim_intelligence_source",{privileged:true,method:"POST",data:{p_source:id}});}
export async function finishIntelligence(id,etag,delay,unchanged){return request("rpc/finish_intelligence_source",{privileged:true,method:"POST",data:{p_source:id,p_etag:etag,p_delay:Math.ceil(delay),p_unchanged:unchanged}});}

export async function intelligenceSourceHealth(){return request("rpc/intelligence_source_health",{privileged:true,method:"POST",data:{}});}

export async function reconcileEventCapture(source,rows,observed,complete=false){return request("rpc/reconcile_event_capture",{privileged:true,method:"POST",data:{p_source:source,p_rows:rows,p_observed:observed,p_scope_complete:complete}});}

export async function reconcileEventFeed(source,rows,evidence,observed,complete=false){return request("rpc/reconcile_event_feed",{privileged:true,method:"POST",data:{p_source:source,p_rows:rows,p_evidence:evidence,p_observed:observed,p_scope_complete:complete}});}

export async function getPortfolio(s){return (await request(query("member_portfolios",{select:"content,updated_at",clerk_user_id:"eq."+s.id,limit:"1"}),{session:s}))[0]||null;}
export async function savePortfolio(s,content){return request(query("member_portfolios",{on_conflict:"clerk_user_id"}),{session:s,method:"POST",data:{clerk_user_id:s.id,content,updated_at:new Date().toISOString()},prefer:"resolution=merge-duplicates,return=minimal"});}

export async function searchJobsDashboard(o){return publicCatalogueRequest("rpc/search_jobs_dashboard",{data:o});}

export async function searchEventsDashboard(o){return publicCatalogueRequest("rpc/search_events_dashboard",{data:o});}

export async function learningIntelligence(){return publicCatalogueRequest("rpc/learning_intelligence",{data:{}});}

export async function archiveFeedChunk(data){return request("rpc/archive_intelligence_feed_chunk",{privileged:true,method:"POST",data});}

export async function searchMcpIntelligence(o){return publicCatalogueRequest("rpc/search_intelligence_mcp",{data:o});}

export async function getEventDetails(id){return (await publicCatalogueRequest(query("event_details",{item_id:"eq."+id,select:"details,reviewed_at",limit:"1"})))[0]||null;}

export async function getEventDetailsBatch(ids){if(!ids.length)return new Map();const rows=await publicCatalogueRequest(query("event_details",{item_id:"in.("+ids.slice(0,50).join(",")+")",select:"item_id,details,reviewed_at",limit:"50"}));return new Map(rows.map(x=>[x.item_id,x]));}

export async function internalAnalyticsSnapshot(){return request("rpc/fhilo_analytics_snapshot",{privileged:true,method:"POST",data:{}});}

export function saveReadinessRequest(data) {
 return request("readiness_requests", { privileged:true, method:"POST", data, prefer:"return=minimal" });
}

export const reserveSophiaRun=p_user=>request("rpc/reserve_sophia_run",{method:"POST",privileged:true,data:{p_user}});

export const sophiaMemberRpc = (p_user, p_action, p_value) =>
  request("rpc/sophia_member_action", {
    privileged: true, method: "POST", data: { p_user, p_action, p_value },
  });
