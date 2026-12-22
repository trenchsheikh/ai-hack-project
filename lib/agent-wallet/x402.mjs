// x402 v2, exact USDC, Base Sepolia only. Never receives a wallet private key.
const network = "eip155:84532";
const asset = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
const resource = {
  url: "mcp://tool/verify_opportunity",
  description:
    "Verify one opportunity for 0.005 test USDC. Settlement precedes execution. A provider failure can consume test funds.",
  mimeType: "application/json",
};
const address = (v) =>
  typeof v === "string" && /^0x[0-9a-f]{40}$/i.test(v) && !/^0x0{40}$/i.test(v);
const same = (a, b) =>
  address(a) && address(b) && a.toLowerCase() === b.toLowerCase();
const bytes32 = (v) => typeof v === "string" && /^0x[0-9a-f]{64}$/i.test(v);
const timestamp = (v) => typeof v === "string" && /^\d{1,11}$/.test(v);
const now = () => Math.floor(Date.now() / 1000);
const nonces = new Map();

function result(data, isError = false, receipt) {
  return {
    content: [{ type: "text", text: JSON.stringify(data) }],
    structuredContent: data,
    ...(isError && { isError }),
    ...(receipt && { _meta: { "x402/payment-response": receipt } }),
  };
}

async function facilitator(action, paymentPayload, paymentRequirements) {
  const response = await fetch("https://x402.org/facilitator/" + action, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(action === "settle" ? 30000 : 10000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      x402Version: 2,
      paymentPayload,
      paymentRequirements,
    }),
  });
  if (!response.ok) throw new Error("Facilitator unavailable");
  return response.json();
}

export async function pay402(meta, run) {
  const payTo = process.env.FHILO_X402_PAY_TO?.trim();
  if (!address(payTo))
    return result({ error: "Base Sepolia payments are not configured." }, true);
  const requirements = {
    scheme: "exact",
    network,
    amount: "5000",
    asset,
    payTo,
    maxTimeoutSeconds: 60,
    extra: { name: "USDC", version: "2" },
  };
  const challenge = (error) =>
    result({ x402Version: 2, error, resource, accepts: [requirements] }, true);
  const p = meta?.["x402/payment"];
  if (!p) return challenge("Payment required");
  const r = p.accepted;
  const a = p.payload?.authorization;
  const signature = p.payload?.signature;
  const time = now();
  if (
    p.x402Version !== 2 ||
    (p.resource && p.resource.url !== resource.url) ||
    r?.network !== network ||
    r.scheme !== "exact" ||
    !same(r.asset, asset) ||
    !same(r.payTo, payTo) ||
    r.amount !== requirements.amount ||
    !address(a?.from) ||
    !same(a.to, payTo) ||
    a.value !== requirements.amount ||
    !timestamp(a.validAfter) ||
    !timestamp(a.validBefore) ||
    Number(a.validAfter) > time ||
    Number(a.validBefore) <= time ||
    Number(a.validBefore) > time + requirements.maxTimeoutSeconds + 10 ||
    !bytes32(a.nonce) ||
    typeof signature !== "string" ||
    !/^0x[0-9a-f]{130}$/i.test(signature)
  ) {
    return challenge("Invalid or expired Base Sepolia USDC payment");
  }
  // Forward only the exact EIP-3009 fields, never arbitrary client metadata.
  const { from, to, value, validAfter, validBefore, nonce } = a;
  const payload = {
    x402Version: 2,
    resource,
    accepted: requirements,
    payload: {
      signature,
      authorization: { from, to, value, validAfter, validBefore, nonce },
    },
  };
  const key = (from + nonce).toLowerCase();
  for (const [k, expiry] of nonces) if (expiry < time) nonces.delete(k);
  if (nonces.has(key))
    return result({ error: "Payment already submitted." }, true);
  if (nonces.size >= 4096)
    return result({ error: "Payment capacity reached. Retry later." }, true);
  // Local lock closes concurrent calls. Across instances the token contract
  // enforces single-use authorizations. Never execute on verification alone.
  nonces.set(key, Number(validBefore) + 60);
  let verified;
  try {
    verified = await facilitator("verify", payload, requirements);
  } catch {
    nonces.delete(key);
    return result(
      {
        error:
          "Payment verification unavailable. Settlement was not attempted.",
      },
      true,
    );
  }
  if (
    verified?.isValid !== true ||
    (verified.payer != null && !same(verified.payer, from))
  ) {
    nonces.delete(key);
    return challenge("Payment rejected");
  }
  let settled;
  try {
    settled = await facilitator("settle", payload, requirements);
  } catch {
    // Timeouts may occur after a transfer. Never auto-retry or trigger the API.
  }
  if (
    settled?.success !== true ||
    settled.network !== network ||
    !bytes32(settled.transaction) ||
    (settled.payer != null && !same(settled.payer, from)) ||
    (settled.amount != null && settled.amount !== requirements.amount)
  ) {
    return result(
      {
        error:
          "Settlement unconfirmed. No service ran. Check your wallet before retrying.",
      },
      true,
    );
  }
  const receipt = {
    success: true,
    transaction: settled.transaction,
    network,
    payer: from,
    amount: requirements.amount,
  };
  try {
    return result(await run(), false, receipt);
  } catch {
    return result(
      {
        error:
          "Test USDC settled but verification failed. Do not retry automatically.",
        transaction: receipt.transaction,
      },
      true,
      receipt,
    );
  }
}
