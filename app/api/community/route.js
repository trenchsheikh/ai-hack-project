import {body,errorResponse,response,HttpError} from "../../../src/server/http";
import {guardPublicForm} from "../../../src/server/public-forms";
import {subscription} from "../../../src/lib/community";
import {subscribeCommunity} from "../../../src/server/db";
export const runtime="nodejs";
export async function POST(req){try{const b=await body(req,2048);await guardPublicForm(req,"community");if(b?.website)return response({ok:true});const data=subscription(b);if(!data)throw new HttpError(400,"Enter a valid email and confirm consent and eligibility.");await subscribeCommunity(data);return response({ok:true});}catch(e){return errorResponse(e);}}
