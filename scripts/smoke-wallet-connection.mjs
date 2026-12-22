// Run with Node 22+. Reads a sandbox key from a local environment variable only.
import assert from "node:assert/strict";
const key = process.env.FHILO_SANDBOX_KEY?.replace(
  /^Authorization: Bearer /i,
  "",
).trim();
assert(
  /^fh_test_[\w-]{43}$/.test(key || ""),
  "Set FHILO_SANDBOX_KEY locally to a sandbox key or copied header.",
);
let id = 0;
async function rpc(method, params, notification = false) {
  const res = await fetch("https://www.fhilo.io/api/mcp/wallet", {
    method: "POST",
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      Authorization: "Bearer " + key,
      "MCP-Protocol-Version": "2025-11-25",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: notification ? undefined : ++id,
      method,
      params,
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (notification) return assert.equal(res.status, 202);
  assert.equal(res.status, 200);
  const msg = await res.json();
  assert.equal(msg.id, id);
  assert(
    msg.result && !msg.result.isError,
    "Wallet request failed. Check sandbox key and expiry.",
  );
  return msg.result;
}
await rpc("initialize", {
  clientInfo: { name: "wallet-client", version: "1" },
  capabilities: {},
  protocolVersion: "2025-11-25",
});
await rpc("notifications/initialized", {}, true);
const call = async (args) =>
  (await rpc("tools/call", { name: "wallet_sandbox", arguments: args }))
    .structuredContent;
const status = await call({ scenario: "status" });
console.log("Test balance", status.balance_micros / 1000000);
if (process.argv.includes("--simulate")) {
  const args = { scenario: "success", request_id: crypto.randomUUID() };
  const first = await call(args);
  assert.equal(first.state, "done", "No test balance available.");
  const second = await call(args);
  assert.equal(first.charged_micros, 5000);
  assert.equal(second.charged_micros, 0);
  assert.equal(second.replayed, true);
  console.log(
    "Simulated one check and replayed it. Test balance",
    second.balance_micros / 1000000,
  );
}
