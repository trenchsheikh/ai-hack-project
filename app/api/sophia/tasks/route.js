import { ledger } from "../../../../lib/agent-wallet/ledger.mjs";
import { sameOrigin, response, errorResponse } from "../../../../src/server/http";
import { handle } from "../../../../src/mcp/transport";

export const runtime="nodejs";
export const maxDuration=90;
export async function POST(req) {
  try {
    sameOrigin(req);
    const account=await ledger(req.headers.get("authorization")).catch(()=>null);
    if(!account?.userId || account.provider!=="google")return response({error:"Sign in with Google to open Sophia."},401);
    return handle(req,"sophia",account.userId);
  } catch(error) {return errorResponse(error);}
}
