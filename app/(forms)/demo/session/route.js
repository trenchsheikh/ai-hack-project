import {initialDiscovery} from "../../../../src/intelligence/cache";
import {discoverySession} from "../../../../src/server/discovery-session";
export const dynamic="force-dynamic";
export async function GET(request){return discoverySession(request,initialDiscovery)}
