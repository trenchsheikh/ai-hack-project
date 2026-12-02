# fhilo — platform foundation

A Next.js platform for AI literacy, fluency, research and real-world opportunities. The existing homepage remains the public landing page. This branch replaces the experimental browser-local workspace with a staged member experience. No live personal data, paid opportunities, enterprise access or research outcomes are fabricated.

## Status and release gates

The initial platform PR was merged into main on 2 December 2026. Public editorial publication and indexing are enabled separately on the verified production origin. Member registration and enterprise access remain gated. The code includes a Clerk integration, Supabase PostgreSQL schema and server-side API, multi-step forms, member platform, editorial publishing, seven policy drafts and a restricted MCP pilot. The connected account returned no Supabase projects, so the database schema has not been applied and no credentials have been installed. No external account, booking calendar or production records were created. The homepage is retained in the new production application. Do not enable signups until the release checklist is satisfied.

## Local setup

Requires Node.js 22 and npm. Run `npm install`, `npm test`, `npm run typecheck` and `npm run build`. Copy `.env.example` to `.env.local` and set credentials in your local environment or Vercel Project Settings, never in Git or a client component. Generate and review an npm lockfile from a trusted network, commit it, and use `npm ci` in CI. This environment could not reach the npm registry to generate one; the preview build uses Vercel's package installation. Clerk is pinned to 7.9.10; the inherited dependency versions remain as before. Review all dependency advisories before launch.

## Architecture

| Location | Responsibility |
| --- | --- |
| `app/page.jsx`, `src/FhiloLanding.jsx` | Existing public homepage |
| `app/(public)/` | Shared site shell, research, insights, company, AI literacy, connect, policy pages |
| `app/(forms)/`, `src/forms/` | Clerk sign-in/sign-up, multi-step profile and organisation forms |
| `app/(platform)/app/`, `src/platform/` | Authenticated individual home, explore, applications and profile |
| `app/api/`, `src/server/` | Request boundaries, verified Clerk sessions, Supabase REST access |
| `src/lib/validation.js` | Shared allowlists and data validation |
| `src/content/` | Editorial drafts and legal copy, shared publication templates |
| `public/covers/` | Original royal-blue SVG editorial illustrations |
| `src/mcp/`, `app/api/mcp/` | Read-only research MCP and restricted enterprise pilot |
| `supabase/schema.sql` | Reviewable initial PostgreSQL schema, RLS, grants and enterprise search function |
| `supabase/verify-rls.sql` | Transactional isolation checks for a dedicated non-production DB |
| `tests/` | Node regression tests for validation, MCP dispatch and static security boundaries |
| `docs/SECURITY.md` | Threat model, release requirements and operating procedures |

One deployable Next.js application, with clear module and trust boundaries rather than multiple services prematurely. Route groups do not change public URLs. Server-only modules import `server-only`; private endpoints are not imported by client code. The previous catch-all route, browser-local prototype, and unauthenticated paid AI endpoints are removed from the working tree; they remain available in Git history. Existing landing branding, navbar/footer and approved hero image are retained.

## Routes

Public: /, /about, /ai-literacy-fluency, /insights, /insights/[slug], /research, /research/[slug], /connect, /privacy, /terms, /cookies, /acceptable-use, /research-ethics, /accessibility, /security.

Forms: /join → /sign-up, /sign-in, /onboarding and /partner. Existing /waitlist and /organisations URLs redirect to the new funnels. Organisation enquiries are stored privately; a configured HTTPS booking URL appears after a successful enquiry. There is intentionally no enterprise dashboard.

Members: /app, /app/explore, /app/applications, /app/profile. Users must be signed in and complete a profile. Real published opportunities are loaded from Supabase; the empty state is intentional until genuine opportunities exist. No invented salaries, referrals or applicant activity.

Preview only: /preview, /preview/onboarding, /preview/dashboard. The dashboard examples are clearly marked illustrative. These routes are unavailable on production and do not expose real records or allow submissions.

## Clerk and Supabase setup

1. Create or choose a **dedicated fhilo** Supabase project in the correct organisation, using an appropriate region and approved billing. Keep development and production isolated. Do not reuse unrelated project credentials.
2. Create a Clerk application, configure allowed origins and URLs, session settings, sign-in methods and sign-up controls. Configure the native Clerk third-party authentication integration in Supabase. The Clerk signed JWT must be accepted by Supabase and carry the authenticated role; use its string subject (`auth.jwt()->>'sub'`), not Supabase UUID assumptions.
3. Review `supabase/schema.sql` in a non-production database. With Supabase CLI, create a migration using `supabase migration new platform_foundation`, copy the reviewed SQL into that generated file, apply via the usual reviewed migration workflow, run `supabase/verify-rls.sql`, and inspect Supabase advisors. Do not run the bootstrap against a database that already has these tables. The committed SQL is a schema proposal, not a record of an applied migration.
4. Configure server-only SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY. Ordinary member operations use a Clerk session JWT and the publishable key, subject to RLS. The secret is only used in narrow server-side operations for organisation enquiries and the restricted enterprise MCP. No general administrative API exists.
5. Configure Clerk credentials, Cloudflare Turnstile site and server keys, real contact details and a trusted booking URL. Set the correct NEXT_PUBLIC_SITE_URL. Configure Vercel WAF rate limits, provider security settings, and monitoring; complete the data protection checklist.
6. Replace/review the policy drafts with verified legal entity, privacy contact, effective date, lawful bases, retention and transfer details. Implement operational deletion/export and data rights processes. Only then set FHILO_LEGAL_APPROVED and FHILO_ACCEPT_REGISTRATIONS to true in the intended environment. The server checks both gates and a configured contact address. Test sign-up, onboarding, profile privacy, application ownership, invalid requests and signed-out access using two independent accounts.

Clerk's NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and the Turnstile site key are designed to be visible to browsers. They are not privileged secrets. Every secret/service key stays server-side. Do not enable Clerk sign-ups outside the approved age and privacy flow; confirm age eligibility and provider sign-up settings before launch. No claim is made that a software system cannot be breached.

## Content and graphics

Nine drafts by Sami Tahir, Founder / CEO: six insights and three research/field-note publications. Includes the London youth AI literacy hackathon, the November 2026 New York pilot and PAIRS as an unvalidated research agenda. Sources are linked in each article; qualitative observations are distinguished from controlled findings. No participant-identifiable records, images or unsupported learning gains are published. Review founder voice, dates, institution references, citations and permission to use partner names/logos before setting FHILO_CONTENT_APPROVED. Change the publication date to the actual release date. The founder requested the initial collection be made available on production; the publication flag controls the collection independently from member-service launch.

Templates follow a centred headline/date/category, author/share row, narrow reading column and reference list. Listing cards have unique, crisp technical-grid SVG covers created in the repository; they are not copies of the reference site's imagery. The author uses initials until a permitted portrait is provided. Add articles in src/content/articles.js, using unique slugs and a dedicated cover. Rendering uses React text escaping, not arbitrary user HTML. JSON-LD is generated from trusted checked-in article metadata.

## Discovery and crawling

/robots.txt, /sitemap.xml, /rss.xml and /llms.txt are generated from the canonical origin and approved content. Default no-index; set FHILO_PUBLIC_INDEXING only on the actual production domain after content review and crawler checks. Public search bots including OAI-SearchBot and Claude-SearchBot may index public pages when enabled; GPTBot, ClaudeBot and Google-Extended are blocked by the default training preference. robots.txt is not access control or a guarantee that a crawler will obey it. Private routes still require authentication and emit no-store/noindex headers. Do not submit preview URLs to search consoles. Register the production domain in Google Search Console and Bing Webmaster Tools; submit sitemap and verify indexing. llms.txt is optional, not a ranking guarantee.

## MCP

Public endpoint: POST /api/mcp. Stateless JSON-RPC, supports protocol versions 2025-11-25, 2025-06-18 and 2025-03-26; initialize, ping, tools/list, tools/call, notifications. No SSE stream or session persistence. Public tools: search_research, get_research, get_ai_fluency_framework. Only approved publications are returned.

Restricted pilot: POST /api/mcp/enterprise. Disabled until FHILO_ENTERPRISE_MCP_ENABLED=true and FHILO_LEGAL_APPROVED=true; requires a high-entropy bearer token associated with an approved, enabled and unexpired enterprise record. Store SHA-256 token hashes only. Candidate search accepts exactly one predefined skill and returns at most ten opted-in adult profiles: candidate reference, self-reported skills and AI experience. No names, emails, private files, CVs, contact details, inferred sensitive traits, scores or automated hiring decisions. Database RPC atomically limits candidate searches to 20 per enterprise per hour and logs access. Human-reviewed introductions and consent must occur separately. Credentials must be issued and revoked by an authorised administrator; do not copy them into chat or logs. The enterprise pilot is not yet an OAuth 2.1 discovery endpoint or approved ChatGPT/Claude directory integration. Test it with MCP Inspector or a client supporting a custom Authorization header. OAuth, client compatibility, permission scopes, contractual controls and directory review remain launch tasks.

Read-only test (development origin; no token needed):
```bash
curl -sS -X POST http://localhost:3000/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"local-test","version":"1.0"}}}'
```

## Verification and release

`npm test` runs unit and static regression tests; these are not an independent penetration test or real database verification. `npm run build` runs the tests first. Use a preview deployment for future sensitive changes. Before merging: confirm a successful preview build, review desktop/mobile screenshots, run authenticated end-to-end tests with two distinct Clerk users and verify database policies, test candidate opt-in/revocation, audit Vercel and Supabase configuration, scan dependencies and run an independent security review. Apply migrations before releasing routes that use them. Preserve the previous deployment for rollback. Review the checklist in docs/SECURITY.md. 

## Public publishing follow-up — 2 December 2026

The production Vercel configuration enables FHILO_CONTENT_APPROVED and FHILO_PUBLIC_INDEXING and sets NEXT_PUBLIC_SITE_URL to the verified current production origin. The public site includes /opportunities and /support. /llms.txt is a compact publication index; /llms-full.txt contains only published editorial text and is marked noindex to avoid duplicate search content. Public MCP tools now include standard read-only search and fetch with output schemas, structuredContent and canonical citation URLs, following https://developers.openai.com/api/docs/mcp. Existing research tools remain compatible. These tools never query the private database. Search eligibility does not guarantee ranking or citation. Submit the sitemap through the verified domain owner’s Search Console and Bing Webmaster Tools account.

The Supabase project list is still empty for the connected account (only the mayfairmotors organisation is visible). The new fhilo project must be authorised or identified by its non-secret project reference before executing database migrations. Do not create a duplicate database or reuse another project. Clerk remains pending; do not enable registration or enterprise discovery until provider configuration, legal review, and isolation tests pass. No production secrets have been retrieved or committed.

## Domain and infrastructure update — 2 December 2026

- Public canonical origin: https://www.fhilo.io (fhilo.io redirects to www in Vercel).
- Member portal: https://sophia.fhilo.io. The root redirects to /app; member login, onboarding and profile/application APIs are routed to Sophia. Public articles and policies remain on the public origin. The portal disallows crawlers and emits noindex/no-store for member routes. Host routing is not authentication: Clerk sessions and Supabase RLS remain mandatory. Preview deployments remain self-contained for design testing.
- Vercel domain attached; external DNS still needs a Sophia CNAME pointing to the exact target provided in Vercel Domains. Keep existing apex/www records unchanged. Verify HTTPS after DNS resolves.
- Dedicated Supabase project vjldogxxwtboepdcibml in the fhilo organisation: foundation and event-trigger permission hardening migrations applied; rollback-only RLS test passed. Supabase URL, publishable key and correctly named secret key present in production Vercel configuration. No secrets in Git.
- Clerk development instance fitting-hedgehog-5229.clerk.accounts.dev has session claim role=authenticated. Add Clerk as a third-party auth provider in Supabase Auth > Third-party Auth using that domain. Development keys must be paired in the same preview environment; do not enable public signups with development credentials or connect a publicly accessible test app to real member data. For launch, create a production Clerk instance on the owned domain, register the production issuer with Supabase, configure matching live keys, and verify login plus two-user RLS isolation. Registration and enterprise access remain disabled.

## Sophia private member pilot — 2 December 2026

The Sophia member portal is implemented with real database-backed profile creation/editing, opportunity listing/search/category/sort, detail pages, duplicate-safe applications, status history, withdrawal, and account management. The actual production portal remains closed; pilot access is permitted only on Vercel Preview with FHILO_MEMBER_PILOT=true, verified Clerk development authentication and an explicit database invite. The Clerk development instance is restricted/invite-only, and matching development keys are scoped to Preview. No production Clerk credentials are installed. The Supabase URL/publishable key are available to Preview; the privileged secret remains production-only. Preview protection remains enabled.

The database now includes member_invites and member_issuers with RLS. A security-invoker membership RPC returns pilot/live/null for the signed JWT issuer and subject. An invite grants only pilot access. Production issuers are disabled until a verified production Clerk issuer and release approval are configured. Pilot data is isolated by profile access_kind and opportunity audience, discovery is prohibited, and the enterprise query excludes pilot profiles. Application titles are captured at submission and retained when an opportunity closes. Status can be withdrawn only from submitted/reviewing by the owner. The migration history is recorded in Supabase; see supabase/portal-pilot.sql for the additive SQL as applied and corrected.

A synthetic Clerk development account and clearly labelled private test opportunity exist for manual testing. Use synthetic information, never real personal data. The seed is not a real job or paid project. Remove pilot records and revoke development access before live launch. To test in Preview, log in with the approved test account, complete the profile, view the test opportunity, apply, inspect Applications, withdraw, edit profile and sign out. Actual browser sign-in and Clerk-to-Supabase JWT verification must be tested manually; database tests use simulated claims in rollback-only transactions. Public registrations and enterprise discovery remain disabled. Before going live: configure real Clerk production keys and issuer, verify third-party auth, finish legal review, audit sign-up and rate limiting, enable the verified production issuer in member_issuers only after review, and test two independent live test identities with no real personal data. Do not set FHILO_ACCEPT_REGISTRATIONS/FHILO_LEGAL_APPROVED until those requirements are met.

## Sophia agent workspace (MCP)

Public MCP /api/mcp now includes confirmed public events. /events and /app/events share the database-backed event listings. The new member MCP /api/mcp/member uses Clerk OAuth access tokens with exact audience, issuer, subject and scope checks; the enterprise OAuth endpoint /api/mcp/enterprise-oauth uses separate approved organisation membership and scope. The existing enterprise bearer endpoint remains gated and supports matching all specified skills. No user ID, issuer, organisation ID or service credential is accepted from tool arguments. The service-role RPC rechecks profile access, membership and user opt-in; the employer RPC rechecks account, expiry and rate limit. Profiles expose only member-owned fields; candidates expose pseudonymous, self-reported skills/experience, not ranked people or contact information. Pilot profiles/events are never returned by live tools. Agent writes use expiring, single-use, client-bound proposals with revision checks and explicit confirm tools. Hosts must obtain genuine human approval; server confirmation flags cannot prove a person clicked. Profile discoverability, identity credentials and membership cannot be changed from MCP. Revoke all agent access in Sophia Profile.

The UI resource ui://fhilo/workspace.html renders profile details, lists, and before/after changes from structured content. It has no remote network permissions or credential access; clients without UI receive JSON text. Browser/client integration remains unverified. Configure approved Clerk OAuth clients, resource audiences, exact issuer, PKCE and custom scopes fhilo:profile:write, fhilo:applications:write, fhilo:candidates:read (read uses profile). Register both exact endpoints with the production Clerk instance after configuring keys. Resource metadata paths are /.well-known/oauth-protected-resource/api/mcp/member and /.well-known/oauth-protected-resource/api/mcp/enterprise-oauth on their respective hosts. Set FHILO_MCP_OAUTH_ENABLED only after all existing registration/legal gates and live end-to-end checks pass. Production service-role credentials remain production-only; preview member MCP cannot execute privileged actions. No fake public events or enterprise memberships are seeded. The database migration is supabase/agent-workspace.sql. Event administrators publish verified events via Supabase and use status=cancelled to remove listings. Review audit/proposal retention; periodically delete expired consumed proposals and aged audit entries per approved privacy policy. Real OAuth client approval, write confirmation UX, revocation, DCR/CIMD and resource discovery require client testing before release.
