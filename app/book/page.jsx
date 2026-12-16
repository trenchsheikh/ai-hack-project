import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { paidEvent } from "../../src/lib/readiness";
import Request from "./Request";
import styles from "./page.module.css";

export const metadata = {
 title: "AI Readiness call with Sami Tahir | Fhilo",
 description: "A private 30-minute video call to practise one real task with AI and build your 30-day plan.",
 alternates: {canonical:"/book"}
};

export default function Book() {
 const event = paidEvent(process.env.FHILO_PAID_CAL_URL);
 return <main className={styles.page}>
  <nav><a href="/"><ArrowLeft size={17}/> Back to Fhilo</a></nav>
  <div className={styles.grid}>
   <section>
    <strong>1:1 with Sami Tahir</strong>
    <h1>AI Readiness <span>call</span></h1>
    <p>Bring one task from work, study or your business. We’ll work through it together so you can do it again on your own.</p>
    <div className={styles.price}>£20 <small>30 minutes · Private video call</small></div>
    <ul>{["Assess how you use AI today","Try a tool on your own example","Leave with a personalised 30-day plan"].map(item=><li key={item}><Check size={19} aria-hidden="true"/>{item}</li>)}</ul>
   </section>
   <section className={styles.panel}>
    {event ? <>
     <h2>Choose a time</h2>
     <p>See available times in your time zone and pay £20 through Stripe on Cal.com.</p>
     <a href={event}>View available times <ArrowUpRight size={18}/></a>
    </> : <Request/>}
   </section>
  </div>
 </main>;
}
