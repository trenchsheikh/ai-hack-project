import {
  body,
  response,
  errorResponse,
  sameOrigin,
} from "../../../../src/server/http";
import { loadBrief, generate } from "../../../../src/server/application";
import { validateDraft } from "../../../../src/intelligence/application";
import { ledger } from "../../../../lib/agent-wallet/ledger.mjs";
export const runtime = "nodejs";
export const maxDuration = 75;
export async function POST(req) {
  try {
    sameOrigin(req);
    const data = await body(req, 14000);
    if (
      !["preview", "draft"].includes(data?.action) ||
      typeof data.id !== "string"
    )
      return response({ error: "Invalid application." }, 400);
    const { userId, provider } = await ledger(req.headers.get("authorization"));
    if (!userId || provider !== "google")
      return response({ error: "Please sign in again." }, 401);
    const event = await loadBrief(data.id);
    if (!event) return response({ error: "Hackathon unavailable." }, 404);
    if (data.action === "preview") return response({ event });
    if (event.closed) return response({ error: "This event has closed." }, 409);
    if (!validateDraft(data))
      return response(
        { error: "Review the questions and background before drafting." },
        400,
      );
    const result = await generate(
      event,
      { background: data.background, questions: data.questions },
      userId,
    );
    return response(result, result.error ? 503 : 200);
  } catch (e) {
    return e.message === "auth"
      ? response({ error: "Please sign in again." }, 401)
      : errorResponse(e);
  }
}
