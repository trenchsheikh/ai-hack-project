// Oceanic Shimmer — 21st.dev Gradient Builder, supplied by the user.
// Source recipe: https://21st.dev/community/gradients/editor?from=edd345b3-bbfc-488d-9798-87a22acf7276
"use client";

import {useId} from "react";

const noise = "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='0.215'/></svg>";

export function GradientBackground({className}:{className?:string}){
 const grainId="oceanic-grain-"+useId().replace(/[^a-zA-Z0-9_-]/g,"");
 return (
  <div aria-hidden="true" className={className} style={{position:"relative",overflow:"hidden",width:"100%",height:"100%",containerType:"size"}}>
   <div style={{
    position:"absolute",
    inset:0,
    backgroundColor:"var(--fl-blue, #1749e6)",
    backgroundImage:`url("data:image/svg+xml,${encodeURIComponent(noise)}"), radial-gradient(150% 48.4% at 41.58% 6%, rgba(234, 240, 255, 0.92) 0%, rgba(234, 240, 255, 0) 53%), radial-gradient(150% 48.4% at 42.42% 33%, rgba(125, 157, 250, 0.92) 0%, rgba(125, 157, 250, 0) 53%), radial-gradient(150% 48.4% at 51.19% 67%, rgba(38, 83, 230, 0.92) 0%, rgba(38, 83, 230, 0) 53%), radial-gradient(150% 48.4% at 53.67% 94%, rgba(23, 73, 230, 0.92) 0%, rgba(23, 73, 230, 0) 53%)`,
    backgroundSize:"120px 120px, auto, auto, auto, auto",
    backgroundBlendMode:"overlay, normal, normal, normal, normal"
   }}/>
   <svg aria-hidden="true" style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:.215,mixBlendMode:"overlay"}}>
    <defs><filter id={grainId}><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs>
    <rect width="100%" height="100%" filter={`url(#${grainId})`}/>
   </svg>
  </div>
 );
}
