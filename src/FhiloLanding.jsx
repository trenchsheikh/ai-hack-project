"use client";
import React,{useState,useRef,useEffect} from "react";
import {ArrowUpRight,ArrowRight,Menu,X,Pause,Play,Layers,ScanLine,Network,Box,Globe2,MessageSquare,ShieldCheck} from "lucide-react";
import {BrandMark} from "./FhiloBrand";
import "./fhilo-landing.css";

const VIDEO="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_115655_b4d9cd77-feed-43cd-a198-af78ebdf1f7a.mp4";
const nav=[["Research","#research"],["Enterprise","#enterprise"],["Network","#network"],["Company","#company"]];
const links=[
 ["Find opportunities","Join the network shaping emerging technology.","/waitlist"],
 ["Evaluate AI","Explore human feedback and product evaluation.","#research"],
 ["Build with people","Design real-world challenges and research.","#enterprise"],
 ["Partner with us","Register your organisation's interest.","/waitlist?interest=organisation"]
];
const research=[
 {name:"Product research",tag:"Product",color:"#292c36",ink:"#fff",title:"AI product discovery",desc:"Understand how people explore new tools, where they get stuck and what they create.",methods:["Task completion","Usability feedback","Use-case discovery"],icon:ScanLine},
 {name:"Model evaluation",tag:"Evaluation",color:"#e3ef74",ink:"#25291b",title:"Human evaluation",desc:"Explore how human perspectives can help identify strengths, limitations and useful improvements in AI systems.",methods:["Response comparison","Quality feedback","Human judgement"],icon:Layers},
 {name:"Applied AI",tag:"Capabilities",color:"#2967e9",ink:"#fff",title:"Real-world challenges",desc:"Observe how different people approach the same problem with emerging technology.",methods:["Practical outcomes","Creative approaches","Workflow analysis"],icon:Box},
 {name:"Talent",tag:"People",color:"#171a21",ink:"#fff",title:"Demonstrated capability",desc:"Explore what work samples can reveal about human capability beyond traditional qualifications.",methods:["Work samples","Problem solving","Applied judgement"],icon:Network},
 {name:"Social impact",tag:"Access",color:"#12654c",ink:"#fff",title:"Technology and opportunity",desc:"Understand how access to AI can create meaningful opportunities across communities.",methods:["Participation","Accessibility","Community insights"],icon:Globe2}
];
const offerings=[
 {icon:ScanLine,title:"Human feedback & evaluation",desc:"Get closer to the people using your AI products. Explore structured feedback, product testing and real-world workflows."},
 {icon:Layers,title:"Applied research & challenges",desc:"Bring a real problem to a community of curious builders and explore how different people approach it."},
 {icon:Network,title:"Talent & community",desc:"Connect with emerging talent through practical experiences, industry opportunities and demonstrated work."}
];
function Brand({compact=false}){return <a className="fl-brand" href="/" aria-label="Fhilo home"><BrandMark size={compact?36:29}/>{!compact&&<span>fhilo<span>.</span></span>}</a>}
function Action({href,children,outline=false}){return <a className={"fl-action"+(outline?" fl-outline":"")} href={href}>{children}<ArrowUpRight size={14}/></a>}
export default function FhiloLanding(){
 const [open,setOpen]=useState(false);
 const [playing,setPlaying]=useState(false);
 const video=useRef(null);
 useEffect(()=>{if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&video.current){video.current.play().catch(()=>setPlaying(false));}},[]);
 const toggleVideo=async()=>{if(!video.current)return;if(video.current.paused){try{await video.current.play();setPlaying(true);}catch{setPlaying(false)}}else{video.current.pause();setPlaying(false)}};
 return <div className="fl-page">
  <header className="fl-header">
   <div className="fl-wrap fl-header-inner"><Brand compact/>
    <nav aria-label="Main navigation" className="fl-nav">{nav.map(([label,href])=><a key={href} href={href}>{label}</a>)}</nav>
    <div className="fl-header-actions"><Action href="/app" outline>Explore platform</Action><Action href="/waitlist?interest=organisation">Get in touch</Action></div>
    <button className="fl-menu" type="button" aria-label={open?"Close menu":"Open menu"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
   </div>
   {open&&<nav className="fl-mobile-nav" aria-label="Mobile navigation">{nav.map(([label,href])=><a key={href} href={href} onClick={()=>setOpen(false)}>{label}</a>)}<div className="fl-mobile-actions"><Action href="/app" outline>Explore platform</Action><Action href="/waitlist?interest=organisation">Get in touch</Action></div></nav>}
  </header>
  <main>
   <section className="fl-wrap fl-intro">
    <div className="fl-intro-copy"><h1>Connecting human potential to the future of AI.</h1></div>
    <div className="fl-intro-links">{links.map(([title,desc,href])=><a href={href} key={title}><div><h2>{title}</h2><p>{desc}</p></div><ArrowUpRight size={16}/></a>)}</div>
   </section>
   <section className="fl-film" id="network" aria-label="The Fhilo network">
    <video ref={video} src={VIDEO} autoPlay={playing} muted loop playsInline preload="metadata" aria-hidden="true" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setPlaying(false)}/>
    <div className="fl-film-shade"/>
    <div className="fl-wrap fl-film-content"><div className="fl-film-top"><span>The network</span><button className="fl-video-button" type="button" aria-label={playing?"Pause background video":"Play background video"} onClick={toggleVideo}>{playing?<Pause size={16}/>:<Play size={16}/>}</button></div>
     <div className="fl-film-bottom"><div><span className="fl-film-kicker">Human potential, amplified.</span><h2>Discover.<br/>Build.<br/>Get discovered.</h2><p>Join a community exploring what people and AI can achieve together.</p></div>
      <aside className="fl-film-opps"><span>Explore the network</span>{[["Product testing","Shape emerging tools"],["Real-world challenges","Turn ideas into outcomes"],["Industry opportunities","Connect with organisations"]].map(([a,b])=><div key={a}><strong>{a}</strong><small>{b}</small></div>)}<Action href="/waitlist" outline>Join early access</Action></aside>
     </div>
    </div>
   </section>
   <section className="fl-wrap fl-research" id="research"><div className="fl-kicker">Research</div><h2>Understanding human capability in the AI era</h2><p className="fl-lead">Fhilo is exploring how people interact with emerging technology across industries, products and real-world problems.</p>
    <div className="fl-research-list">{research.map(({name,tag,color,ink,title,desc,methods,icon:Icon})=><article key={name} className="fl-research-row"><div className="fl-research-tile" style={{background:color,color:ink}}><div><h3>{name}</h3><span>{tag}</span></div><Icon size={38} strokeWidth={1.25}/><span className="fl-tile-brand">fhilo.</span></div><div className="fl-research-copy"><h3>{title}</h3><p>{desc}</p><a href="/waitlist?interest=organisation">Discuss research <ArrowUpRight size={13}/></a></div><div className="fl-methods"><span className="fl-method-title">Areas of exploration</span>{methods.map((m,i)=><div className="fl-method" key={m}><span className="fl-method-number">0{i+1}</span><span>{m}</span><ArrowRight size={13}/></div>)}</div></article>)}</div>
    <p className="fl-note">Research directions in development. No benchmark results or funded opportunities are being claimed.</p>
   </section>
   <section className="fl-enterprise" id="enterprise"><div className="fl-wrap"><div className="fl-kicker">Enterprise</div><h2>Build better AI, with real people.</h2><p className="fl-lead">We're building a human network for organisations developing the next generation of technology. Register your interest in working with us.</p>
    <div className="fl-services">{offerings.map(({icon:Icon,title,desc})=><article key={title}><div className="fl-service-art"><span/><span/><Icon size={42} strokeWidth={1.25}/></div><h3>{title}</h3><p>{desc}</p><Action href="/waitlist?interest=organisation" outline>Get in touch</Action></article>)}</div>
   </div></section>
   <section className="fl-wrap fl-company" id="company"><div className="fl-kicker">Company</div><div className="fl-editorial"><div className="fl-editorial-art"><BrandMark size={94}/><span>Human potential.<br/>New possibilities.</span><div className="fl-orbit fl-orbit-one"/><div className="fl-orbit fl-orbit-two"/></div><div className="fl-editorial-copy"><span className="fl-kicker">Our mission</span><h2>Opportunity should be built around what people can do.</h2><p>Fhilo is building a bridge between emerging talent and the organisations shaping an AI-powered world.</p><Action href="/waitlist" outline>Join the network</Action></div></div>
    <div className="fl-editorial-links">{[[MessageSquare,"For individuals","Discover future opportunities","/waitlist"],[ShieldCheck,"For organisations","Explore ways to collaborate","/organisations"],[Globe2,"Explore the platform","See the current workspace","/app"]].map(([Icon,title,desc,href])=><a key={title} href={href}><Icon size={23} strokeWidth={1.4}/><h3>{title}</h3><p>{desc}</p><ArrowUpRight size={17}/></a>)}</div>
   </section>
   <section className="fl-wrap fl-final"><div><span className="fl-kicker">Get involved</span><h2>Be part of what's next.</h2></div><div><Action href="/waitlist">Join early access</Action><Action href="/waitlist?interest=organisation" outline>Partner with us</Action></div></section>
  </main>
  <footer className="fl-footer"><div className="fl-wrap"><div className="fl-footer-grid"><div><Brand/><p>Connecting human potential to the future of AI.</p></div><div><h3>Network</h3><a href="/waitlist">Early access</a><a href="/app/explore">Explore opportunities</a><a href="/app/profile">Your profile</a></div><div><h3>Research</h3><a href="#research">Product research</a><a href="#research">Human evaluation</a><a href="#research">Applied AI</a></div><div><h3>Enterprise</h3><a href="#enterprise">Our approach</a><a href="/organisations">Organisations</a><a href="/waitlist?interest=organisation">Get in touch</a></div><div><h3>Company</h3><a href="#company">Our mission</a><a href="/waitlist">Join Fhilo</a></div></div><div className="fl-footer-bottom"><span>© {new Date().getFullYear()} Fhilo</span><span>Built for human potential.</span></div></div></footer>
 </div>
}
