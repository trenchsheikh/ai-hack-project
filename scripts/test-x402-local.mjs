// From the project root, with Node 22+:
// dir=$(mktemp -d) && cp scripts/test-x402-local.mjs "$dir/" && npm install --prefix "$dir" --ignore-scripts @x402/core@2.35.0 @x402/evm@2.35.0 viem@2.58.15 && node "$dir/test-x402-local.mjs"
// All fetch calls are intercepted. No RPC, hosted facilitator, funds or API key needed.
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { x402Client } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { verifyTypedData } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

const { walletRpc } = await import(pathToFileURL(resolve("lib/agent-wallet/tools.mjs")));
const payer = privateKeyToAccount(generatePrivateKey());
const payTo = privateKeyToAccount(generatePrivateKey()).address;
const network = "eip155:84532";
const asset = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
const eventUrl = "https://lu.ma/demo-event";
const transaction = "0x" + "a".repeat(64); // local fixture only
process.env.FHILO_X402_TESTNET = "true";
process.env.FHILO_X402_PAY_TO = payTo;
process.env.FIRECRAWL_API_KEY = "local-fixture-only";

const calls = [];
const spent = new Set();
globalThis.fetch = async (endpoint, init) => {
  const body = JSON.parse(init.body);
  if (endpoint === "https://api.firecrawl.dev/v2/scrape") {
    calls.push("service");
    assert.equal(body.url, eventUrl);
    return Response.json({
      success: true,
      data: {
        metadata: { statusCode: 200, url: eventUrl },
        markdown: "Registration is open for this fictional event.\nEligibility: Teams of two.",
      },
    });
  }
  assert(["https://x402.org/facilitator/verify", "https://x402.org/facilitator/settle"].includes(endpoint));
  const { authorization: message, signature } = body.paymentPayload.payload;
  const valid = await verifyTypedData({
    address: payer.address,
    domain: { name: "USDC", version: "2", chainId: 84532, verifyingContract: asset },
    types: {
      TransferWithAuthorization: [
        { name: "from", type: "address" },
        { name: "to", type: "address" },
        { name: "value", type: "uint256" },
        { name: "validAfter", type: "uint256" },
        { name: "validBefore", type: "uint256" },
        { name: "nonce", type: "bytes32" },
      ],
    },
    primaryType: "TransferWithAuthorization",
    message,
    signature,
  });
  assert.equal(message.from, payer.address);
  assert.equal(message.to, payTo);
  assert.equal(message.value, "5000");
  if (endpoint.endsWith("/verify")) {
    calls.push(valid ? "valid" : "invalid");
    return Response.json({ isValid: valid, payer: payer.address });
  }
  assert(valid && !spent.has(message.nonce));
  spent.add(message.nonce);
  calls.push("settle");
  return Response.json({ success: true, transaction, payer: payer.address, network, amount: "5000" });
};

let id = 0;
async function call(payment) {
  const response = await walletRpc({
    jsonrpc: "2.0", id: ++id, method: "tools/call",
    params: {
      name: "verify_opportunity",
      arguments: { payment: "x402", max_micros: 5000, url: eventUrl },
      ...(payment && { _meta: { "x402/payment": payment } }),
    },
  });
  assert.equal(response.id, id);
  assert(!response.error, response.error?.message);
  return response.result;
}

const quote = await call();
assert(quote.isError);
const challenge = quote.structuredContent;
assert.equal(challenge.x402Version, 2);
assert.equal(challenge.accepts.length, 1);
const offer = challenge.accepts[0];
assert.equal(offer.asset, asset);
assert.equal(offer.network, network);
assert.equal(offer.amount, "5000");
assert.equal(offer.payTo, payTo);
assert.deepEqual(calls, []);
const client = new x402Client().register(network, new ExactEvmScheme(payer));
const signed = await client.createPaymentPayload(challenge);
const tampered = structuredClone(signed);
const auth = tampered.payload.authorization;
auth.validBefore = String(Number(auth.validBefore) - 1);
assert((await call(tampered)).isError);
assert.deepEqual(calls, ["invalid"]);

const result = await call(signed);
assert(!result.isError, result.structuredContent.error);
assert.match(result.structuredContent.availability_evidence[0], /Registration is open/);
const receipt = result._meta["x402/payment-response"];
assert.deepEqual(receipt, { success: true, payer: payer.address, amount: "5000", network, transaction });
const replay = await call(signed);
assert(replay.isError);
assert.match(replay.structuredContent.error, /already submitted/);
assert.deepEqual(calls, ["invalid", "valid", "settle", "service"]);
console.log("Passed local MCP x402 challenge, SDK signing, EIP-712 verification, tamper and replay rejection. One simulated settlement and one fixture lookup. No funds moved.");
