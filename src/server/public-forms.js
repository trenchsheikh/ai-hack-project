import "server-only";
import {createHmac} from "node:crypto";
import {HttpError} from "./http";
import {publicFormLimit} from "./db";
export async function guardPublicForm(req,kind,limit=8){
 const origin=req.headers.get("origin");
 if(!origin||origin!==new URL(req.url).origin)throw new HttpError(403,"Invalid request origin.");
 const key=process.env.CRON_SECRET;
 if(!key||key.length<32)throw new HttpError(503,"Form temporarily unavailable.");
 // On Vercel use its platform-provided forwarded client address, not arbitrary form data.
 const ip=(req.headers.get("x-vercel-forwarded-for")||req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();
 const hash=createHmac("sha256",key).update(ip).digest("hex");
 if(!await publicFormLimit(kind+":"+hash,limit))throw new HttpError(429,"Too many requests. Please try again later.");
}
