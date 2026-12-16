import { body, sameOrigin, response, errorResponse, HttpError } from "../../../src/server/http";
import { saveReadinessRequest } from "../../../src/server/db";
import { requestFields, paidEvent } from "../../../src/lib/readiness";

export async function POST(req) {
 try {
  sameOrigin(req);
  if (paidEvent(process.env.FHILO_PAID_CAL_URL)) throw new HttpError(409, "Please refresh to choose a time.");
  const input = await body(req, 4096);
  const fields = requestFields(input);
  if (!fields) throw new HttpError(400, "Check your email and preferred times.");
  if (!input.website) {
   try { await saveReadinessRequest(fields); }
   catch (err) {
    // Repeated submissions must not reveal whether an email is already registered.
    if (!(err instanceof HttpError && err.status === 409)) throw err;
   }
  }
  return response({ok:true}, 202);
 } catch (err) { return errorResponse(err); }
}
