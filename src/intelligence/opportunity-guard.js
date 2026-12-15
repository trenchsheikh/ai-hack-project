// Bounded, per-process guard. Not a substitute for a distributed WAF or rate limiter.
export function createOpportunityGuard({maxActive=6,maxPerClient=12,windowMs=60000,maxClients=2048,clock=Date.now}={}){
 const clients=new Map();let active=0;
 return function enter(client="shared"){
  const now=clock();for(const [key,v] of clients)if(now-v.start>=windowMs)clients.delete(key);
  if(active>=maxActive)return {allowed:false,retryAfter:2};
  let record=clients.get(client);if(!record){if(clients.size>=maxClients)return {allowed:false,retryAfter:60};record={start:now,count:0};clients.set(client,record);}
  if(record.count>=maxPerClient)return {allowed:false,retryAfter:Math.max(1,Math.ceil((windowMs-now+record.start)/1000))};
  record.count++;active++;let released=false;
  return {allowed:true,release(){if(!released){released=true;active--;}}};
 };
}
export function clientBucket(headers){
 // Vercel sets x-vercel-forwarded-for; never accept arbitrary x-forwarded-for as an identity.
 const ip=headers.get("x-vercel-forwarded-for")||"";
 return /^[0-9a-fA-F:.]{3,45}$/.test(ip)?ip:"shared";
}
export function validOpportunityShape(input){
 if(!input||typeof input!=="object"||Array.isArray(input))return false;
 if(Object.keys(input).some(k=>!["goal","region","needs"].includes(k)))return false;
 if(typeof input.goal!=="string"||input.goal.length>300||input.goal.trim().length<8)return false;
 if(input.region!==undefined&&(typeof input.region!=="string"||!(/^(?:[A-Z]{2}|GLOBAL)?$/i.test(input.region))))return false;
 const allowed=new Set(["people","funding","technology","data","events","work"]);
 if(input.needs!==undefined){
  const n=typeof input.needs==="string"&&input.needs.length<=100?input.needs.split(",").map(v=>v.trim()):Array.isArray(input.needs)?input.needs:null;
  if(!n||n.length>6||!n.length||n.some(x=>typeof x!=="string"||!allowed.has(x)))return false;
 }
 return true;
}
