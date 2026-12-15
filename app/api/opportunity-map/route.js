import {getOpportunityMap} from "../../../src/server/opportunity-engine";
import {body,response,errorResponse,sameOrigin} from "../../../src/server/http";
import {validOpportunityShape} from "../../../src/intelligence/opportunity-guard";
import {captureProduct} from "../../../src/server/product-analytics";
import {opportunityProperties,validProjectId} from "../../../src/analytics/opportunity-measurement";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function POST(req){const start=Date.now(),id=req.headers.get("x-fhilo-project-id"),project=validProjectId(id)?{project_id:id}:{};try{sameOrigin(req);const input=await body(req,4096);if(!validOpportunityShape(input)){captureProduct(req,"opportunity_map_failed",{...project,reason:"invalid_input"});return response({error:"Invalid opportunity request."},400);}const result=await getOpportunityMap(input,req.headers);if(result.error)captureProduct(req,"opportunity_map_failed",{...project,reason:"invalid_input"});else {const props=opportunityProperties(result,id,Date.now()-start);captureProduct(req,"opportunity_map_generated",props);if(props.resource_gap)captureProduct(req,"opportunity_map_resource_gap",props);}return response(result,result.error?400:200);}catch(e){if(e?.status!==403)captureProduct(req,"opportunity_map_failed",{...project,reason:e?.status===429?"rate_limited":"request_failed"});return errorResponse(e);}}
