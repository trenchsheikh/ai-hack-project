import {
  body,
  response,
  sameOrigin,
  errorResponse,
} from "../../../../src/server/http.js";
import { ledger } from "../../../../lib/agent-wallet/ledger.mjs";
export const runtime = "nodejs";
export async function POST(req) {
  try {
    sameOrigin(req);
    const data = await body(req, 512);
    if (!["issue", "status", "revoke"].includes(data?.action))
      return response({ error: "Invalid action." }, 400);
    const db = await ledger(req.headers.get("authorization"));
    return response(await db.connection(data.action));
  } catch (e) {
    return e.message === "auth"
      ? response({ error: "Sign in to manage access." }, 401)
      : errorResponse(e);
  }
}
