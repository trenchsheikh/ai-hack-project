import "server-only";
import {unstable_cache} from "next/cache";
import {internalAnalyticsSnapshot} from "./db";
import {parseUsageRows} from "../analytics/dashboard-data";
const snapshot=unstable_cache(internalAnalyticsSnapshot,["fhilo-private-catalogue-snapshot-v1"],{revalidate:300});
const usage=unstable_cache(async()=>{
 const key=process.env.FHILO_ANALYTICS_POSTHOG_READ_KEY,endpoint=process.env.FHILO_ANALYTICS_POSTHOG_ENDPOINT||"fhilo_usage_daily";
 if(!key)return {state:"not_configured",rows:null};
 if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,127}$/.test(endpoint))return {state:"not_configured",rows:null};
 const r=await fetch("https://eu.posthog.com/api/environments/383379/endpoints/"+endpoint+"/run?version=1",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({limit:5000,offset:0,refresh:"cache"}),cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("PostHog endpoint unavailable.");
 const data=await r.json();if(data.hasMore)throw Error("PostHog aggregate response exceeded dashboard limit.");return {state:"ready",rows:parseUsageRows(data)};
},["fhilo-private-posthog-usage-v1"],{revalidate:900});
export async function internalDashboardData(){const [db,ph]=await Promise.allSettled([snapshot(),usage()]);return {catalogue:db.status==="fulfilled"?db.value:null,usage:ph.status==="fulfilled"?ph.value:{state:"unavailable",rows:null}};}
