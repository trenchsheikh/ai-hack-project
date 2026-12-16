"use client";
import {useState} from "react";

export default function Request() {
 const [state,setState] = useState("idle");
 async function send(event) {
  event.preventDefault();
  if (state === "saving") return;
  const fields = Object.fromEntries(new FormData(event.currentTarget));
  setState("saving");
  try {
   const res = await fetch("/api/readiness", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(fields)});
   if (!res.ok || !(await res.json()).ok) throw Error();
   setState("sent");
  } catch { setState("error"); }
 }
 if (state === "sent") return <div role="status"><h2>Request received</h2><p>Sami will follow up by email to agree a time and arrange payment. Your call is still pending.</p></div>;
 return <form onSubmit={send}>
  <h2>Request a time</h2>
  <label>Name<input name="name" autoComplete="name" required maxLength={80}/></label>
  <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
  <label>Preferred times and time zone<input name="availability" required minLength={3} maxLength={180} placeholder="Weekdays after 6pm, London time"/></label>
  <label>What would you like to do with AI? (optional)<textarea name="goal" rows={2} maxLength={400}/></label>
  <input hidden name="website" tabIndex={-1} autoComplete="off"/>
  <small>Sami will use these details to arrange your call by email. No payment is taken or time reserved here.</small>
  {state === "error" && <p role="alert">Couldn’t send your request. Please check your details and retry, or message @sxmi.ai on TikTok.</p>}
  <button disabled={state==="saving"}>{state==="saving"?"Sending…":"Request a 30-minute call"}</button>
 </form>;
}
