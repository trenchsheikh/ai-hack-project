import { handle, methodNotAllowed } from "../../../../src/mcp/transport";
import { challenge, sophiaIdentity } from "../../../../src/server/sophia-oauth";
import { errorResponse } from "../../../../src/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 90;
export const GET = methodNotAllowed;
export const DELETE = methodNotAllowed;
export async function POST(req) {
  try {
    const identity = await sophiaIdentity(req);
    if (!identity?.id) return challenge();
    return handle(req, "sophia", identity.id);
  } catch (error) {
    return errorResponse(error);
  }
}
