import {captureProduct} from "../../../src/server/product-analytics";import {safeParameters,resultSummary} from "../../../src/analytics/safe";
import {body,response,errorResponse,sameOrigin,HttpError} from "../../../src/server/http";
import {getActionPlan} from "../../../src/server/action-plan";
export const runtime="nodejs";
export async function POST(req){try{sameOrigin(req);const input=await body(req,2048);const result=await getActionPlan(input);captureProduct(req,result.error?"action_plan_failed":"action_plan_generated",{...safeParameters(input),...resultSummary(result)});return response(result,result.error?400:200);}catch(e){captureProduct(req,"action_plan_failed");return errorResponse(e);}}
