// Never expose a raw JSON parsing exception or an upstream HTML error page.
export async function readApiResponse(response){
 const type=response.headers.get("content-type")||"";
 if(!/\bapplication\/(?:[\w.+-]+\+)?json\b/i.test(type)){
   throw Error(response.status===401?"Sign in to continue.":response.status===429?"Too many requests. Please try again shortly.":"The service is temporarily unavailable. Please retry.");
 }
 let body;
 try{body=await response.json();}catch(e){if(e?.name==="AbortError")throw e;throw Error("The service returned an incomplete response. Please retry.");}
 if(!body||typeof body!=="object"||Array.isArray(body))throw Error("The service returned an unexpected response. Please retry.");
 if(!response.ok)throw Error(typeof body.error==="string"&&body.error.length<=240?body.error:"The request could not be completed. Please retry.");
 return body;
}
export async function readListingsResponse(response,{count=false}={}){
 const body=await readApiResponse(response);
 if(!Array.isArray(body.items)||body.items.some(x=>!x||typeof x.id!=="string")||(count&&(!Number.isSafeInteger(body.total)||body.total<0)))throw Error("The catalogue returned an unexpected response. Please retry.");
 return body;
}
