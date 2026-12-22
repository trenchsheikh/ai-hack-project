import {oauthPost} from "../../../src/server/sophia-oauth.js";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function POST(req){return oauthPost(req);}
