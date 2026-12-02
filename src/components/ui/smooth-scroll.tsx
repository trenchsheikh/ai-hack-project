"use client";

import {useEffect} from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Only mounted on the public homepage; workspace scroll containers remain native.
export default function SmoothScroll(){
 useEffect(()=>{
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  let lenis:Lenis|null=null;
  const sync=()=>{
   lenis?.destroy();
   lenis=null;
   if(preference.matches)return;
   lenis=new Lenis({
    autoRaf:true,
    smoothWheel:true,
    syncTouch:false,
    lerp:0.12,
    wheelMultiplier:1,
    anchors:true,
    stopInertiaOnNavigate:true,
    prevent:(node)=>node.hasAttribute("data-lenis-prevent")
   });
  };
  sync();
  preference.addEventListener("change",sync);
  return()=>{preference.removeEventListener("change",sync);lenis?.destroy()};
 },[]);
 return null;
}
