import "server-only";
import {after} from "next/server";
import {PostHog} from "posthog-node";
const token=process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim(),host=process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
const client=token&&host?new PostHog(token,{host,flushAt:1,flushInterval:0,requestTimeout:2000,fetchRetryCount:0}):null;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function captureProduct(req,event,properties={}){
 if(!client||req.headers.get("x-fhilo-analytics")!=="yes"||!/(?:^|;\s*)fhilo_analytics=yes(?:;|$)/.test(req.headers.get("cookie")||""))return;
 const distinctId=req.headers.get("x-posthog-distinct-id"),session=req.headers.get("x-posthog-session-id");
 if(!uuid.test(distinctId||""))return;
 try{after(async()=>{try{client.capture({distinctId,event,properties:{...properties,$process_person_profile:false,$session_id:uuid.test(session||"")?session:undefined,channel:"server",surface:new URL(req.url).hostname==="sophia.fhilo.io"?"sophia":"website"}});await client.flush();}catch{}});}catch{}
}
