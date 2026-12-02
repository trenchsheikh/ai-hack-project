"use client";

import {useEffect,useRef} from "react";
import type {CSSProperties,ReactNode} from "react";
import "./card-deal.css";

export type DealCard={id:string;label:string;content:ReactNode};
type Props={cards:DealCard[];tint?:string;children?:ReactNode};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>x*x*(3-2*x);

/**
 * Scroll-driven card deal, adapted from the supplied reference. Uses one real
 * DOM face per card instead of duplicating content into 24 hinged strips.
 * Native scrolling, no permanent animation loop or external dependency.
 */
export default function CardDeal({cards,tint="#1749e6",children}:Props){
 const root=useRef<HTMLDivElement>(null);
 const panel=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const section=root.current,pane=panel.current;
  if(!section||!pane||typeof IntersectionObserver==="undefined")return;
  const items=Array.from(pane.querySelectorAll<HTMLElement>(".cd-card"));
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  // Short screens and narrow displays keep the ordinary, readable card grid.
  const desktop=window.matchMedia("(min-width: 1000px) and (min-height: 720px)");
  let frame=0,observer:IntersectionObserver|null=null,visible=false,active=false;
  let directLink=location.hash.startsWith("#research-");
  const reset=()=>{
   section.removeAttribute("data-deal-active");
   items.forEach(el=>{el.style.removeProperty("--deal-flight");el.style.removeProperty("--deal-x");el.style.removeProperty("--deal-y");el.style.removeProperty("--deal-rx");el.style.removeProperty("--deal-ry");el.style.removeProperty("--deal-rz");el.style.removeProperty("--deal-fill");el.style.removeProperty("--deal-opacity")});
   pane.style.removeProperty("--deal-form");
  };
  const draw=()=>{
   frame=0;if(!active)return;
   const top=parseFloat(getComputedStyle(pane).top)||0;
   const rect=section.getBoundingClientRect();
   const range=Math.max(1,section.offsetHeight-pane.offsetHeight);
   const progress=directLink?1:clamp((top-rect.top)/range);
   let landed=0;
   items.forEach((el,i)=>{
    const side=i%3===0?-1:i%3===2?1:i%2===0?-1:1;
    const run=(progress-.025-i*.085)/.46;
    const t=clamp(run),e=1-Math.pow(1-t,2.15),v=Math.pow(1-t,1.6);
    el.style.setProperty("--deal-flight",String(Math.sin(Math.PI*t)*84)+"px");
    el.style.setProperty("--deal-x",String(side*(1-e)*Math.min(210,pane.clientWidth*.18))+"px");
    el.style.setProperty("--deal-y",String((1-e)*Math.min(420,pane.clientHeight*.62))+"px");
    el.style.setProperty("--deal-rx",String(22*v)+"deg");
    el.style.setProperty("--deal-ry",String(-side*57*v)+"deg");
    el.style.setProperty("--deal-rz",String(-side*31*v)+"deg");
    el.style.setProperty("--deal-opacity",String(clamp(t*5)));
    el.style.setProperty("--deal-fill",String(smooth(clamp(t/.55))*(1-smooth(clamp((run-.92)/.38)))));
    landed+=smooth(clamp((t-.65)/.35))/Math.max(1,items.length);
   });
   pane.style.setProperty("--deal-form",String(landed));
  };
  const wake=()=>{if(active&&visible&&!frame)frame=requestAnimationFrame(draw)};
  const configure=()=>{
   cancelAnimationFrame(frame);frame=0;reset();
   active=!motion.matches&&desktop.matches;
   // Avoid a sticky grid that would be taller than the available viewport.
   if(active&&pane.scrollHeight>window.innerHeight-90)active=false;
   if(active){section.dataset.dealActive="true";draw();}
  };
  const hash=()=>{directLink=location.hash.startsWith("#research-");wake()};
  const point=(event:PointerEvent)=>{
   const box=pane.getBoundingClientRect();
   pane.style.setProperty("--deal-gx",event.clientX-box.left+"px");
   pane.style.setProperty("--deal-gy",event.clientY-box.top+"px");
  };
  const leave=()=>{pane.style.removeProperty("--deal-gx");pane.style.removeProperty("--deal-gy")};
  observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake()},{rootMargin:"150px"});
  observer.observe(section);
  configure();
  window.addEventListener("scroll",wake,{passive:true});
  window.addEventListener("resize",configure);
  window.addEventListener("hashchange",hash);
  motion.addEventListener("change",configure);desktop.addEventListener("change",configure);
  pane.addEventListener("pointermove",point);pane.addEventListener("pointerleave",leave);
  return()=>{cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener("scroll",wake);window.removeEventListener("resize",configure);window.removeEventListener("hashchange",hash);motion.removeEventListener("change",configure);desktop.removeEventListener("change",configure);pane.removeEventListener("pointermove",point);pane.removeEventListener("pointerleave",leave);reset()};
 },[cards.length]);
 return <div ref={root} className="cd-section" style={{"--deal-tint":tint} as CSSProperties}>
  <div ref={panel} className="cd-panel">
   <div className="cd-bloom" aria-hidden="true"/>
   <div className="cd-content">
    {children}
    <div className="cd-grid">{cards.map(card=><article key={card.id} id={card.id} aria-label={card.label} className="cd-card">{card.content}</article>)}</div>
   </div>
  </div>
 </div>;
}
