# Opportunity engine security baseline

- Public web and MCP use the same server-side request shape validation and bounded per-process admission guard. The guard reduces burst amplification; distributed abuse protection still needs a Vercel WAF or a durable distributed rate limiter.
- Keep Atlas IP access restricted. The Vercel Hobby project has no fixed outbound IP; do not add a wildcard IP allowlist. Read-only runtime database credentials are stored as a sensitive production environment variable. Do not expose them to the browser or logs. Direct live Atlas access remains blocked until a restricted network path is configured.
- Keep ingestion credentials separate, narrowly scoped and server-side; never accept a user-supplied fetch URL. Use official allowlisted providers, capped responses, timeouts and provenance checks before publication.
- The site continues using public editorial snapshots; private data must not be added to these snapshots. HSTS, existing no-store and browser security headers protect transport/browser behavior. No security control guarantees immunity from compromise. Full production integration and abuse testing still required.
