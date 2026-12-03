import {requireMember} from "../../../../src/server/auth";
import {getProfile,savePortfolio} from "../../../../src/server/db";
import {normalizePortfolio} from "../../../../src/lib/portfolio";
import {body,response,errorResponse,sameOrigin,HttpError} from "../../../../src/server/http";
export const runtime="nodejs";
export async function POST(req){try{sameOrigin(req);const s=await requireMember();if(!await getProfile(s))throw new HttpError(403,"Complete your profile first.");const input=await body(req,400000);if(!input||typeof input!=="object"||Array.isArray(input))throw new HttpError(400,"Invalid profile.");const content=normalizePortfolio(input);await savePortfolio(s,content);return response({ok:true,content});}catch(e){return errorResponse(e);}}
