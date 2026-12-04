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

## Agent-native member platform — December 2026

Sophia now includes events, profile editing, application withdrawal and connection management. Preview onboarding is restricted by the database member_invites and verified Clerk issuer; production requires an approved live issuer and legal launch gates. Public registration remains closed. The existing invite-only pilot opportunity must never appear in public or enterprise discovery. Public events are real database records only; publish via the trusted admin database workflow, never fabricate listings.

Public MCP: /api/mcp with find_events plus research tools. Member MCP: https://sophia.fhilo.io/api/mcp/member. Approved live members can generate expiring 30-day bearer credentials, select read-only or read/edit, and revoke connections at /app/connections. Only hashes are stored. The member connector can read a user's profile/applications, search events/opportunities, preview and update allowlisted profile fields. Never accept a caller-supplied user identifier; never allow changes to consent, identity/security or access tier through MCP. Mutation requires explicit user confirmation in the client; the confirmation string alone is not independent proof of consent. Read/write token scope and database constraints are enforced. The restricted pilot requires a client that supports custom Authorization headers; normal ChatGPT/Claude account linking requires Clerk OAuth protected-resource metadata, audience validation, consent and real client testing. Do not paste tokens into ordinary chats. Do not enable FHILO_MEMBER_MCP_ENABLED or FHILO_ENTERPRISE_MCP_ENABLED until legal/security review, expiry/revocation tests, account deletion and client validation pass. Development/pilot accounts cannot create live connector credentials. No autonomous messaging, application submission or hiring decisions are enabled.

MCP Apps resource ui://fhilo/result-cards.html supplies basic safe, text-rendered profile, event, opportunity, application and candidate cards; non-UI clients receive structured/text results. This is an implementation scaffold, not a verified ChatGPT rendering. Enterprise discovery remains opt-in and limited to self-reported predefined skills and pseudonymous references. Human review is required for introductions. New migrations member-agents.sql and member-agent-isolation.sql were applied to the dedicated database; they depend on the existing invite-only access_kind/audience schema. Do not rerun applied migrations.

Enterprise multi-skill discovery: search_candidates requires one to four job-relevant allowlisted skills and returns at most ten consenting live adult profiles matching every skill, without ranking. It shares the existing 20 searches/hour enterprise quota, expiry and audit log. Applied enterprise-match.sql. Do not enable until enterprise launch requirements are met.

## Network workflows

The homepage now introduces the agent-native network after Company. /app/network offers private agent profiles, intentions, capability evidence, saved opportunity alerts, on-demand matching and a consent-based introduction inbox. All records are private; evidence remains self-reported. Opportunities have explicit required_skills; administrators must populate these for meaningful matches. Research studies use the existing opportunity application flow. Saved alerts now create persistent, owner-only in-app notifications when matching opportunities are published or a saved alert is created/edited. Members can mark them read. Scheduled email/push delivery is not implemented. No automated hiring, messaging, team selection or external disclosure. Enterprise find_team_candidates returns complementary unranked skill matches, and request_introduction creates one pending request per enterprise/member, with member acceptance and human-reviewed follow-up. The enterprise needs verified identity and separate contractual approval. Member tools list/create/edit/remove network records, find research studies, match opportunities and respond to introductions, requiring edit scope and explicit confirmation. The tool confirmation field is not independent proof of human consent; client review is required. Existing connection permissions expanded; no existing agent credentials were present at migration. New migrations network.sql and network-workflows.sql applied. Production OAuth/client validation, legal review, consent/retention operations, real event and project supply, and authenticated browser tests remain release gates. Do not advertise draft features as live. Review all private data processing and update approved legal notices before enabling.

Organisation agents can submit proposed opportunity briefs for staff review via propose_opportunity and track their own proposals with list_my_briefs. Publishing requires a trusted administrator; no organisation agent can publish directly. New migration network-alerts-briefs.sql applied. Private trigger functions generate audience-isolated alerts, with RLS on notification rows. The additional agent actions require existing read/edit scopes and launch gates. Policies must be reviewed before release.

### Staff review workflow

Enterprise briefs and introduction statuses are available through the enterprise connector, scoped to the authorised organisation. A trusted database administrator may review a pending brief using public.review_enterprise_brief(id, 'approved' or 'declined') after verifying the organisation, funding, eligibility, compensation, safety, and legal terms. Approval atomically creates a published live opportunity and generates matching member alerts. No approval is accessible to ordinary members or enterprise MCP clients. Review is currently a staff database workflow, not an admin UI; do not run approval on test or unverified briefs. Accepted introductions still require a separate human review and permission before any contact information is shared. Migration network-review.sql applied.

## Sophia design review

The production Sophia root redirects to /app. If production Clerk credentials are not configured, /app redirects to /demo, a clearly labelled interactive sandbox that uses shared platform components and illustrative opportunity cards. All demo edits are in React state only, reset on reload, do not invoke authenticated APIs, and never access Supabase or issue credentials. Real member access and launch gates are unchanged. The private authenticated pilot remains on the protected preview deployment. When production Clerk is configured, /app follows normal verified sign-in and member access checks. /demo is excluded from indexing by host routing and metadata. Editorial covers now use explicit auto height and a wide aspect ratio; automatic focus on initial onboarding load removed while input keyboard focus stays visible.

## Search and link previews

`src/lib/metadata.js` centralises page-specific titles, descriptions, canonical URLs, Open Graph and X/Twitter cards. Publications have individual editorial summaries; `/share-image?page=...` generates branded 1200x630 PNG previews from public metadata only. Sophia pages use generic, non-personal descriptions and remain noindex. Link previews are controlled by each receiving service and may be cached. No registration or data-access settings changed.

### Sophia visual system

The shared workspace stylesheet src/platform/platform.css follows the landing page's Inter typography, white canvas, neutral borders and compact action buttons. All member pages and the interactive demo use the same monochrome sidebar, tabs, secondary actions, forms, empty states and record cards. Royal blue is reserved for primary actions. Styles are scoped to .site-platform; the public landing page, editorial layouts and authentication/data boundaries are unchanged.

## fhilo Intelligence (UK and United States)

Public discovery at /discover, /discover/[kind] and /discover/item/[id]; Sophia at /app/discover and in the interactive demo. Eight categories, shared neutral design, bounded search, regional filters and pagination. All external listings are distinct from fhilo's own commissioned work; no automatic applications or funding claims. Source URLs, region, dates, attributes, first/last capture and status are stored. The four catalogue tables separate source registry, runs, current items and per-run snapshots of normalized source facts. Historical snapshots and failed runs are restricted to trusted staff; no member data is captured by feed jobs. Private member saves and contributions use owner RLS, separate from public records; submissions require review and are never automatically fetched or published. All user/agent writes remain gated by existing authentication and permissions. 

Daily Vercel Cron at 06:15 UTC calls /api/cron/intelligence with CRON_SECRET. Fixed endpoints: OpenRouter public model API, Grants.gov search2, Anthropic and Scale AI public Greenhouse job boards, Ollama and LangChain GitHub releases. No new paid API account. Feed timeouts, size limits, fixed URLs, no redirects, deduplication, source-level capture and failure logs; missing records retire only after a successful nonempty complete capture. Models, jobs, grants and releases disappear after 7 days without successful recapture, events after 35 days or end date. This is initial coverage, not all events or all AI tools. MLH events and Innovate UK grant, official tools and resources, and proposed workflow guides are editorial seed records. Dates and eligibility need verification; workflow guides are not independently tested. Add source-specific feed adapters only after checking terms and response shape; UKRI RSS and organiser calendars are candidates. Current automatic feeds do not continuously refresh editorial records. Reuse only factual listing metadata and link to originals; no wholesale copied articles or job descriptions. The data archive stores normalized captured facts, not unrestricted raw source payloads. Retention/capacity and licensing need review as volume grows.

Public MCP tools: search_discoveries, find_hackathons, find_ai_events, find_paid_opportunities, find_funding, find_ai_tools, compare_ai_models, find_workflows, find_resources, get_recent_releases, get_discovery. Standard search/fetch include catalogue references; in-chat results use existing resource. Member MCP: list/save/remove saved discoveries, submit discovery and list submissions. No OAuth/client launch gate changed. The internal staff dashboard is intentionally deferred; run history, snapshots and contribution status support it later. Search indexing follows existing production settings; item detail pages are noindex to avoid thin duplicate pages while category pages are indexable. No secret keys in repo.

### Intelligence performance and richer catalogue

The server loads a public, RLS-filtered first page per category in one intelligence_home RPC, cached for 5 minutes. Sophia renders those results on arrival and retains visited search pages in memory. Public searches are cached for 2 minutes. Private member reads are not shared-cached. External feeds do not run on user page loads. Model details include provider, date, context, max output, modalities, tool/structured output support, cache prices and pricing tier notices, where provided. Newest models and releases ordered by provider timestamps. Local monochrome provider assets with neutral icon fallbacks. Source-level leases, ETag conditional requests and Retry-After/reset cooldowns avoid duplicate requests and excessive polling. Rate limits are not guaranteed absent. Daily cron retained to respect Vercel plan limits. Sources expanded to 12 API adapters, with additional editorial entries; verify each endpoint via recorded first-run results. All historical snapshots retained. 

<!-- Production configuration refresh: 2026-12-04 -->
