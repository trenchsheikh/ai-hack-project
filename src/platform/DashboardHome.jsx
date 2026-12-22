"use client";
import {useRef} from "react";
import OpportunityEngine from "./OpportunityEngine";
import {ArrowRight,X} from "lucide-react";
import "./dashboard-home.css";

const sections=[
 ["Discover","Find funding, data, tools and real opportunities.","/app/discover"],
 ["Events","Find hackathons, summits and AI events.","/app/events"],
 ["Build","Discover workflows, tools and resources.","/app/discover?kind=workflow"],
 ["Saved","View and manage your saved items.","/app/discover?view=saved"],
 ["Connect","Bring ChatGPT, Claude or another MCP client.","/app/connections"],
 ["Settings","Manage your account and preferences.",null]
];

function HomeArtwork(){return <div className="fh-home-art" aria-hidden="true">
 <svg className="fh-home-waves" viewBox="0 0 900 460" preserveAspectRatio="none" fill="none">
  <defs>
   <linearGradient id="home-wave" x1="480" y1="150" x2="720" y2="460" gradientUnits="userSpaceOnUse"><stop stopColor="#9ab4ff" stopOpacity=".72"/><stop offset=".58" stopColor="#c7d6ff" stopOpacity=".67"/><stop offset="1" stopColor="#e8edff" stopOpacity="0"/></linearGradient>
   <linearGradient id="home-wave-front" x1="310" y1="280" x2="410" y2="460" gradientUnits="userSpaceOnUse"><stop stopColor="#aab8ff" stopOpacity=".52"/><stop offset="1" stopColor="#eff2ff" stopOpacity=".06"/></linearGradient>
  </defs>
  <path d="M0 460C104 355 212 294 326 300C448 307 505 271 599 222C708 163 798 151 900 175V460Z" fill="url(#home-wave)"/>
  <path d="M0 460C120 345 230 298 326 300C448 306 480 363 630 460Z" fill="url(#home-wave-front)"/>
 </svg>
 <svg className="fh-home-stack" viewBox="0 0 430 360" fill="none">
  <defs>
   <linearGradient id="home-top-face" x1="130" y1="10" x2="330" y2="220" gradientUnits="userSpaceOnUse"><stop stopColor="#fff"/><stop offset="1" stopColor="#f7f9ff"/></linearGradient>
   <linearGradient id="home-top-edge" x1="45" y1="120" x2="385" y2="210" gradientUnits="userSpaceOnUse"><stop stopColor="#edf2ff"/><stop offset=".48" stopColor="#e1e9ff"/><stop offset="1" stopColor="#b4c8ff"/></linearGradient>
   <linearGradient id="home-mid-face" x1="52" y1="125" x2="370" y2="265" gradientUnits="userSpaceOnUse"><stop stopColor="#a6bcff"/><stop offset=".47" stopColor="#7c9dff"/><stop offset="1" stopColor="#2c61f5"/></linearGradient>
   <linearGradient id="home-mid-edge" x1="54" y1="180" x2="372" y2="275" gradientUnits="userSpaceOnUse"><stop stopColor="#91aefe"/><stop offset=".48" stopColor="#567ff5"/><stop offset="1" stopColor="#3562df"/></linearGradient>
   <linearGradient id="home-bottom-face" x1="100" y1="180" x2="310" y2="330" gradientUnits="userSpaceOnUse"><stop stopColor="#eaf0ff"/><stop offset=".75" stopColor="#dce6ff"/><stop offset="1" stopColor="#b7ccfc"/></linearGradient>
   <linearGradient id="home-bottom-edge" x1="45" y1="220" x2="385" y2="330" gradientUnits="userSpaceOnUse"><stop stopColor="#c9d8ff"/><stop offset=".53" stopColor="#e5edff"/><stop offset="1" stopColor="#bbcffc"/></linearGradient>
   <filter id="home-stack-shadow" x="-35%" y="-55%" width="180%" height="230%"><feGaussianBlur stdDeviation="21"/></filter>
  </defs>
  <ellipse cx="225" cy="315" rx="155" ry="26" fill="#5576dc" opacity=".24" filter="url(#home-stack-shadow)"/>
  <path d="M45 225H385V240Q385 250 372 258L235 336Q215 347 195 336L58 258Q45 250 45 240Z" fill="url(#home-bottom-edge)"/>
  <path d="M58 208L195 130Q215 119 235 130L372 208Q398 223 372 238L235 316Q215 328 195 316L58 238Q32 223 58 208Z" fill="url(#home-bottom-face)"/>
  <path d="M45 176H385V191Q385 201 372 209L235 287Q215 298 195 287L58 209Q45 201 45 191Z" fill="url(#home-mid-edge)"/>
  <path d="M58 159L195 81Q215 70 235 81L372 159Q398 174 372 189L235 267Q215 279 195 267L58 189Q32 174 58 159Z" fill="url(#home-mid-face)"/>
  <path d="M45 127H385V142Q385 152 372 160L235 238Q215 249 195 238L58 160Q45 152 45 142Z" fill="url(#home-top-edge)"/>
  <path d="M58 110L195 32Q215 20 235 32L372 110Q398 125 372 140L235 218Q215 230 195 218L58 140Q32 125 58 110Z" fill="url(#home-top-face)" stroke="#fff" strokeWidth="1.5"/>
  <text x="215" y="151" textAnchor="middle" fill="#08090c" fontFamily="Inter, Arial, sans-serif" fontSize="73" fontWeight="850" fontStyle="italic" letterSpacing="-5">fhilo</text>
 </svg>
 </div>}

export function DashboardHome({demo=false,onNavigate,onSettings,onReset}){
 const dialog=useRef(null);
 function settings(){if(onSettings)return onSettings();if(demo)dialog.current?.showModal();else onSettings?.();}
 function navigation(label,href,className,children){
  if(demo||!href)return <button type="button" className={className} onClick={()=>href?onNavigate?.(label):settings()}>{children}</button>;
  return <a className={className} href={href}>{children}</a>;
 }
 return <div className="fh-home">
  <section className="fh-home-hero">
   <HomeArtwork/>
   <div className="fh-home-hero-copy">
    <h1>Turn your ambition<br className="fh-home-title-break"/> <span>into action.</span></h1>
    <p>Find the people, technology and opportunities to make what matters to you possible.</p>
    <div className="fh-home-actions">
     <a className="fh-home-button fh-home-primary" href="#fh-start">Build my opportunity map <ArrowRight size={21} strokeWidth={1.8}/></a>
     <a className="fh-home-button fh-home-secondary" href="#fh-home-inside">See what's inside</a>
    </div>
   </div>
  </section>
  <OpportunityEngine demo={demo} onConnect={()=>onNavigate?.("Connect")}/>
  <div className="fh-home-content" id="fh-home-inside">
   <section className="fh-home-mission" aria-labelledby="fh-home-mission-title">
    <div className="fh-home-mission-heading"><span>OUR MISSION</span><h2 id="fh-home-mission-title">Make opportunity accessible.<br className="fh-home-mission-break"/> Put human ambition first.</h2></div>
    <p>Fhilo connects builders and the next generation to resources they can act on. Use the catalogue directly or bring your own AI assistant through MCP.</p>
   </section>
   <nav className="fh-home-cards" aria-label="Explore the fhilo workspace">
    {sections.map(([label,description,href])=><div className="fh-home-card-wrap" key={label}>{navigation(label,href,"fh-home-card",<><span><strong>{label}</strong><small>{description}</small></span><ArrowRight size={25} strokeWidth={1.6}/></>)}</div>)}
   </nav>
  </div>
  {demo&&!onSettings&&<dialog ref={dialog} className="fh-home-dialog" aria-labelledby="fh-home-settings-title"><button className="fh-home-dialog-close" type="button" aria-label="Close settings" onClick={()=>dialog.current?.close()}><X size={22}/></button><h2 id="fh-home-settings-title">Settings</h2><p>You are exploring the demo. Sign in to manage your account, or reset the simulated member activity on this device.</p><div className="fh-home-dialog-actions"><a className="fh-home-button fh-home-primary" href="https://sophia.fhilo.io/app">Member sign-in <ArrowRight size={18}/></a><button className="fh-home-button fh-home-secondary" type="button" onClick={()=>{dialog.current?.close();onReset?.();}}>Reset demo</button></div></dialog>}
 </div>;
}
