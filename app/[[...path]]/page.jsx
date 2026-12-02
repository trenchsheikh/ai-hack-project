import React from "react";
import FhiloLanding from "../../src/FhiloLanding";
import Workspace from "../workspace";
export default async function Page({params}){
 const {path}=await params;
 return !path?.length?<FhiloLanding/>:<Workspace/>;
}
export async function generateStaticParams(){return [{path:[]}];}
