import {getOpportunityMap} from "../../../src/server/opportunity-engine";
import {body,response,errorResponse,sameOrigin} from "../../../src/server/http";
export const dynamic="force-dynamic";
export async function POST(req){try{sameOrigin(req);const result=await getOpportunityMap(await body(req,4096));return response(result,result.error?400:200);}catch(e){return errorResponse(e);}}
