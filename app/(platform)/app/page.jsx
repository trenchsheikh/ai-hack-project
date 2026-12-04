import {pageMetadata} from "../../../src/lib/metadata";
import MemberHome from "../../../src/platform/MemberHome";
export const metadata=pageMetadata("/app",{portal:true,index:false});
export const dynamic="force-dynamic";
export default function Page(){return <MemberHome/>;}
