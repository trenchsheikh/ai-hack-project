// Node 22+, no credentials or payment required
import assert from "node:assert/strict";
const endpoint = new URL(
  "/api/mcp/wallet",
  process.argv[2] || "https://www.fhilo.io",
);
let id = 0;
async function rpc(method, params = {}, notify = false) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": "2025-11-25",
    },
    redirect: "error",
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: notify ? undefined : ++id,
      method,
      params,
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (notify) {
    assert.equal(res.status, 202);
    return;
  }
  assert.equal(res.status, 200);
  const msg = await res.json();
  assert.equal(msg.id, id);
  assert.ok(msg.result);
  return msg.result;
}
assert.equal(
  (
    await rpc("initialize", {
      protocolVersion: "2025-11-25",
      capabilities: {},
      clientInfo: { name: "wallet-smoke", version: "1" },
    })
  ).serverInfo.name,
  "fhilo-wallet",
);
await rpc("notifications/initialized", {}, true);
const { tools } = await rpc("tools/list");
assert.deepEqual(tools.map((t) => t.name).sort(), [
  "verify_opportunity",
  "wallet_demo",
  "wallet_quote",
  "wallet_sandbox",
  "wallet_status",
]);
const call = (name, args = {}) => rpc("tools/call", { name, arguments: args });
const quote = (await call("wallet_quote")).structuredContent;
assert.equal(quote.price_micros, 5000);
assert.equal((await call("wallet_status")).isError, true);
assert.equal((await call("wallet_sandbox",{scenario:"status"})).isError,true);
for (const scenario of ["success", "retry", "failure"]) {
  const r = (await call("wallet_demo", { scenario })).structuredContent;
  assert.equal(r.provider_calls, 1);
  assert.equal(r.balance_micros, scenario === "failure" ? 1000000 : 995000);
  console.log(scenario, r.state, r.balance_micros);
}
console.log("Wallet MCP passed", quote);
