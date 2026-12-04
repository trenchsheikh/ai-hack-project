import "server-only";import {unstable_cache} from "next/cache";import {intelligenceHome,searchIntelligence,searchJobsDashboard} from "../server/db";
export const getDiscoveryHome=unstable_cache(async()=>intelligenceHome(),["intelligence-home-v3"],{revalidate:300,tags:["intelligence"]});
export const cachedDiscoverySearch=unstable_cache(async(o)=>searchIntelligence(o),["intelligence-search-v3"],{revalidate:120,tags:["intelligence"]});
export async function initialDiscovery(){try{return await getDiscoveryHome();}catch{return null;}}

export const cachedJobsDashboard=unstable_cache(async(o)=>searchJobsDashboard(o),["jobs-dashboard-v1"],{revalidate:120,tags:["intelligence"]});
