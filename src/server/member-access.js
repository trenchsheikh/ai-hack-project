import "server-only";import {requireSession} from "./auth";import {getMemberAccess} from "./db";import {HttpError,launchEnabled} from "./http";import {mayUseMemberPortal} from "../lib/member-access";
export function pilotEnabled(){return process.env.VERCEL_ENV==="preview"&&process.env.FHILO_MEMBER_PILOT==="true";}
export async function accessFor(s){const kind=await getMemberAccess(s);return mayUseMemberPortal(kind,{environment:process.env.VERCEL_ENV,pilotEnabled:pilotEnabled(),liveEnabled:launchEnabled()})?kind:null;}
export async function requireMemberAccess(){const s=await requireSession();const access=await accessFor(s);if(!access)throw new HttpError(403,"Your account does not have access to this member environment.");return {...s,access};}
