import { body, errorResponse, response } from "../../../../src/server/http.js";
import { walletRpc } from "../../../../lib/agent-wallet/tools.mjs";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 90;
export function GET() {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}
export const DELETE = GET;
export async function POST(req) {
  try {
    const origin = req.headers.get("origin");
    if (origin && origin !== new URL(req.url).origin)
      return response({ error: "Invalid origin." }, 403);
    const data = await walletRpc(
      await body(req, 16384),
      req.headers.get("authorization"),
    );
    return data ? response(data) : new Response(null, { status: 202 });
  } catch (e) {
    return errorResponse(e);
  }
}
