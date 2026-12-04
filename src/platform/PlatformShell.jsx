"use client";
import {usePathname} from "next/navigation";
import {useClerk} from "@clerk/nextjs";
import Sidebar from "./Sidebar";
import DashboardTopbar from "./DashboardTopbar";
export default function PlatformShell({children}){const path=usePathname();const clerk=useClerk();const [active,setActive]=useState(path);useEffect(()=>{const sync=()=>{const p=new URLSearchParams(window.location.search);setActive(path==="/app/discover"&&p.get("view")==="saved"?"Saved":path==="/app/discover"&&p.get("kind")==="workflow"?"Build":path);};sync();window.addEventListener("popstate",sync);return()=>window.removeEventListener("popstate",sync);},[path]);return <div className="site-platform fh-dashboard-shell"><DashboardTopbar active={active} onSettings={()=>clerk.openUserProfile()} onSignOut={()=>clerk.signOut({redirectUrl:"/sign-in"})}/><Sidebar active={active}/><main className="site-platform-main">{children}</main></div>;}
import {useEffect,useState} from "react";
