// Node 22+. To sign, copy this script into a temporary directory and install
// npm install --ignore-scripts @x402/core@2.35.0 @x402/evm@2.35.0 viem@2
// node smoke-agent-x402.mjs https://www.fhilo.io https://lu.ma/event-slug
// Add --pay only with FHILO_X402_PAY_TO + FHILO_TEST_PRIVATE_KEY (testnet-only
// key, funded with Base Sepolia USDC). This consumes 0.005 test USDC and may
// invoke a billable provider. The private key stays local. No automatic retry.
import assert from "node:assert/strict";
const [, , origin, url, mode] = process.argv;
assert(
  origin && url && (!mode || mode === "--pay"),
  "Expected origin, event URL and optional --pay",
);
const endpoint = new URL("/api/mcp/wallet", origin);
assert(
  endpoint.protocol === "https:" ||
    (endpoint.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(endpoint.hostname)),
);
assert(!endpoint.username && !endpoint.password);
let version = "2025-11-25",
  id = 0;
async function rpc(method, params, notify = false) {
  const req = {
    jsonrpc: "2.0",
    ...(notify ? {} : { id: ++id }),
    method,
    params,
  };
  const response = await fetch(endpoint, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(90000),
    headers: {
      "Content-Type": "application/json",
      "MCP-Protocol-Version": version,
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify(req),
  });
  assert(response.ok, "MCP HTTP " + response.status);
  if (notify) return;
  const data = await response.json();
  assert(data.id === req.id && data.result, "MCP request failed");
  return data.result;
}
const init = await rpc("initialize", {
  protocolVersion: version,
  capabilities: {},
  clientInfo: { name: "fhilo-x402-smoke", version: "1" },
});
version = init.protocolVersion;
await rpc("notifications/initialized", {}, true);
const request = {
  name: "verify_opportunity",
  arguments: { url, payment: "x402", max_micros: 5000 },
};
const quote = await rpc("tools/call", request);
const challenge = quote.structuredContent ?? JSON.parse(quote.content[0].text);
assert(
  quote.isError &&
    challenge.x402Version === 2 &&
    challenge.accepts?.length === 1,
  "Expected x402 v2 challenge",
);
assert.equal(challenge.resource.url, "mcp://tool/verify_opportunity");
const r = challenge.accepts[0];
assert.deepEqual(r, {
  scheme: "exact",
  network: "eip155:84532",
  amount: "5000",
  asset: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
  payTo: r.payTo,
  maxTimeoutSeconds: 60,
  extra: { name: "USDC", version: "2" },
});
assert(/^0x[0-9a-f]{40}$/i.test(r.payTo) && !/^0x0+$/i.test(r.payTo));
console.log("Confirmed 0.005 test USDC offer on Base Sepolia to", r.payTo);
if (mode === "--pay") {
  assert(
    r.payTo.toLowerCase() ===
      process.env.FHILO_X402_PAY_TO?.trim().toLowerCase(),
    "Recipient mismatch",
  );
  const key = process.env.FHILO_TEST_PRIVATE_KEY;
  assert(/^0x[0-9a-f]{64}$/i.test(key ?? ""), "Missing local test key");
  const { privateKeyToAccount } = await import("viem/accounts");
  const { x402Client } = await import("@x402/core/client");
  const { ExactEvmScheme } = await import("@x402/evm/exact/client");
  const wallet = privateKeyToAccount(key);
  const client = new x402Client().register(
    r.network,
    new ExactEvmScheme(wallet),
  );
  const signed = await client.createPaymentPayload({
    x402Version: 2,
    accepts: [r],
    resource: { url: challenge.resource.url },
  });
  const result = await rpc("tools/call", {
    ...request,
    _meta: { "x402/payment": signed },
  });
  const receipt = result._meta?.["x402/payment-response"];
  if (receipt?.transaction) console.log("Transaction", receipt.transaction);
  assert(
    receipt?.success &&
      receipt.network === r.network &&
      receipt.payer?.toLowerCase() === wallet.address.toLowerCase() &&
      /^0x[0-9a-f]{64}$/i.test(receipt.transaction) &&
      receipt.amount === r.amount,
    "No confirmed receipt. Check wallet before retrying.",
  );
  assert(
    !result.isError && result.structuredContent,
    "Settled but service failed. Do not retry automatically.",
  );
  console.log("Received service result and payment receipt.");
}
