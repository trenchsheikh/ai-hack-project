"use client";

import {useEffect,useRef,useState} from "react";
import {AnimatePresence,motion,useReducedMotion} from "framer-motion";
import {ArrowUpRight,ChevronDown,Menu,X,ScanLine,Layers,Network,Globe2} from "lucide-react";
import {BrandMark} from "../../FhiloBrand";
import "./navbar2.css";

type NavLink={label:string;href:string;description?:string};
type MegaColumn={eyebrow:string;links:NavLink[]};
type MegaMenu={columns:MegaColumn[];feature:{eyebrow:string;title:string;description:string;cta:string;href:string;icon:typeof ScanLine}};
const menus={
 Research:{
  columns:[
   {eyebrow:"Research areas",links:[
    {label:"Product research",href:"#research-product",description:"Understand how people use emerging tools."},
    {label:"Human evaluation",href:"#research-evaluation",description:"Explore human judgement and AI outputs."},
    {label:"Applied AI",href:"#research-capabilities",description:"Investigate real-world problem solving."}]},
   {eyebrow:"Human capability",links:[
    {label:"Demonstrated capability",href:"#research-people",description:"Explore what practical work reveals."},
    {label:"Technology and opportunity",href:"#research-access",description:"Understand access and participation."},
    {label:"Research partnerships",href:"/waitlist?interest=organisation",description:"Register interest in working together."}]}
  ],
  feature:{eyebrow:"Research in development",title:"Understand what people and AI can do together.",description:"Explore the research directions shaping fhilo.",cta:"Explore research",href:"#research",icon:ScanLine}
 },
 Enterprise:{
  columns:[
   {eyebrow:"Our approach",links:[
    {label:"Human feedback & evaluation",href:"#service-human",description:"Explore product testing and feedback."},
    {label:"Applied research & challenges",href:"#service-applied",description:"Discover new ways to tackle real problems."},
    {label:"Talent & community",href:"#service-talent",description:"Connect with emerging talent."}]},
   {eyebrow:"Work with us",links:[
    {label:"For organisations",href:"/organisations",description:"Explore the organisation workspace."},
    {label:"Partner with fhilo",href:"/waitlist?interest=organisation",description:"Register interest in a future pilot."}]}
  ],
  feature:{eyebrow:"For organisations",title:"Build better AI, with real people.",description:"Help shape a new human network for emerging technology.",cta:"Get in touch",href:"/waitlist?interest=organisation",icon:Layers}
 },
 Network:{
  columns:[
   {eyebrow:"Discover",links:[
    {label:"Find opportunities",href:"/app/explore",description:"Explore current practice opportunities."},
    {label:"Join early access",href:"/waitlist",description:"Hear about future opportunities."}]},
   {eyebrow:"Your workspace",links:[
    {label:"Fhilo Studio",href:"/app/studio",description:"Experiment and bring ideas to life."},
    {label:"My projects",href:"/app/projects",description:"Revisit what you've created."},
    {label:"Your profile",href:"/app/profile",description:"Build your personal portfolio."}]}
  ],
  feature:{eyebrow:"The network",title:"Discover. Build. Get discovered.",description:"Be part of a community exploring new possibilities with AI.",cta:"Join early access",href:"/waitlist",icon:Network}
 },
 Company:{
  columns:[
   {eyebrow:"About fhilo",links:[
    {label:"Our mission",href:"#company",description:"Opportunity through demonstrated ability."},
    {label:"Our research",href:"#research",description:"Explore the questions we're investigating."}]},
   {eyebrow:"Get involved",links:[
    {label:"For individuals",href:"/waitlist",description:"Join the emerging fhilo network."},
    {label:"For organisations",href:"/waitlist?interest=organisation",description:"Register interest in collaborating."}]}
  ],
  feature:{eyebrow:"Human potential",title:"Opportunity should be built around what people can do.",description:"Connecting human potential to the future of AI.",cta:"Discover our mission",href:"#company",icon:Globe2}
 }
} satisfies Record<string,MegaMenu>;
type MenuKey=keyof typeof menus;
const nav=Object.keys(menus) as MenuKey[];
const transition={duration:.3,ease:[.22,1,.36,1] as [number,number,number,number]};

function Actions({close}:{close:()=>void}){
 return <div className="fn-actions">
  <a className="fl-action fl-outline" href="/app" onClick={close}>Explore platform <ArrowUpRight size={14}/></a>
  <a className="fl-action" href="/waitlist?interest=organisation" onClick={close}>Get in touch <ArrowUpRight size={14}/></a>
 </div>;
}
function Column({column,close}:{column:MegaColumn;close:()=>void}){
 return <div className="fn-column"><span className="fn-eyebrow">{column.eyebrow}</span><ul>
  {column.links.map(link=><li key={link.label}><a href={link.href} onClick={close}><span><strong>{link.label}</strong>{link.description&&<small>{link.description}</small>}</span><ArrowUpRight size={15}/></a></li>)}
 </ul></div>;
}
function Feature({feature,close}:{feature:MegaMenu["feature"];close:()=>void}){
 const Icon=feature.icon;
 return <a className="fn-feature" href={feature.href} onClick={close}>
  <div className="fn-feature-art" aria-hidden="true"><span/><span/><span/><Icon size={62} strokeWidth={1.15}/></div>
  <div className="fn-feature-copy"><span>{feature.eyebrow}</span><strong>{feature.title}</strong><p>{feature.description}</p><div>{feature.cta}<ArrowUpRight size={15}/></div></div>
 </a>;
}
export default function Navbar2(){
 const [active,setActive]=useState<MenuKey|null>(null);
 const [mobile,setMobile]=useState(false);
 const root=useRef<HTMLElement>(null);
 const lastTrigger=useRef<HTMLButtonElement|null>(null);
 const reduced=useReducedMotion();
 const anim=reduced?{duration:0}:transition;
 const close=()=>{setActive(null);setMobile(false)};
 useEffect(()=>{
  const outside=(e:PointerEvent)=>{if(root.current&&!root.current.contains(e.target as Node)){setActive(null);setMobile(false)}};
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape"&&(active||mobile)){setActive(null);setMobile(false);lastTrigger.current?.focus()}};
  document.addEventListener("pointerdown",outside);document.addEventListener("keydown",key);
  return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",key)};
 },[active,mobile]);
 useEffect(()=>{
  const mq=window.matchMedia("(max-width: 960px)");
  const resize=()=>{setActive(null);setMobile(false)};
  mq.addEventListener("change",resize);return()=>mq.removeEventListener("change",resize);
 },[]);
 const toggle=(key:MenuKey,button:HTMLButtonElement)=>{lastTrigger.current=button;setActive(current=>current===key?null:key)};
 const activeMenu=active?menus[active]:null;
 return <header ref={root} className="fn-header">
  <div className="fn-shell">
   <div className="fn-top">
    <a href="/" className="fn-logo" aria-label="Fhilo home" onClick={close}><BrandMark size={35}/></a>
    <nav className="fn-desktop-nav" aria-label="Main navigation">
     {nav.map(key=><button key={key} type="button" className="fn-trigger" aria-expanded={active===key&&!mobile} aria-controls={active===key&&!mobile?"fn-desktop-panel":undefined} onClick={e=>toggle(key,e.currentTarget)}>{key}<ChevronDown size={15} className={active===key?"fn-rotated":""}/></button>)}
    </nav>
    <div className="fn-desktop-actions"><Actions close={close}/></div>
    <button type="button" className="fn-mobile-toggle" aria-expanded={mobile} aria-controls="fn-mobile-panel" aria-label={mobile?"Close navigation":"Open navigation"} onClick={e=>{lastTrigger.current=e.currentTarget;setMobile(v=>!v);setActive(null)}}>{mobile?<X size={24}/>:<Menu size={24}/>}</button>
   </div>
   <AnimatePresence initial={false}>
    {activeMenu&&!mobile&&<motion.div id="fn-desktop-panel" key="desktop-panel" className="fn-desktop-panel" initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} transition={anim}>
     <motion.div key={active} className="fn-mega" initial={{opacity:0,y:reduced?0:-5}} animate={{opacity:1,y:0}} transition={anim}>
      {activeMenu.columns.map(column=><Column key={column.eyebrow} column={column} close={close}/>)}
      <Feature feature={activeMenu.feature} close={close}/>
     </motion.div>
    </motion.div>}
   </AnimatePresence>
   <AnimatePresence initial={false}>
    {mobile&&<motion.div id="fn-mobile-panel" className="fn-mobile-panel" initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} transition={anim}>
     <nav aria-label="Mobile navigation" className="fn-mobile-nav">
      {nav.map(key=><div className="fn-mobile-item" key={key}><button className="fn-trigger" type="button" aria-expanded={active===key} aria-controls={active===key?"fn-mobile-"+key:undefined} onClick={e=>toggle(key,e.currentTarget)}>{key}<ChevronDown size={16} className={active===key?"fn-rotated":""}/></button>
       <AnimatePresence initial={false}>{active===key&&<motion.div id={"fn-mobile-"+key} initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} transition={anim} className="fn-mobile-columns">{menus[key].columns.map(column=><Column key={column.eyebrow} column={column} close={close}/>)}</motion.div>}</AnimatePresence>
      </div>)}
      <Actions close={close}/>
     </nav>
    </motion.div>}
   </AnimatePresence>
  </div>
 </header>;
}
