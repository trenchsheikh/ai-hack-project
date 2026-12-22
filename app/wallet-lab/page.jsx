"use client";
import {useEffect, useState} from "react";
import {ArrowRight, Copy, Check} from "lucide-react";
import s from "./lab.module.css";

const endpoint = "/api/mcp/wallet";
const cases = [
  ["success", "Check an opportunity", "Find deadlines and eligibility on a sample event page."],
  ["retry", "Retry the same request", "Repeat the request and check for a duplicate charge."],
  ["failure", "Simulate a provider failure", "Check that the full balance is available after an error."],
];
const money = value => "$" + (value / 1e6).toFixed(6).replace(/(\.\d{2,}?)0+$/, "$1");

async function demo(scenario) {
  let version = "2025-11-25", id = 0;
  async function rpc(method, params, notify = false) {
    const res = await fetch(endpoint, {
      method: "POST", credentials: "omit", redirect: "error", signal: AbortSignal.timeout(15000),
      headers: {"Content-Type":"application/json", Accept:"application/json, text/event-stream", "MCP-Protocol-Version":version},
      body: JSON.stringify({jsonrpc:"2.0", id: notify ? undefined : ++id, method, params}),
    });
    if (!res.ok) throw new Error("MCP returned HTTP " + res.status + ". Try again.");
    if (notify) return;
    const msg = await res.json();
    if (msg.id !== id || msg.error || !msg.result || msg.result.isError) throw new Error("The MCP request failed. Try again.");
    return msg.result;
  }
  const init = await rpc("initialize", {protocolVersion:version, capabilities:{}, clientInfo:{name:"fhilo-wallet-lab", version:"1.0"}});
  version = init.protocolVersion;
  await rpc("notifications/initialized", {}, true);
  const {tools} = await rpc("tools/list", {});
  if (!tools.some(t => t.name === "wallet_demo")) throw new Error("This endpoint does not expose wallet_demo.");
  const {structuredContent: result} = await rpc("tools/call", {name:"wallet_demo", arguments:{scenario}});
  if (result?.scenario !== scenario || !Number.isInteger(result.balance_micros)) throw new Error("Unexpected wallet response.");
  return result;
}

export default function WalletLab() {
  const [url,setUrl] = useState(endpoint);
  const [copy,setCopy] = useState("Copy URL");
  const [choice,setChoice] = useState("success");
  const [busy,setBusy] = useState(false);
  const [result,setResult] = useState(null);
  const [error,setError] = useState("");
  useEffect(() => setUrl(location.origin + endpoint), []);
  async function run() {
    setBusy(true); setError(""); setResult(null);
    try { setResult(await demo(choice)); }
    catch (e) { setError(e.message || "Unable to reach the wallet server."); }
    finally { setBusy(false); }
  }
  return <main className={"fl-page " + s.lab}>
    <header><a href="/">fhilo</a><span>Developer tools / MCP sandbox</span></header>
    <h1 className="site-heading">Test an agent payment.</h1>
    <p className="site-deck">Send a real request to Fhilo’s MCP server. Each run starts with $1 in test credits and uses a simulated provider. No money moves.</p>
    <div className={s.grid}>
      <section><h2>Choose a scenario</h2>
        {cases.map(([id,title,desc]) => <label key={id}>
          <input type="radio" name="scenario" value={id} disabled={busy} checked={choice===id} onChange={() => { setChoice(id); setResult(null); setError(""); }}/>
          <span><b>{title}</b>{desc}</span></label>)}
        <button type="button" className="fl-action" disabled={busy} onClick={run}>{busy ? "Running…" : "Run test"} <ArrowRight size={16}/></button>
      </section>
      <section className={s.receipt} aria-live="polite">
        <h2>Test balance</h2>
        <strong>{money(result?.balance_micros ?? 1000000)}</strong>
        <dl>{[["Starting credits",money(result?.initial_micros ?? 1000000)],["Provider calls",result?.provider_calls ?? "—"],["Charged",result ? money(result.charged_micros) : "—"]].map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        {error ? <p role="alert">{error}</p> : <p>{busy ? "Connecting to MCP…" : !result ? "Run a test to see the receipt." : result.state === "failed" ? "Simulated provider failure" : choice === "retry" ? "Retry complete" : "Inspection complete"}</p>}
        {result?.example && <details><summary>Sample findings</summary>
          {["requirements","deadlines","availability_evidence"].map(key => <div key={key}><b>{key.replace("_"," ")}</b>{result.example[key]?.join(" · ") || "No evidence"}</div>)}
        </details>}
      </section>
    </div>
    <footer><div><b>Wallet MCP endpoint</b><code>{url}</code></div>
      <button className="fl-action fl-outline" onClick={async()=>{try { await navigator.clipboard.writeText(url); setCopy("Copied"); } catch { setCopy("Select URL manually"); }}}>{copy==="Copied"?<Check size={15}/>:<Copy size={15}/>}{copy}</button>
    </footer>
  </main>;
}
