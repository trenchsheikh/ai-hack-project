import {SITE,INDEXABLE} from "./site.js";
export const PAGE_COPY={\n"/discover":["Discover AI intelligence","Find source-linked AI tools, models, practical workflows, upcoming events and opportunities across the UK and United States."],\n"/app/discover":["Discover","Explore source-backed AI events, funding, tools, models and opportunities in your Sophia workspace."],
  "/": [
    "fhilo | Connecting human potential to the future of AI",
    "Discover real-world AI opportunities, explore original research and connect human capabilities with organisations through the AI tools you already use."
  ],
  "/about": [
    "About fhilo",
    "Meet the team behind fhilo and discover our mission to turn human capability, practical AI experience and research into meaningful opportunities."
  ],
  "/research": [
    "Research",
    "Explore our research into AI literacy, fluency and human capability, including insights from programmes in London and New York and the PAIRS framework."
  ],
  "/insights": [
    "Insights",
    "Explore fresh perspectives on AI, human creativity, critical thinking and the capabilities that matter in an increasingly intelligent world."
  ],
  "/ai-literacy-fluency": [
    "AI Literacy & Fluency",
    "Go beyond knowing how AI works. Explore how judgement, creativity and practical experience help people use AI effectively in the real world."
  ],
  "/opportunities": [
    "Explore opportunities",
    "Discover the opportunities fhilo is building for AI product testing, research participation and real-world projects that put your capabilities to work."
  ],
  "/events": [
    "Events",
    "Explore upcoming AI workshops, hackathons, research experiences and community events designed to bring people and ideas together."
  ],
  "/connect": [
    "Connect your AI agent",
    "Discover how fhilo is bringing research, opportunities, member profiles and human connections into the AI tools you already use."
  ],
  "/support": [
    "Support",
    "Find guidance on joining fhilo, working with organisations, research participation, privacy and making the most of the network."
  ],
  "/partner": [
    "Work with fhilo",
    "Explore human-led AI evaluation, product feedback, research collaboration and talent discovery. Tell us what your organisation wants to achieve."
  ],
  "/join": [
    "Join Sophia",
    "Explore a new way to demonstrate your capabilities, discover meaningful AI opportunities and build your professional network."
  ],
  "/sign-up": [
    "Join Sophia",
    "Explore a new way to demonstrate your capabilities, discover meaningful AI opportunities and build your professional network."
  ],
  "/sign-in": [
    "Sign in to Sophia",
    "Access your fhilo member workspace to manage your profile, discover opportunities and connect with your AI assistant."
  ],
  "/onboarding": [
    "Build your Sophia profile",
    "Create a profile around your skills, ambitions and AI experience. You decide what to share and which opportunities to explore."
  ],
  "/demo": [
    "Sophia interactive demo",
    "Explore the Sophia member experience, try profile editing and discover how your AI agent could help you find new opportunities."
  ],
  "/app": [
    "Sophia member workspace",
    "Your personal space to explore AI opportunities, build capability evidence, manage applications and connect with AI assistants."
  ],
  "/app/explore": [
    "Explore opportunities",
    "Discover projects, research studies and practical AI opportunities relevant to your capabilities."
  ],
  "/app/applications": [
    "Your applications",
    "Keep track of your applications and manage your participation in fhilo opportunities."
  ],
  "/app/profile": [
    "Your profile",
    "Manage your skills, interests and AI experience, with control over your profile visibility."
  ],
  "/app/network": [
    "Your network",
    "Build capability evidence, save intentions, discover matching opportunities and manage introduction requests."
  ],
  "/app/events": [
    "Discover events",
    "Explore confirmed AI workshops, hackathons, research sessions and community experiences."
  ],
  "/app/connections": [
    "Connect your AI agent",
    "Manage personal AI connections and choose how your assistant can interact with your fhilo account."
  ]
};
export const ARTICLE_COPY={
  "ai-literacy-vs-ai-fluency": "What separates AI literacy from fluency? Explore why practical judgement, verification and the ability to produce useful work matter beyond knowing the tools.",
  "ai-fluency-as-models-improve": "As AI models become more capable, what happens to human expertise? Explore how judgement, direction and critical thinking may become more important.",
  "human-creativity-and-ai": "AI can help us create better work, but can it reduce the diversity of our ideas? Explore research and observations from practical AI experiences.",
  "measuring-ai-fluency": "How do we measure real AI capability? Explore task-based assessments that examine problem framing, tool use, judgement and transferable skills.",
  "when-not-to-use-ai": "Knowing when to use AI matters. Knowing when not to use it matters too. Explore why human judgement and verification are essential to AI fluency.",
  "evaluating-ai-with-real-people": "Go beyond model benchmarks. Explore how human-led evaluation can reveal whether AI products work effectively in real-world situations.",
  "london-ai-literacy-hackathon": "Discover reflections from the London youth AI literacy hackathon and the questions it raised about access, confidence and learning through practical AI challenges.",
  "new-york-ai-readiness-pilot": "Explore observations from our three-day New York AI readiness pilot, including creative collaboration, human judgement and the role of AI in problem solving.",
  "pairs-assessment-framework": "Explore PAIRS, fhilo's developing research framework for practical, repeatable assessment of AI literacy and fluency through real-world tasks."
};
const PORTAL="https://sophia.fhilo.io";
export const cleanCopy=value=>String(value??"").replace(/\s*[\u2013\u2014]\s*/g,", ").replace(/\s+/g," ").trim();
export function makeMetadata(path,{title,description,index=INDEXABLE,portal=false,article=null}={}){
 const copy=Object.hasOwn(PAGE_COPY,path)?PAGE_COPY[path]:PAGE_COPY["/"];const name=cleanCopy(title||copy[0]);const desc=cleanCopy(description||copy[1]);const brand=portal?"Sophia":"fhilo";const full=name.includes(" | ")?name:name+" | "+brand;
 const url=new URL(path,portal?PORTAL:SITE).href;
 const image=new URL("/share-image",SITE);image.searchParams.set("page",path);
 const visual={url:image.href,width:1200,height:630,alt:full};
 return {title:{absolute:full},description:desc,alternates:{canonical:url},robots:{index,follow:index},openGraph:{type:article?"article":"website",siteName:brand,title:full,description:desc,url,images:[visual],...(article?{authors:[article.author],...(article.date?{publishedTime:article.date}:{})}:{})},twitter:{card:"summary_large_image",title:full,description:desc,images:[visual.url]}};
}
export function pageMetadata(path,options={}){return makeMetadata(path,options);}
