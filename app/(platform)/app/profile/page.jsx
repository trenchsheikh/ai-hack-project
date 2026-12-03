import {pageMetadata} from "../../../../src/lib/metadata";
import {member} from "../../../../src/platform/queries";
import {getPortfolio,savedIntelligence} from "../../../../src/server/db";
import ProfileStudio from "../../../../src/platform/ProfileStudio";
export const metadata=pageMetadata("/app/profile",{portal:true,index:false});
export const dynamic="force-dynamic";
export default async function Page(){const {s,profile,unavailable}=await member();if(unavailable)return <p className="site-note">Profile service unavailable.</p>;let portfolio=null,saved=[],error=false;try{portfolio=await getPortfolio(s);}catch{error=true;}try{saved=await savedIntelligence(s);}catch{}return <ProfileStudio profile={profile} initialPortfolio={portfolio?.content} saved={saved} loadError={error}/>;}
