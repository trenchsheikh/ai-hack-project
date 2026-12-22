import {pageMetadata} from "../../../src/lib/metadata";
import Trial from "./Trial";
export const metadata=pageMetadata("/connect");

export default function Page(){
  return <section className="fl-wrap site-page">
    <div className="site-label">fhilo MCP</div>
    <h1 className="site-heading">Bring Sophia into your AI assistant.</h1>
    <p className="site-deck">Find opportunities, prepare applications and pick up a skill while you work. Add one of these URLs as a remote MCP server in a compatible ChatGPT or Claude account.</p>
    <div className="site-grid">
      <article className="site-opportunity">
        <h2>Personal Sophia</h2>
        <p>Choose OAuth, sign in to Fhilo and review access. Connect both assistants to the same account to continue saved work across chats.</p>
        <code style={{overflowWrap:"anywhere"}}>https://sophia.fhilo.io/api/mcp/sophia</code>
        <p>Try “Ask Sophia to find London hackathons that fit my skills. Show me the shortlist before saving it.”</p>
        <p>AI drafting requires your permission. You review the draft and submit on the organiser’s website.</p>
        <a className="fl-action fl-outline" href="https://sophia.fhilo.io/demo?access=1">Manage access</a>
      </article>
      <article className="site-opportunity">
        <h2>Public discovery</h2>
        <p>Choose no authentication for read-only access to listings, research, models and workflows. Personal preferences and saved tasks stay private.</p>
        <code style={{overflowWrap:"anywhere"}}>https://www.fhilo.io/api/mcp</code>
        <p>Custom connector support varies by client and account. Refresh the tool list if you already have Fhilo connected.</p>
        <a className="fl-action fl-outline" href="/discover">Browse public intelligence</a>
      </article>
      <article className="site-opportunity"><Trial/></article>
      <article className="site-opportunity">
        <h2>Continue in another chat</h2>
        <p>After saving a shortlist, ask your second assistant to “Use Sophia to find my latest saved shortlist and check what I need to apply for the first event.”</p>
        <p>Only records you save in Fhilo travel between assistants. Ask Sophia to delete a saved task or skill entry whenever you like.</p>
        <a className="fl-action fl-outline" href="/partner">Explore partnerships</a>
      </article>
    </div>
  </section>;
}
