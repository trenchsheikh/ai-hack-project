# Security and launch checklist

## Threat model

Assets: user identity, member profiles, applications, organisation enquiries, research materials, enterprise credentials and access logs. Trust boundaries: browser → Clerk → authenticated Next.js route → Supabase with signed JWT and row policies; anonymous form → Turnstile → narrow privileged server write; enterprise MCP → hashed-token verification and atomic rate limit → minimised, opt-in discovery. Public research is separate from private platform data. No user-entered URL is used to fetch arbitrary network resources.

Implemented safeguards: verified Clerk sessions, same-origin and size-bounded JSON mutation requests, allowlisted input, no-store private responses, role/row grants, ownership checks, private enterprise credentials, candidate consent and minimal fields, disabled registration and enterprise gates, no private data on preview routes, disabled legacy AI spend routes, basic security headers, no arbitrary HTML content, no secrets in repository configuration. Supabase policies are an additional barrier even if a publishable key is known.

Remaining risks: misconfiguration, dependency vulnerabilities, credential theft, abuse of valid accounts, reidentification of pseudonymous records, client XSS, model prompt injection, provider outages, application-layer rate-limit bypass, scraping and data retention. We cannot guarantee immunity from breaches. Security requires operational controls as well as code.

## Before collecting data

- [ ] Confirm legal entity/controller, registered details, contact, effective dates, lawful bases, DPIA for candidate discovery, processor contracts, transfer safeguards and retention schedules.
- [ ] Replace draft privacy/terms copy; set validated contact and approved policy versions. Confirm age eligibility before sign-up; no data from youth programme participants is imported automatically.
- [ ] Create dedicated production and test databases; configure Clerk third-party auth and verify signed token claims. Enable RLS and inspect grants/advisors. Run verify-rls.sql in non-production.
- [ ] Confirm keys are stored only in Vercel encrypted environment configuration; no secrets or private files in the public directory. Rotate any previously exposed credentials. Review access to GitHub/Vercel/Supabase; require MFA and least privilege.
- [ ] Enable Turnstile, rate limits at Vercel WAF, bot protection, audit logging and alerts. Test expired/replayed verification and requests exceeding limits. Configure account and form abuse protections.
- [ ] Implement and test account closure, data deletion/export, consent withdrawal, application status handling, retention jobs and backups. Do not retain private user data in browser storage.
- [ ] Review and commit dependency lockfile, run dependency and secret scanning; test a stricter nonce-based CSP with Clerk and Turnstile. Current CSP provides baseline framing/object protection, not full script allowlisting.
- [ ] Test with two distinct users: signed-out route access, forged IDs, profile reads/writes, cross-user application reads/writes, closed opportunity applications, duplicate submissions, malformed payloads, oversized payloads, origins and account recovery.
- [ ] Verify desktop/mobile and accessibility, including keyboard, focus, contrast, screen readers and reduced motion.
- [ ] Complete independent security review and incident response drill; configure backups, monitoring and incident notification procedures. Do not label this build production-ready solely from successful compilation.

## Enterprise access

- [ ] Contractual purpose limitations, retention and data protection terms, verify organisations and assess recruitment risks; approved personnel only.
- [ ] Issue random 32-byte-or-longer bearer credentials using a secure local generator. Record only their SHA-256 hash with a label, expiry, enabled flag, and minimal access. Transmit credentials through an approved secret channel.
- [ ] Verify missing, malformed, expired and revoked credentials fail; test rate limits under concurrency. Disable enterprise gate until checks pass.
- [ ] Use only predefined skills; do not rank, score or automatically select applicants. Pseudonymous information remains personal data. Recheck consent before human-reviewed introduction, and honour withdrawal and deletion requests. Audit search access and prevent reidentification.
- [ ] Implement standards-compliant OAuth and protected-resource metadata, approved scopes, revocation, client testing and marketplace reviews for broader connector distribution. Bearer pilot is not a public connector approval.
- [ ] Document alerting, key rotation and revocation procedures. Disable the enterprise gate immediately in an incident.

## Publishing

- [ ] Founder review of all articles, underlying citations and date. Verify rights to logos and programme mentions. No invented partnership, endorsement or measured outcomes.
- [ ] Ensure draft publication pages return noindex and are not published on production; approve only reviewed content.
- [ ] Check canonical URLs and sitemap, robots directives, RSS and llms.txt. Search bot access is not permission to expose private records. Use real production domain.
- [ ] Verify backup/rollback, preview build, authenticated end-to-end tests and production monitoring before deployment.
