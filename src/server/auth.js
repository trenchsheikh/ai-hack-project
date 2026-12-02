import "server-only";import {auth} from "@clerk/nextjs/server";import {HttpError,launchEnabled} from "./http";import {accessKind} from "./db";
export function authConfigured(){return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY&&process.env.CLERK_SECRET_KEY);}
export async function session(){if(!authConfigured())return null;const a=await auth();if(!a.userId)return null;const token=await a.getToken();if(!token)return null;let issuer;try{issuer=JSON.parse(Buffer.from(token.split(".")[1],"base64url").toString("utf8")).iss;}catch{return null;}if(typeof issuer!=="string")return null;return {id:a.userId,token,issuer};}
export async function requireSession(){const s=await session();if(!s)throw new HttpError(401,"Sign in to continue.");return s;}

export async function memberAccess(s){if(!s)return null;const kind=await accessKind(s);if(kind==="pilot"&&process.env.VERCEL_ENV==="preview"&&process.env.FHILO_MEMBER_PILOT==="true")return "pilot";if(kind==="live"&&launchEnabled()&&process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith("pk_live_"))return "live";return null;}
export async function requireMember(){const s=await requireSession();const kind=await memberAccess(s);if(!kind)throw new HttpError(403,"Member access is not enabled for this account.");return {...s,kind};}
