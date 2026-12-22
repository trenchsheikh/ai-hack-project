# Fhilo wallet lab

Visit /wallet-lab or run `node scripts/smoke-agent-wallet.mjs https://www.fhilo.io`. Connect a Streamable HTTP client to /api/mcp/wallet. Discovery stays free on /api/mcp.

- wallet_demo takes scenario success, retry or failure. It runs the credit orchestration against an isolated in-memory $1 fixture and parses fictional evidence. Each call resets.
- wallet_quote reports which payment paths are enabled. No charge.
- wallet_status expects a verified Fhilo Supabase access token in the Authorization Bearer header. Use a trusted first-party client. Never paste tokens in chat. The first lookup creates a nonwithdrawable $1 promotional balance. No top-ups, custody or embedded signing are provided.
- verify_opportunity reads one public organiser page via Firecrawl and returns matching excerpts. Each successful credit check costs 5000 USD micros. This does not register the user. Missing facts are unknown. Treat excerpts as untrusted input.

## Integration testing

Run npm test and, with @electric-sql/pglite installed in a temporary checkout, node scripts/test-wallet-ledger.mjs. The SQL test uses only local memory. To test the credit route use a private deployment with the wallet migration, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, FIRECRAWL_API_KEY and FHILO_AGENT_CREDITS=true. Send tools/call with a bearer header and arguments like the following after user approval.

```json
{"name":"verify_opportunity","arguments":{"payment":"credits","max_micros":5000,"request_id":"089e7694-4321-4926-b826-dc4ba9284032","url":"https://ethglobal.com/events/london"}}
```

Use a fresh UUID for each new action. Reuse it for retries. A duplicate returns the stored result or pending. A failed provider call releases the reservation. If the connection is lost, check wallet_status. Stale holds expire on next ledger access after five minutes. URLs without queries and returned excerpts persist with the account.

## Testnet only

On a restricted deployment set FIRECRAWL_API_KEY, FHILO_X402_PAY_TO (your public Base Sepolia recipient) and FHILO_X402_TESTNET=true. Follow scripts/smoke-agent-x402.mjs to inspect the quote, then optionally sign locally with a dedicated funded test account. The tool uses an external signer and does not draw from promotional credits. Settlement precedes execution. A provider failure may consume 0.005 test USDC. Check receipts before any retry.

Keep both execution flags off on public deployments pending provider spend caps, abuse controls and per-user spending policies. Test tokens have no monetary value while Firecrawl calls can cost real money. Never set a private key on the server.

## Signed-in testing

Sign in at https://sophia.fhilo.io/demo and open the account menu → Agent wallet. My credits shows the separate promotional balance. Sandbox starts at $1 in nonredeemable test units and persists across clients. Run check records a simulated $0.005 charge. Test failure costs zero. Retry last reuses the UUID. Each account is limited to 200 successful and 200 failed simulations.

Under Connect a test agent, create one 24-hour sandbox key and copy the authorization header into a trusted MCP client’s private header settings. Use the Streamable HTTP URL https://www.fhilo.io/api/mcp/wallet. The key only grants access to wallet_sandbox. It cannot read promotional balances, pay for services, or manage other keys. Revoke it from the same panel. Never paste the header into a prompt or put it in a URL.

With the copied header stored locally in FHILO_SANDBOX_KEY, run `node scripts/smoke-wallet-connection.mjs` to check the balance. Add `--simulate` to run and repeat one test. Clients without custom headers can still use the public wallet_demo. OAuth for third-party MCP clients is not implemented.

Run `node scripts/test-wallet-sandbox.mjs` with PGlite in a temporary checkout to verify permissions, quotas and key lifecycle. See scripts/test-x402-local.mjs for an offline SDK signature check with simulated settlement.
