import {createHash,timingSafeEqual} from "node:crypto";
export const ANALYTICS_HOST="analytics.fhilo.io";
export function analyticsAuthorised(host,authorization,password){
 if(host?.toLowerCase().split(":")[0]!==ANALYTICS_HOST||typeof password!=="string"||password.length===0||typeof authorization!=="string"||authorization.length>1024)return false;
 const expected="Basic "+Buffer.from("admin:"+password,"utf8").toString("base64");
 const hash=v=>createHash("sha256").update(v).digest();
 return timingSafeEqual(hash(authorization),hash(expected));
}
