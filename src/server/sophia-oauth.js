import {createHash, randomBytes} from "node:crypto";

const issuer="https://sophia.fhilo.io", resource=issuer+"/api/mcp/sophia";
const metadata=issuer+"/.well-known/oauth-protected-resource/api/mcp/sophia";
const scope="sophia", clients={
  "https://claude.ai/api/mcp/auth_callback":"Claude",
  "https://claude.com/api/mcp/auth_callback":"Claude",
  "https://chatgpt.com/connector_platform_oauth_redirect":"ChatGPT",
};
const callbackName=uri=>Object.hasOwn(clients,uri)?clients[uri]:
  /^https:\/\/chatgpt\.com\/connector\/oauth\/[a-zA-Z0-9_-]{1,160}$/.test(uri)?"ChatGPT":null;
const digest=(s,format="hex")=>createHash("sha256").update(s).digest(format);
const mint=()=>randomBytes(32).toString("base64url");
const headers={"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"};
const json=(value,status=200)=>Response.json(value,{headers,status});
const error=(name="invalid_request",status=400)=>json({error:name},status);

export function challenge(){
  return new Response(null,{status:401,headers:{...headers,"WWW-Authenticate":`Bearer resource_metadata="${metadata}", scope="sophia"`}});
}
export function protectedInfo(){
  return json({resource,resource_name:"Fhilo Sophia",authorization_servers:[issuer],scopes_supported:[scope],bearer_methods_supported:["header"]});
}
export function authorizationInfo(){
  return json({issuer,authorization_endpoint:issuer+"/oauth/authorize",token_endpoint:issuer+"/oauth/token",
    registration_endpoint:issuer+"/oauth/register",revocation_endpoint:issuer+"/oauth/revoke",
    authorization_response_iss_parameter_supported:true,scopes_supported:[scope],
    response_types_supported:["code"],grant_types_supported:["authorization_code","refresh_token"],
    code_challenge_methods_supported:["S256"],token_endpoint_auth_methods_supported:["none"],
    revocation_endpoint_auth_methods_supported:["none"]});
}

// Public clients with pinned per-provider callbacks. No arbitrary redirect targets.
const clientId=uri=>"fhilo-"+digest(uri).slice(0,40);
export function register(input){
  const uris=input?.redirect_uris;
  if(!Array.isArray(uris)||uris.length!==1||typeof uris[0]!=="string"||!callbackName(uris[0]))return error("invalid_redirect_uri");
  return json({client_id:clientId(uris[0]),client_name:callbackName(uris[0]),redirect_uris:uris,
    token_endpoint_auth_method:"none",grant_types:["authorization_code","refresh_token"],response_types:["code"],scope},201);
}
function fields(params){
  const result=Object.fromEntries(params);
  if(Object.keys(result).length!==params.size)throw Error("duplicate");
  return result;
}
function check(p){
  if(!p||p.response_type!=="code"||!callbackName(p.redirect_uri)||p.client_id!==clientId(p.redirect_uri)
    ||p.code_challenge_method!=="S256"||!/^[\w-]{43}$/.test(p.code_challenge||"")
    ||(p.resource!==undefined&&p.resource!==resource)||(p.scope&&p.scope!==scope)
    ||!p.state||p.state.length>1400)throw Error("request");
  return p;
}
const cookie="__Host-sophia-request";
const setCookie=(value,age)=>cookie+"="+value+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+age;
export function authorize(req){
  try{
    const url=new URL(req.url);
    if(url.origin!==issuer||url.search.length>2700)return error();
    check(fields(url.searchParams));
    return new Response(null,{status:303,headers:{...headers,Location:issuer+"/demo?connect=1",
      "Set-Cookie":setCookie(Buffer.from(url.search).toString("base64url"),600)}});
  }catch{return error();}
}

async function supabase(path,options={},auth){
  const key=auth?process.env.SUPABASE_PUBLISHABLE_KEY:process.env.SUPABASE_SECRET_KEY;
  if(!key||!process.env.SUPABASE_URL?.startsWith("https://"))throw Error("config");
  const r=await fetch(new URL(path,process.env.SUPABASE_URL),{
    ...options,headers:{apikey:key,...(auth?{Authorization:auth}:key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key}),
      "Content-Type":"application/json",Prefer:"return=representation"},
    cache:"no-store",redirect:"error",signal:AbortSignal.timeout(7000)});
  if(!r.ok)throw Error("storage");
  return r.json();
}
const db=(filters,method="GET",data)=>supabase("/rest/v1/sophia_oauth_grants?"+new URLSearchParams(filters),{method,body:JSON.stringify(data)});
const now=()=>"gt."+new Date().toISOString();
const tokenPattern=/^[A-Za-z0-9_-]{43}$/;
export async function sophiaIdentity(req){
  const token=req.headers.get("authorization")?.match(/^Bearer (sa_[\w-]{43})$/i)?.[1];
  if(!token)return null;
  const [row]=await db({access_hash:"eq."+digest(token),expires_at:now(),access_expiry:now(),select:"user_id"});
  return row?{id:row.user_id}:null;
}
async function consent(req,input){
  if(req.headers.get("origin")!==issuer)return error("access_denied",403);
  const auth=req.headers.get("authorization");
  if(!/^Bearer [\w.-]+$/i.test(auth||""))return error("access_denied",401);
  const user=await supabase("/auth/v1/user",{},auth).catch(()=>null);
  if(!user?.id||user.is_anonymous)return error("access_denied",401);
  const owner={user_id:"eq."+user.id};
  if(input.action==="revoke_all"){
    await db({...owner,select:"id"},"DELETE");
    return json({ok:true});
  }
  const raw=req.headers.get("cookie")?.split(/;\s*/).find(c=>c.startsWith(cookie+"="))?.slice(cookie.length+1);
  if(!raw)return error("expired_request");
  const p=check(fields(new URLSearchParams(Buffer.from(raw,"base64url").toString())));
  const binding=digest(raw+"."+user.id);
  if(input.action==="preview")return json({client:callbackName(p.redirect_uri),binding});
  if(!["allow","deny"].includes(input.action)||input.binding!==binding)return error();
  const target=new URL(p.redirect_uri);
  target.searchParams.set("state",p.state);
  target.searchParams.set("iss",issuer);
  if(input.action==="allow"){
    const code=mint();
    await db({select:"id"},"POST",{user_id:user.id,client_id:p.client_id,redirect_uri:p.redirect_uri,
      challenge:p.code_challenge,code_hash:digest(code)});
    target.searchParams.set("code",code);
  }else target.searchParams.set("error","access_denied");
  const result=json({redirect:target.href});
  result.headers.set("Set-Cookie",setCookie("",0));
  return result;
}
export async function exchange(p){
  if(!/^fhilo-[a-f0-9]{40}$/.test(p.client_id||""))return error("invalid_client");
  if(p.resource!==undefined&&p.resource!==resource)return error("invalid_target");
  if(p.scope&&p.scope!==scope)return error("invalid_scope");
  const filters={client_id:"eq."+p.client_id,expires_at:now(),select:"expires_at"};
  if(p.grant_type==="authorization_code"){
    if(!tokenPattern.test(p.code||"")||!callbackName(p.redirect_uri)||p.client_id!==clientId(p.redirect_uri)
      ||!/^[-a-zA-Z0-9._~]{43,128}$/.test(p.code_verifier||""))return error("invalid_grant");
    Object.assign(filters,{code_hash:"eq."+digest(p.code),code_expiry:now(),
      challenge:"eq."+digest(p.code_verifier,"base64url"),redirect_uri:"eq."+p.redirect_uri});
  }else if(p.grant_type==="refresh_token"){
    if(!/^sr_[\w-]{43}$/.test(p.refresh_token||""))return error("invalid_grant");
    filters.refresh_hash="eq."+digest(p.refresh_token);
  }else return error("unsupported_grant_type");
  // One conditional UPDATE consumes the code or rotates the refresh token atomically.
  const access_token="sa_"+mint(), refresh_token="sr_"+mint();
  const [row]=await db(filters,"PATCH",{code_hash:null,access_hash:digest(access_token),refresh_hash:digest(refresh_token),
    access_expiry:new Date(Date.now()+3600000).toISOString()});
  if(!row)return error("invalid_grant");
  return json({access_token,refresh_token,token_type:"Bearer",scope,expires_in:Math.min(3600,Math.max(0,Math.floor((Date.parse(row.expires_at)-Date.now())/1000)))});
}
export async function oauthPost(req){
  try{
    const url=new URL(req.url);
    if(url.origin!==issuer||Number(req.headers.get("content-length"))>8192)return error();
    const reader=req.body?.getReader(),parts=[];
    if(!reader)return error();
    let size=0;
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.length;
      if(size>8192){await reader.cancel();return error();}
      parts.push(value);
    }
    const raw=Buffer.concat(parts).toString("utf8"),type=req.headers.get("content-type")?.split(";")[0];
    if(type==="application/json"){
      if(url.pathname==="/oauth/register")return register(JSON.parse(raw));
      if(url.pathname==="/oauth/consent")return await consent(req,JSON.parse(raw));
    }
    if(type==="application/x-www-form-urlencoded"){
      const p=fields(new URLSearchParams(raw));
      if(url.pathname==="/oauth/token")return await exchange(p);
      if(url.pathname==="/oauth/revoke"){
        if(/^s[ar]_[\w-]{43}$/.test(p.token||"")&&/^fhilo-[a-f0-9]{40}$/.test(p.client_id||"")){
          await db({client_id:"eq."+p.client_id,[p.token.startsWith("sa_")?"access_hash":"refresh_hash"]:"eq."+digest(p.token),select:"id"},"DELETE");
        }
        return json({});
      }
    }
    return error();
  }catch(e){return e.message==="storage"||e.message==="config"?error("temporarily_unavailable",503):error();}
}
