import {body,response,errorResponse,sameOrigin,HttpError} from "../../../src/server/http";
import {getActionPlan} from "../../../src/server/action-plan";
export const runtime="nodejs";
export async function POST(req){try{sameOrigin(req);const input=await body(req,2048);const result=await getActionPlan(input);return response(result,result.error?400:200);}catch(e){return errorResponse(e);}}
