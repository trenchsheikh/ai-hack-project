import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { paidEvent } from "../../src/lib/readiness";
import styles from "./page.module.css";

// Read the configured paid event at request time; never cache the fallback at build time.
export const dynamic = "force-dynamic";

export const metadata = {
 title: "Personalised AI Readiness Session with Sami Tahir | Fhilo",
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
    <h1>Personalised AI Readiness <span>session</span></h1>
    <p>Bring one task from work, study or your business. We’ll work through it together so you can do it again on your own.</p>
    <div className={styles.price}>£20 <small>30 minutes · Private video call</small></div>
    <ul>{["Assess how you use AI today","Try a tool on your own example","Leave with a personalised 30-day plan"].map(item=><li key={item}><Check size={19} aria-hidden="true"/>{item}</li>)}</ul>
   </section>
   <section className={styles.panel}>
    {event ? <>
     <h2>Choose a time</h2>
     <p>Choose an available time in your time zone, then pay £20 securely through Stripe on Cal.com to confirm your session.</p>
     <a href={event}>Choose a time &amp; book <ArrowUpRight size={18}/></a>
    </> : <>
     <h2>Online booking coming soon</h2>
     <p>The booking calendar is not available yet. No payment is required until you can select a time and confirm your session.</p>
     <a href="/">Back to Fhilo <ArrowLeft size={18}/></a>
    </>}
   </section>
  </div>
 </main>;
}
