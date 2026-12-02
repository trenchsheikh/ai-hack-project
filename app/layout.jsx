import React from "react";
import "../src/styles.css";
export const metadata={
 title:"Fhilo — Connecting Human Potential to the Future of AI",
 description:"Fhilo connects human potential to the future of AI through product research, human evaluation, real-world challenges and industry opportunities.",
 icons:{icon:"/favicon.svg"},
 openGraph:{type:"website",title:"Fhilo — Connecting Human Potential to the Future of AI",description:"Join the human network shaping emerging AI technology."}
};
export const viewport={themeColor:"#ffffff"};
export default function RootLayout({children}){
 return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;450;500;550;600;650;700;750;800&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet"/></head><body>{children}</body></html>
}
