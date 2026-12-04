"use client";
import {useClerk} from "@clerk/nextjs";
import {DashboardHome} from "./DashboardHome";
export default function MemberHome(){const clerk=useClerk();return <DashboardHome onSettings={()=>clerk.openUserProfile()}/>;}
