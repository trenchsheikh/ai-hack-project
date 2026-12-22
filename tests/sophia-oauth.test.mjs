import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {authorizationInfo,protectedInfo,challenge,register,authorize,oauthPost,sophiaIdentity} from "../src/server/sophia-oauth.js";
import {hostRoute} from "../src/lib/hosts.js";

const host="https://sophia.fhilo.io";
const uri="https://claude.ai/api/mcp/auth_callback";
const sha=x=>createHash("sha256").update(x).digest("base64url");

test("Sophia OAuth pins callbacks, resource and discovery to the portal",async()=>{
  assert.equal((await protectedInfo().json()).resource,host+"/api/mcp/sophia");
  assert.equal((await authorizationInfo().json()).issuer,host);
  assert.match(challenge().headers.get("www-authenticate"),/resource_metadata/);
  assert.equal(register({redirect_uris:[uri+".attacker"]}).status,400);
  assert.equal(register({redirect_uris:["https://chatgpt.com/connector_platform_oauth_redirect"]}).status,201);
  for(const path of ["/oauth/authorize","/.well-known/oauth-authorization-server","/.well-known/oauth-protected-resource/api/mcp/sophia","/api/mcp/sophia"]){
    assert.equal(hostRoute("www.fhilo.io",path).kind,"deny");
    assert.equal(hostRoute("sophia.fhilo.io",path).kind,"portal");
  }
});

test("Consent, S256 binding, atomic consumption, rotation and revocation",async t=>{
  const old={...process.env};
  Object.assign(process.env,{SUPABASE_URL:"https://unit.invalid",SUPABASE_SECRET_KEY:"sb_secret_test",SUPABASE_PUBLISHABLE_KEY:"test"});
  t.after(()=>{for(const k of ["SUPABASE_URL","SUPABASE_SECRET_KEY","SUPABASE_PUBLISHABLE_KEY"]){if(k in old)process.env[k]=old[k];else delete process.env[k];}});
  let row;
  t.mock.method(globalThis,"fetch",async(url,opts)=>{
    assert.equal(url.origin,"https://unit.invalid");
    if(url.pathname==="/auth/v1/user")return Response.json({id:"u1"});
    if(opts.method==="POST"){
      row={...JSON.parse(opts.body),expires_at:new Date(Date.now()+86400000).toISOString(),code_expiry:new Date(Date.now()+120000).toISOString()};
    }else{
      for(const [k,v] of url.searchParams){
        if(v.startsWith("eq.")&&row?.[k]!==v.slice(3))return Response.json([]);
        if(v.startsWith("gt.")&&!(row?.[k]>v.slice(3)))return Response.json([]);
      }
      if(opts.method==="PATCH")Object.assign(row,JSON.parse(opts.body));
      if(opts.method==="DELETE")row=null;
    }
    return Response.json(row?[row]:[]);
  });
  const {client_id}=await register({redirect_uris:[uri]}).json();
  const code_verifier="f".repeat(64);
  const params=new URLSearchParams({client_id,response_type:"code",state:"abc",redirect_uri:uri,code_challenge:sha(code_verifier),code_challenge_method:"S256"});
  const auth=()=>authorize(new Request(host+"/oauth/authorize?"+params));
  const cookie=auth().headers.get("set-cookie").split(";")[0];
  params.set("code_challenge_method","plain");
  assert.equal(auth().status,400);
  const consent=(action,binding,origin=host)=>oauthPost(new Request(host+"/oauth/consent",{method:"POST",headers:{cookie,origin,authorization:"Bearer test","content-type":"application/json"},body:JSON.stringify({action,binding})}));
  const {binding}=await (await consent("preview")).json();
  assert.ok(binding);
  assert.equal((await consent("allow","invalid")).status,400);
  assert.equal((await consent("allow",binding,"https://other.invalid")).status,403);
  const redirect=new URL((await (await consent("allow",binding)).json()).redirect);
  assert.equal(redirect.searchParams.get("iss"),host);
  const code=redirect.searchParams.get("code");
  assert.ok(code);
  assert.ok(!JSON.stringify(row).includes(code));
  const exchange=fields=>oauthPost(new Request(host+"/oauth/token",{method:"POST",body:new URLSearchParams({client_id,...fields})}));
  const grant={grant_type:"authorization_code",code,code_verifier,redirect_uri:uri};
  assert.equal((await exchange({...grant,resource:"https://wrong.invalid"})).status,400);
  assert.equal((await exchange({...grant,code_verifier:"x".repeat(64)})).status,400);
  const tokens=await (await exchange(grant)).json();
  assert.equal((await exchange(grant)).status,400);
  const identity=token=>sophiaIdentity(new Request(host+"/api/mcp/sophia",{headers:{authorization:"Bearer "+token}}));
  assert.deepEqual(await identity(tokens.access_token),{id:"u1"});
  assert.equal(await identity(tokens.refresh_token),null);
  const refresh={grant_type:"refresh_token",refresh_token:tokens.refresh_token};
  const next=await (await exchange(refresh)).json();
  assert.equal((await exchange(refresh)).status,400);
  assert.equal(await identity(tokens.access_token),null);
  assert.deepEqual(await identity(next.access_token),{id:"u1"});
  assert.equal((await consent("revoke_all")).status,200);
  assert.equal(await identity(next.access_token),null);
});
