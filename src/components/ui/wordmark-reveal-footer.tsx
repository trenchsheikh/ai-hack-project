"use client";

import {useEffect,useLayoutEffect,useRef,useState} from "react";
import type {ComponentProps,CSSProperties,ReactNode} from "react";
import "./wordmark-reveal-footer.css";

// Adapted from the supplied wordmark-reveal-footer reference:
// full-width wordmark, clipped letter rise, glint and mirrored reflection.
export type FooterLink={label:string;href:string};
export type FooterColumn={title:string;links:FooterLink[]};
export type WordmarkRevealFooterProps=ComponentProps<"footer">&{
 wordmark:string;
 brand:{name:string;mark?:ReactNode;blurb:string};
 columns:FooterColumn[];
 tagline?:string;
 reflection?:boolean;
};
export const WORDMARK_TIMING={lead:300,stagger:70,letter:620,reflection:400} as const;

export function WordmarkRevealFooter({wordmark,brand,columns,tagline,reflection=true,className="",...rest}:WordmarkRevealFooterProps){
 const stage=useRef<HTMLDivElement>(null);
 const measureRow=useRef<HTMLSpanElement>(null);
 const [fontSize,setFontSize]=useState<number|null>(null);
 const [phase,setPhase]=useState<"static"|"waiting"|"revealed">("static");
 const [hover,setHover]=useState(-1);
 const letters=Array.from(wordmark);
 const reflectionDelay=WORDMARK_TIMING.lead+Math.max(0,letters.length-1)*WORDMARK_TIMING.stagger+WORDMARK_TIMING.letter+100;

 // Measure an unanimated copy at a constant font size, including letter spacing.
 // Shrink only if needed; the CSS caps the wordmark at a comfortable display size.
 useLayoutEffect(()=>{
  const container=stage.current;
  const probe=measureRow.current;
  if(!container||!probe)return;
  let alive=true;
  const measure=()=>{
   if(!alive)return;
   const available=container.clientWidth;
   const needed=probe.getBoundingClientRect().width;
   if(available>0&&needed>0)setFontSize(Math.max(24,Math.floor((available-3)/needed*1000)/10));
  };
  measure();
  const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(measure):null;
  observer?.observe(container);
  window.addEventListener("resize",measure);
  document.fonts?.ready.then(measure);
  return()=>{alive=false;observer?.disconnect();window.removeEventListener("resize",measure)};
 },[wordmark]);

 useEffect(()=>{
  const container=stage.current;
  if(!container)return;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  let observer:IntersectionObserver|null=null;
  let finished=false;
  const sync=()=>{
   observer?.disconnect();
   if(media.matches||typeof IntersectionObserver==="undefined"){setPhase("static");finished=true;return}
   if(finished)return;
   if(container.getBoundingClientRect().bottom<=0){setPhase("static");finished=true;return}
   setPhase("waiting");
   observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
     if(entry.isIntersecting){
      finished=true;setPhase("revealed");observer?.disconnect();break;
     }
     if(entry.boundingClientRect.bottom<=0){finished=true;setPhase("static");observer?.disconnect();break}
    }
   },{threshold:0.05});
   observer.observe(container);
  };
  sync();media.addEventListener("change",sync);
  return()=>{observer?.disconnect();media.removeEventListener("change",sync)};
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
   <div ref={stage} className="fwf-stage" data-phase={phase} onPointerLeave={()=>setHover(-1)} style={{"--fwf-fit":fontSize?fontSize+"px":undefined,"--fwf-reflection-delay":reflectionDelay+"ms"} as CSSProperties}>
    <span ref={measureRow} className="fwf-measure" aria-hidden="true">{letters.map((letter,i)=><span key={i}>{letter===" "?"\u00a0":letter}</span>)}</span>
    <div className="fwf-wordmark" role="img" aria-label={wordmark}>
     <div className="fwf-row">{letters.map((letter,i)=><span className="fwf-letter" key={i} aria-hidden="true" onPointerEnter={()=>setHover(i)} style={{"--fwf-delay":WORDMARK_TIMING.lead+i*WORDMARK_TIMING.stagger+"ms"} as CSSProperties}><span className={"fwf-glyph"+(hover===i?" fwf-glint":"")}>{letter===" "?"\u00a0":letter}</span></span>)}</div>
    </div>
    <div className="fwf-floor" aria-hidden="true"/>
    {reflection&&<div className="fwf-reflection" aria-hidden="true"><div className="fwf-mirror">{letters.map((letter,i)=><span key={i} className={hover===i?"fwf-mirror-hover":""}>{letter===" "?"\u00a0":letter}</span>)}</div></div>}
   </div>
   <div className="fwf-bottom"><span>© {new Date().getFullYear()} {brand.name}</span>{tagline&&<span>{tagline}</span>}</div>
  </div>
 </footer>;
}
export default WordmarkRevealFooter;
