import {getOpportunityMap} from "../../../src/server/opportunity-engine";
import {body,response,errorResponse,sameOrigin} from "../../../src/server/http";
import {validOpportunityShape} from "../../../src/intelligence/opportunity-guard";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function POST(req){try{sameOrigin(req);const input=await body(req,4096);if(!validOpportunityShape(input))return response({error:"Invalid opportunity request."},400);const result=await getOpportunityMap(input,req.headers);return response(result,result.error?400:200);}catch(e){return errorResponse(e);}}
