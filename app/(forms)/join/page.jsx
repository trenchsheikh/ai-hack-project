import {pageMetadata} from "../../../src/lib/metadata";
import Community from "../../../src/forms/Community";
export const metadata=pageMetadata("/join",{portal:true,index:false});
export default async function Page({searchParams}){const p=await searchParams;return <Community source={p?.source==="sophia"?"sophia":"website"}/>;}
