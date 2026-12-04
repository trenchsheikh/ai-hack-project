"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import {useClerk,useUser} from "@clerk/nextjs";
import posthog from "posthog-js";
import Sidebar from "./Sidebar";
import DashboardTopbar from "./DashboardTopbar";
export default function PlatformShell({children}){const path=usePathname();const clerk=useClerk();const {isLoaded,user}=useUser();const [active,setActive]=useState(path);useEffect(()=>{const sync=()=>{const p=new URLSearchParams(window.location.search);setActive(path==="/app/discover"&&p.get("view")==="saved"?"Saved":path==="/app/discover"&&p.get("kind")==="workflow"?"Build":path);};sync();window.addEventListener("popstate",sync);return()=>window.removeEventListener("popstate",sync);},[path]);useEffect(()=>{if(!isLoaded||!user?.id)return;posthog.identify(user.id,{...(user.primaryEmailAddress?.emailAddress?{email:user.primaryEmailAddress.emailAddress}:{}),...(user.fullName?{name:user.fullName}:{})});},[isLoaded,user?.id]);const signOut=()=>{posthog.reset();return clerk.signOut({redirectUrl:"/sign-in"});};return <div className="site-platform fh-dashboard-shell"><DashboardTopbar active={active} onSettings={()=>clerk.openUserProfile()} onSignOut={signOut}/><Sidebar active={active}/><main className="site-platform-main">{children}</main></div>;}
