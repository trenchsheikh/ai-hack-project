import {body,errorResponse,response,HttpError} from "../../../src/server/http";
import {guardPublicForm} from "../../../src/server/public-forms";
import {privacyRequest} from "../../../src/lib/community";
import {saveCommunityPrivacyRequest} from "../../../src/server/db";
export const runtime="nodejs";
export async function POST(req){try{const b=await body(req,2048);await guardPublicForm(req,"privacy",5);if(b?.website)return response({ok:true});const data=privacyRequest(b);if(!data)throw new HttpError(400,"Check your email and request type.");await saveCommunityPrivacyRequest(data);return response({ok:true});}catch(e){return errorResponse(e);}}
