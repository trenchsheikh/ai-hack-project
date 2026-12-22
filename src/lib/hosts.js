export const PUBLIC_ORIGIN="https://www.fhilo.io";
export const PORTAL_ORIGIN="https://sophia.fhilo.io";
const publicHosts=new Set(["fhilo.io","www.fhilo.io","ai-hack-project.vercel.app"]);
const portalHost="sophia.fhilo.io";
const analyticsHost="analytics.fhilo.io";
const under=(path,base)=>path===base||path.startsWith(base+"/");
const memberPage=path=>["/app","/join","/sign-in","/sign-up","/onboarding","/demo"].some(base=>under(path,base));
const memberApi=path=>["/api/profile","/api/profile/portfolio","/api/applications","/api/agent-connections","/api/network","/api/intelligence/member","/api/mcp/member"].some(base=>path===base);
function redirect(origin,path,search){return {kind:"redirect",url:origin+path+search};}
export function hostRoute(host,path,search="",method="GET"){
 const h=host.toLowerCase().split(":")[0],safe=method==="GET"||method==="HEAD";
 if(h===analyticsHost){if(path==="/robots.txt"&&safe)return {kind:"robots"};return safe&&(path==="/"||path==="/internal-analytics")?{kind:"analytics"}:{kind:"deny"};}
 if(under(path,"/internal-analytics"))return {kind:"deny"};
 if(path==="/api/sophia/tasks"&&h!==portalHost)return {kind:"deny"};
 if(under(path,"/oauth")||under(path,"/.well-known/oauth-protected-resource")||path==="/.well-known/oauth-authorization-server"||path==="/api/mcp/sophia")return h===portalHost?{kind:"portal"}:{kind:"deny"};
 if(h===portalHost){
  if((path==="/api/sophia/tasks"||path==="/api/sophia/application"||path==="/api/mcp/wallet"||path==="/api/wallet/connection"||path==="/api/action-plan"||path==="/api/opportunity-map")&&method==="POST")return {kind:"portal"};
  if(["/api/discover","/api/discover/jobs","/api/discover/events","/api/discover/learning","/api/discover/models","/api/capabilities"].includes(path)&&safe)return {kind:"portal"};
  if(path==="/robots.txt")return {kind:"robots"};
  if(path==="/")return safe?redirect(PORTAL_ORIGIN,"/app",search):{kind:"deny"};
  if(memberPage(path)||memberApi(path))return {kind:"portal"};
  if(under(path,"/api")||!safe)return {kind:"deny"};
  return redirect(PUBLIC_ORIGIN,path,search);
 }
 if(publicHosts.has(h)){
  if(memberApi(path))return {kind:"deny"};
  if(memberPage(path))return safe?redirect(PORTAL_ORIGIN,path,search):{kind:"deny"};
  if(h==="ai-hack-project.vercel.app"&&safe&&!under(path,"/api"))return redirect(PUBLIC_ORIGIN,path,search);
 }
 return {kind:"normal"};
}



