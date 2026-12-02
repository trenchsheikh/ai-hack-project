"use client";
import React from "react";
import {ChevronRight,Layers,ScanLine,Network,Globe2,MessageSquare,ShieldCheck} from "lucide-react";
import {BrandMark} from "./FhiloBrand";
import Navbar2 from "./components/ui/navbar2";
import WordmarkRevealFooter from "./components/ui/wordmark-reveal-footer";
import ScrollReveal from "./components/ui/scroll-reveal";
import {GradientBackground} from "./components/ui/oceanic-shimmer";
import "./fhilo-landing.css";

const links=[
 ["Find opportunities","Join the network shaping emerging technology.","/waitlist"],
 ["Evaluate AI","Explore human feedback and product evaluation.","#research"],
 ["Build with people","Design real-world challenges and research.","#enterprise"],
 ["Partner with us","Register your organisation's interest.","/waitlist?interest=organisation"]
];
const offerings=[
 {icon:ScanLine,title:"Human feedback & evaluation",desc:"Get closer to the people using your AI products. Explore structured feedback, product testing and real-world workflows."},
 {icon:Layers,title:"Applied research & challenges",desc:"Bring a real problem to a community of curious builders and explore how different people approach it."},
 {icon:Network,title:"Talent & community",desc:"Connect with emerging talent through practical experiences, industry opportunities and demonstrated work."}
];

function Action({href,children,outline=false}){return <a className={"fl-action"+(outline?" fl-outline":"")} href={href}>{children}</a>}
// Logo images retain their proportions; readable text survives a blocked asset.
function TrustLogo({name,src,variant}){
 const [state,setState]=React.useState("loading");
 return <span className={"fl-trust-logo fl-trust-"+variant} data-state={state}>
  <span className="fl-trust-fallback" aria-hidden={state==="ready"}>{name}</span>
  {state!=="error"&&<img src={src} alt={name} decoding="async" onLoad={()=>setState("ready")} onError={()=>setState("error")} />}
 </span>;
}
export default function FhiloLanding(){
 return <div className="fl-page">
  <ScrollReveal/>
  <Navbar2/>
  <main>
   <section className="fl-wrap fl-intro">
    <div className="fl-intro-copy"><h1>Connecting human potential to the future of AI.</h1></div>
    <div className="fl-intro-links">{links.map(([title,desc,href])=><a href={href} key={title}><div><h2>{title}</h2><p>{desc}</p></div><ChevronRight size={17} aria-hidden="true"/></a>)}</div>
   </section>
   <section className="fl-film" id="network" aria-label="The Fhilo network">
    <div className="fl-film-gradient" aria-hidden="true"><GradientBackground/></div>
    <div className="fl-film-shade" aria-hidden="true"/>
    <div className="fl-wrap fl-film-content">
     <div className="fl-film-trust" aria-label="Worked closely with teams across Google, BBC R&D and the University of Cambridge">
      <p>Worked closely with teams across</p>
      <svg className="fl-logo-filter" width="0" height="0" aria-hidden="true" focusable="false"><defs><filter id="fl-cambridge-knockout" colorInterpolationFilters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.2126 -0.7152 -0.0722 0 1" result="whiteMark"/><feComposite in="whiteMark" in2="SourceAlpha" operator="in"/></filter></defs></svg>
      <div className="fl-film-trust-logos">
       <TrustLogo name="Google" src="https://www.gstatic.com/images/branding/googlelogo/svg/googlelogo_clr_74x24px.svg" variant="google"/>
       <TrustLogo name="BBC R&D" src="https://bbc.github.io/rd-visual-id/images/rd-logos-preview.png?raw=true" variant="bbc"/>
       <TrustLogo name="University of Cambridge" src="https://upload.wikimedia.org/wikipedia/commons/4/4d/University_of_Cambridge_logo.png" variant="cambridge"/>
      </div>
     </div>
     <div className="fl-film-bottom"><div><span className="fl-film-kicker">Human potential, amplified.</span><h2>Discover.<br/>Build.<br/>Get discovered.</h2><p>Join a community exploring what people and AI can achieve together.</p></div>
      <aside className="fl-film-opps"><span>Explore the network</span>{[["Product testing","Shape emerging tools"],["Real-world challenges","Turn ideas into outcomes"],["Industry opportunities","Connect with organisations"]].map(([a,b])=><div key={a}><strong>{a}</strong><small>{b}</small></div>)}<Action href="/waitlist" outline>Join early access</Action></aside>
     </div>
    </div>
   </section>
   <section className="fl-wrap fl-research fl-research-illustrated" id="research" aria-labelledby="fl-research-heading">
    <div className="fl-research-story">
     <span className="fl-kicker">What we're curious about</span>
     <h2 id="fl-research-heading">What happens when people and AI come together?</h2>
     <p className="fl-lead">We're exploring <span id="research-product">how people use AI</span>, <span id="research-evaluation">what makes it more useful</span> and <span id="research-capabilities">what they can create with it</span>.</p>
     <p className="fl-lead">We want to better understand <span id="research-people">what people are capable of</span> and <span id="research-access">how technology can open up new opportunities for everyone</span>.</p>
     <Action href="/waitlist?interest=organisation" outline>Explore with us</Action>
    </div>
    <div className="fl-research-visual">
     <img src="/research-illustration.svg" width="1200" height="675" loading="eager" decoding="async" alt="Royal-blue geometric shapes connected around an AI research hub, representing ideas, exploration and opportunity."/>
    </div>
   </section>
   <section className="fl-enterprise" id="enterprise"><div className="fl-wrap"><div className="fl-kicker">Enterprise</div><h2>Build better AI, with real people.</h2><p className="fl-lead">We're building a human network for organisations developing the next generation of technology. Register your interest in working with us.</p>
    <div className="fl-services">{offerings.map(({icon:Icon,title,desc})=><article id={"service-"+title.split(" ")[0].toLowerCase()} key={title}><div className="fl-service-art"><span/><span/><Icon size={42} strokeWidth={1.25}/></div><h3>{title}</h3><p>{desc}</p><Action href="/waitlist?interest=organisation" outline>Get in touch</Action></article>)}</div>
   </div></section>
   <section className="fl-wrap fl-company" id="company"><div className="fl-kicker">Company</div><div className="fl-editorial"><div className="fl-editorial-art"><BrandMark size={94}/><span>Human potential.<br/>New possibilities.</span><div className="fl-orbit fl-orbit-one"/><div className="fl-orbit fl-orbit-two"/></div><div className="fl-editorial-copy"><span className="fl-kicker">Our mission</span><h2>Opportunity should be built around what people can do.</h2><p>Fhilo is building a bridge between emerging talent and the organisations shaping an AI-powered world.</p><Action href="/waitlist" outline>Join the network</Action></div></div>
    <div className="fl-editorial-links">{[[MessageSquare,"For individuals","Discover future opportunities","/waitlist"],[ShieldCheck,"For organisations","Explore ways to collaborate","/organisations"],[Globe2,"Explore the platform","See the current workspace","/app"]].map(([Icon,title,desc,href])=><a key={title} href={href}><Icon size={23} strokeWidth={1.4}/><h3>{title}</h3><p>{desc}</p></a>)}</div>
   </section>
  </main>
  <WordmarkRevealFooter
   wordmark="fhilo."
   brand={{name:"Fhilo",mark:<BrandMark size={30}/>,blurb:"Connecting human potential to the future of AI."}}
   columns={[
    {title:"Network",links:[{label:"Early access",href:"/waitlist"},{label:"Explore opportunities",href:"/app/explore"},{label:"Your profile",href:"/app/profile"}]},
    {title:"Research",links:[{label:"Product research",href:"#research-product"},{label:"Human evaluation",href:"#research-evaluation"},{label:"Applied AI",href:"#research-capabilities"}]},
    {title:"Enterprise",links:[{label:"Our approach",href:"#enterprise"},{label:"Organisations",href:"/organisations"},{label:"Get in touch",href:"/waitlist?interest=organisation"}]},
    {title:"Company",links:[{label:"Our mission",href:"#company"},{label:"Join Fhilo",href:"/waitlist"}]}
   ]}
   tagline="Built for human potential."
   reflection
  />
 </div>
}
