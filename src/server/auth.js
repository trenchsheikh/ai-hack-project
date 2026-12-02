import "server-only";import {auth} from "@clerk/nextjs/server";import {HttpError} from "./http";
export function authConfigured(){return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY&&process.env.CLERK_SECRET_KEY);}
export async function session(){if(!authConfigured())return null;const a=await auth();if(!a.userId)return null;const token=await a.getToken();if(!token)return null;return {id:a.userId,token};}
export async function requireSession(){const s=await session();if(!s)throw new HttpError(401,"Sign in to continue.");return s;}
