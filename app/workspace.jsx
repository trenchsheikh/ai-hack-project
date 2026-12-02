"use client";
import React from "react";
import dynamic from "next/dynamic";
const FhiloApp=dynamic(()=>import("../src/FhiloApp"),{ssr:false,loading:()=> <main role="status" style={{minHeight:"100vh",display:"grid",placeItems:"center",color:"#1749e6",fontFamily:"Inter,sans-serif"}}>Loading Fhilo…</main>});
export default function Workspace(){return <FhiloApp/>;}
