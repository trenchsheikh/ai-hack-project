"use client";
import React from "react";import {CATEGORIES} from "./intelligence/catalogue";
import {ChevronRight,Globe2,MessageSquare,ShieldCheck} from "lucide-react";
import {BrandMark} from "./FhiloBrand";
import Navbar2 from "./components/ui/navbar2";
import WordmarkRevealFooter from "./components/ui/wordmark-reveal-footer";
import ScrollReveal from "./components/ui/scroll-reveal";
import {GradientBackground} from "./components/ui/oceanic-shimmer";
import "./fhilo-landing.css";

const links=[
 ["Find opportunities","Join the network shaping emerging technology.","/join"],
 ["Evaluate AI","Explore human feedback and product evaluation.","/research"],
 ["Build with people","Design real-world challenges and research.","/partner"],
 ["Partner with us","Register your organisation's interest.","/partner"]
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
    <div className="fl-intro-copy"><h1>Connecting human potential to the future of <span className="fl-hero-ai">AI</span>.</h1>
     <div style={{marginTop:24}}><Action href="/book">Book an AI Readiness call <ChevronRight size={18} aria-hidden="true"/></Action></div>
    </div>
    <div className="fl-intro-links">{links.map(([title,desc,href])=><a href={href} key={title}><div><h2>{title}</h2><p>{desc}</p></div><ChevronRight size={17} aria-hidden="true"/></a>)}</div>
   </section>
   <section className="fl-literacy" id="ai-literacy-fluency" aria-labelledby="fl-literacy-heading">
    <div className="fl-wrap fl-literacy-copy">
     <div className="fl-kicker">AI Literacy and Fluency</div>
     <h2 id="fl-literacy-heading">Understanding AI is just the beginning.</h2>
     <p className="fl-lead">AI literacy is knowing what AI can do, where it falls short and when to use it. AI fluency is putting that understanding into practice: asking better questions, thinking critically and creating with confidence.</p>
     <p className="fl-lead">Through hands-on experiences and research, we're exploring how people develop these capabilities and turn them into real-world opportunities.</p>
     <Action href="/partner" outline>Get involved</Action>
    </div>
    <div className="fl-literacy-art" aria-hidden="true">
     <img src="/ai-literacy-illustration.png" alt="" width="2172" height="724" loading="eager" decoding="async"/>
    </div>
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
      <aside className="fl-film-opps"><span>Explore the network</span>{[["Product testing","Shape emerging tools"],["Real-world challenges","Turn ideas into outcomes"],["Industry opportunities","Connect with organisations"]].map(([a,b])=><div key={a}><strong>{a}</strong><small>{b}</small></div>)}<Action href="/join" outline>Join early access</Action></aside>
     </div>
    </div>
   </section>
   <section className="fl-wrap fl-research fl-research-illustrated" id="research" aria-labelledby="fl-research-heading">
    <div className="fl-research-story">
     <span className="fl-kicker">What we're curious about</span>
     <h2 id="fl-research-heading">What happens when people and AI come together?</h2>
     <p className="fl-lead">We're exploring <span id="research-product">how people use AI</span>, <span id="research-evaluation">what makes it more useful</span> and <span id="research-capabilities">what they can create with it</span>.</p>
     <p className="fl-lead">We want to better understand <span id="research-people">what people are capable of</span> and <span id="research-access">how technology can open up new opportunities for everyone</span>.</p>
     <Action href="/partner" outline>Explore with us</Action>
    </div>
    <div className="fl-research-visual">
     <img src="/research-illustration.svg" width="1200" height="675" loading="eager" decoding="async" alt="Royal-blue geometric shapes connected around an AI research hub, representing ideas, exploration and opportunity."/>
    </div>
   </section>
   <section className="fl-wrap fl-research fl-agent-network" id="agent-network" aria-labelledby="fl-agent-network-heading">
    <div className="fl-research-story"><span className="fl-kicker">An agent-native network</span><h2 id="fl-agent-network-heading">Your AI can open doors for you.</h2><p className="fl-lead">We're building a network where people and organisations can connect through the AI tools they already use. Bring your skills, ambitions and experience to the conversation, and discover opportunities that are relevant to you.</p><p className="fl-lead">Organisations can explore relevant capabilities, find complementary skills and request introductions. You decide what you share and which opportunities you pursue.</p><Action href="/connect" outline>Explore the AI connector</Action></div>
    <div className="fl-agent-map" aria-label="People and organisations connect through their AI agents and the fhilo network">
      <div className="fl-agent-map-top"><div><MessageSquare size={24} strokeWidth={1.4}/><strong>People</strong><small>Skills and ambitions</small></div><div><Globe2 size={24} strokeWidth={1.4}/><strong>Organisations</strong><small>Projects and needs</small></div></div><div className="fl-agent-lines" aria-hidden="true"/><div className="fl-agent-hub"><BrandMark size={40}/><strong>fhilo network</strong><small>Discovery · Evidence · Introductions</small></div><div className="fl-agent-output"><ShieldCheck size={20} strokeWidth={1.4}/><span>Human-approved opportunities</span></div><small className="fl-agent-note">In development · member-controlled access</small>
    </div>
   </section>
   <section className="fl-wrap fl-discovery" id="intelligence"><div className="fl-kicker">fhilo intelligence</div><h2>Discover what matters in AI.</h2><p className="fl-lead">Find useful tools, practical resources and real opportunities across the UK and United States. Explore source-linked information on Sophia or bring it directly into your AI assistant.</p><div className="fl-discovery-links">{CATEGORIES.map(([key,label,description])=><a href={"/discover/"+key} key={key}><h3>{label}</h3><p>{description}</p><span>Explore <ChevronRight size={14}/></span></a>)}</div><div className="fl-discovery-actions"><Action href="/discover">Explore intelligence</Action><Action href="/connect" outline>Connect your AI</Action></div></section>
   <section className="fl-wrap fl-company" id="company"><div className="fl-kicker">Company</div><div className="fl-editorial"><div className="fl-editorial-art"><BrandMark size={94}/><span>Human potential.<br/>New possibilities.</span><div className="fl-orbit fl-orbit-one"/><div className="fl-orbit fl-orbit-two"/></div><div className="fl-editorial-copy"><span className="fl-kicker">Our mission</span><h2>Opportunity should be built around what people can do.</h2><p>Fhilo is building a bridge between emerging talent and the organisations shaping an AI-powered world.</p><Action href="/join" outline>Join the network</Action></div></div>
    <div className="fl-editorial-links">{[[MessageSquare,"For individuals","Discover future opportunities","/join"],[ShieldCheck,"For organisations","Explore ways to collaborate","/partner"],[Globe2,"Explore the platform","Discover opportunities","/opportunities"]].map(([Icon,title,desc,href])=><a key={title} href={href}><Icon size={23} strokeWidth={1.4}/><h3>{title}</h3><p>{desc}</p></a>)}</div>
   </section>
  </main>
  <WordmarkRevealFooter
   wordmark="fhilo."
   brand={{name:"Fhilo",mark:<BrandMark size={30}/>,blurb:"Connecting human potential to the future of AI."}}
   columns={[
    {title:"Network",links:[{label:"Discover intelligence",href:"/discover"},{label:"Early access",href:"/join"},{label:"Explore opportunities",href:"/opportunities"},{label:"Your profile",href:"/app/profile"}]},
    {title:"Research",links:[{label:"Publications",href:"/research"},{label:"Insights",href:"/insights"},{label:"Connect AI",href:"/connect"},{label:"Agent network",href:"/#agent-network"}]},
    {title:"AI Literacy & Fluency",links:[{label:"Our approach",href:"/ai-literacy-fluency"},{label:"Organisations",href:"/partner"},{label:"Get in touch",href:"/partner"}]},
    {title:"Company",links:[{label:"Our mission",href:"/about"},{label:"Join Fhilo",href:"/join"},{label:"Privacy",href:"/privacy"},{label:"Terms",href:"/terms"},{label:"Cookies",href:"/cookies"},{label:"Support",href:"/support"},{label:"Research ethics",href:"/research-ethics"}]}
   ]}
   tagline="Built for human potential."
   reflection
  />
 </div>
}
