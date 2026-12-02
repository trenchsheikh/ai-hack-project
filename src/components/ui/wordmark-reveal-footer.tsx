"use client";

import {useEffect,useRef,useState} from "react";
import type {ComponentProps,CSSProperties,ReactNode} from "react";
import "./wordmark-reveal-footer.css";

export type FooterLink={label:string;href:string};
export type FooterColumn={title:string;links:FooterLink[]};
export type WordmarkRevealFooterProps=ComponentProps<"footer">&{
 wordmark:string;
 brand:{name:string;mark?:ReactNode;blurb:string};
 columns:FooterColumn[];
 tagline?:string;
 reflection?:boolean;
};
export function WordmarkRevealFooter({wordmark,brand,columns,tagline,reflection=true,className="",...rest}:WordmarkRevealFooterProps){
 const stage=useRef<HTMLDivElement>(null);
 const [reveal,setReveal]=useState(false);
 const letters=Array.from(wordmark);
 useEffect(()=>{
  const node=stage.current;
  if(!node||typeof IntersectionObserver==="undefined"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){setReveal(true);observer.disconnect();}
  },{threshold:.1});
  observer.observe(node);
  return()=>observer.disconnect();
 },[]);
 return <footer {...rest} className={"fwf-footer "+className}>
  <div className="fwf-inner">
   <div className="fwf-top">
    <div className="fwf-brand">
     <a href="/" className="fwf-brand-link" aria-label="Fhilo home">{brand.mark}<span>{brand.name.toLowerCase()}<span className="fwf-brand-dot">.</span></span></a>
     <p>{brand.blurb}</p>
    </div>
    <div className="fwf-columns">{columns.map(column=><nav key={column.title} aria-label={column.title+" footer"}><h3>{column.title}</h3><ul>{column.links.map(link=><li key={link.label}><a href={link.href}>{link.label}</a></li>)}</ul></nav>)}</div>
   </div>
   <div ref={stage} className="fwf-stage" data-revealed={reveal}>
    <div className="fwf-wordmark" role="img" aria-label={wordmark}>
     <div className="fwf-row">{letters.map((letter,i)=><span className="fwf-letter" key={i} aria-hidden="true" style={{"--fwf-delay":i*45+"ms"} as CSSProperties}><span className="fwf-glyph">{letter===" "?"\u00a0":letter}</span></span>)}</div>
    </div>
    <div className="fwf-floor" aria-hidden="true"/>
    {reflection&&<div className="fwf-reflection" aria-hidden="true"><div className="fwf-mirror">{wordmark}</div></div>}
   </div>
   <div className="fwf-bottom"><span>© {new Date().getFullYear()} {brand.name}</span>{tagline&&<span>{tagline}</span>}</div>
  </div>
 </footer>;
}
export default WordmarkRevealFooter;
