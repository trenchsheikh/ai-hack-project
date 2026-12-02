"use client";

import {useEffect} from "react";

// Progressive enhancement: content is visible by default, and only elements
// initially below the viewport are prepared for a one-time entrance.
export default function ScrollReveal(){
 useEffect(()=>{
  const root=document.querySelector(".fl-page");
  if(!root||!("IntersectionObserver" in window))return;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  const selectors=[
   ".fl-film-bottom > div", ".fl-film-opps",
   ".fl-research > .fl-kicker", ".fl-research > h2", ".fl-research > .fl-lead",
   ".fl-research-row", ".fl-note",
   ".fl-enterprise .fl-kicker", ".fl-enterprise h2", ".fl-enterprise .fl-lead",
   ".fl-services > article",
   ".fl-company > .fl-kicker", ".fl-editorial > div", ".fl-editorial-links > a",
   ".fl-final > div", ".fl-footer-grid > div"
  ];
  const targets=Array.from(root.querySelectorAll<HTMLElement>(selectors.join(",")));
  let observer:IntersectionObserver|null=null;
  const clear=(node:HTMLElement)=>{node.removeAttribute("data-scroll-reveal");node.style.removeProperty("--fl-reveal-delay");};
  const show=(node:HTMLElement,animate=true)=>{
   observer?.unobserve(node);
   if(node.dataset.scrollReveal!=="pending")return;
   if(animate)node.dataset.scrollReveal="visible";else clear(node);
  };
  const sync=()=>{
   observer?.disconnect();observer=null;targets.forEach(clear);
   if(preference.matches)return;
   observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
     const node=entry.target as HTMLElement;
     // Skip animation if the user jumps or scrolls past an element.
     if(entry.isIntersecting)show(node);
     else if(entry.boundingClientRect.bottom<=0)show(node,false);
    }
   },{threshold:0,rootMargin:"0px 0px 0px 0px"});
   for(const node of targets){
    if(node.getBoundingClientRect().top<window.innerHeight)continue;
    const siblings=targets.filter(other=>other.parentElement===node.parentElement);
    const stagger=Math.min(siblings.indexOf(node)*65,195);
    node.style.setProperty("--fl-reveal-delay",stagger+"ms");
    node.dataset.scrollReveal="pending";
    observer.observe(node);
   }
  };
  const focus=(event:FocusEvent)=>{
   const target=event.target;
   if(target instanceof Element){
    const pending=target.closest<HTMLElement>('[data-scroll-reveal="pending"]');
    if(pending)show(pending,false);
   }
  };
  const finish=(event:AnimationEvent)=>{
   if(event.animationName==="fl-scroll-enter"&&event.target instanceof HTMLElement)clear(event.target);
  };
  sync();
  preference.addEventListener("change",sync);
  root.addEventListener("focusin",focus as EventListener);
  root.addEventListener("animationend",finish as EventListener);
  return()=>{
   observer?.disconnect();targets.forEach(clear);
   preference.removeEventListener("change",sync);
   root.removeEventListener("focusin",focus as EventListener);
   root.removeEventListener("animationend",finish as EventListener);
  };
 },[]);
 return null;
}
