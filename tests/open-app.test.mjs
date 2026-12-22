import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {hostRoute,PORTAL_ORIGIN} from "../src/lib/hosts.js";
import {discoverySession} from "../src/server/discovery-session.js";
const source=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8")
test("Sign in protects deep links and initial workspace data",()=>{
 const nav=source("src/components/ui/navbar2.tsx")
 assert.match(nav,/href="\/demo" onClick=\{close\}>Sign in<\/a>/)
 assert.doesNotMatch(nav,/Open App/)
 assert.equal(hostRoute("www.fhilo.io","/demo","?tab=Events").url,PORTAL_ORIGIN+"/demo?tab=Events")
 assert.equal(hostRoute("sophia.fhilo.io","/demo/session").kind,"portal")
 assert.doesNotMatch(source("app/(forms)/demo/page.jsx"),/initialDiscovery/)
 assert.doesNotMatch(source("src/platform/DiscoveryAccount.jsx"),/as a guest/)
 assert.match(source("app/(platform)/app/layout.jsx"),/if\(!s\)redirect\("\/sign-in"\)/)
})
test("Only verified Google users can load workspace data",async t=>{
 process.env.SUPABASE_URL="https://example.invalid"
 process.env.SUPABASE_PUBLISHABLE_KEY="test"
 let reads=0
 const load=async()=>{reads++;return {event:[]}}
 const request=auth=>new Request("https://sophia.fhilo.io/demo/session",{headers:auth?{authorization:auth}:{}})
 assert.equal((await discoverySession(request(),load)).status,401)
 const bearer=request("Bearer test")
 assert.equal((await discoverySession(bearer,load,async()=>new Response(null,{status:401}))).status,401)
 const user={id:"me",app_metadata:{provider:"google"},email:"hidden"}
 for(const invalid of [{...user,is_anonymous:true},{...user,app_metadata:{provider:"email"}}]){
 assert.equal((await discoverySession(bearer,load,async()=>Response.json(invalid))).status,403)
 }
 assert.equal(reads,0)
 const ok=await discoverySession(bearer,load,async(url,options)=>{
 assert.equal(url.pathname,"/auth/v1/user")
 assert.equal(options.headers.authorization,"Bearer test")
 return Response.json(user)
 })
 assert.equal(reads,1)
 assert.match(ok.headers.get("cache-control"),/no-store/)
 assert.deepEqual(await ok.json(),{user:{id:"me",user_metadata:{full_name:""}},initialData:{event:[]}})
})
