import {authorize} from "../../../src/server/sophia-oauth.js";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(req){return authorize(req);}
