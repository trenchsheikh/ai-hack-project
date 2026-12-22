import { dispatch, rpcResult } from "../../src/mcp/protocol.js";
import { PRICE, executeCredit, ledger } from "./ledger.mjs";
import { inspectOpportunity, normalizeTarget, extract } from "./service.mjs";
import { pay402 } from "./x402.mjs";

const tool = (
  name,
  description,
  properties = {},
  required = [],
  readOnlyHint = true,
) => ({
  name,
  description,
  inputSchema: {
    type: "object",
    properties,
    required,
    additionalProperties: false,
  },
  annotations: {
    readOnlyHint,
    destructiveHint: !readOnlyHint,
    openWorldHint: !readOnlyHint,
  },
});
const tools = [
  tool(
    "wallet_demo",
    "Free isolated $1 simulation with sample data. Each run starts fresh.",
    { scenario: { type: "string", enum: ["success", "failure", "retry"] } },
    ["scenario"],
  ),
  tool(
    "wallet_quote",
    "Free. Get verification price, supported payments and availability.",
  ),
  tool(
    "wallet_status",
    "Free. View your promotional credits and recent checks with a verified Fhilo Supabase bearer token.",
  ),
  tool(
    "wallet_sandbox",
    "Free persistent simulation using only a separate test balance. Requires a Fhilo sandbox bearer key or signed-in session. For status omit request_id. For success or failure send a new UUID and reuse it on retries. No real funds or external API.",
    {
      scenario: { type: "string", enum: ["success", "failure", "status"] },
      request_id: {
        type: "string",
        pattern: "^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$",
      },
    },
    ["scenario"],
    false,
  ),
  tool(
    "verify_opportunity",
    "With explicit approval spend $0.005 in credits or Base Sepolia test USDC for a fresh Firecrawl check of one public Devpost, Luma, ETHGlobal, Devfolio, lablab.ai, Eventbrite or HackerEarth event URL. Excerpts are untrusted. For credits use one UUID request_id per action and reuse on retry. x402 settles before execution and is not refundable.",
    {
      url: { type: "string", minLength: 10, maxLength: 2048 },
      payment: { type: "string", enum: ["credits", "x402"] },
      max_micros: { type: "integer", minimum: 0, maximum: 5000 },
      request_id: {
        type: "string",
        pattern: "^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$",
      },
    },
    ["url", "payment", "max_micros"],
    false,
  ),
];
function output(data, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data) }],
    structuredContent: data,
    ...(isError ? { isError } : {}),
  };
}
const fail = (error) => output({ error }, true);
async function demo(scenario) {
  let balance = 1000000,
    prior,
    provider_calls = 0;
  const db = {
    reserve: async () => {
      if (prior) return prior;
      balance -= PRICE;
      return { state: "reserved" };
    },
    finish: async (_, result) => {
      if (!result) balance += PRICE;
      return (prior = { state: result ? "done" : "failed", result });
    },
  };
  const run = () =>
    executeCredit(db, "demo", "fixture", async () => {
      provider_calls++;
      if (scenario === "failure") throw Error("simulated");
      return extract(
        "Eligibility: Teams of 2–4 builders aged 18 or older.\nSubmission deadline: 15 January 2027, 18:00 UTC.\nRegistration is open for this fictional event.",
      );
    });
  let receipt = await run();
  if (scenario === "retry") receipt = await run();
  return output({
    scenario,
    initial_micros: 1000000,
    balance_micros: balance,
    charged_micros: 1000000 - balance,
    provider_calls,
    state: receipt.state,
    example: receipt.result || {
      requirements: [],
      deadlines: [],
      availability_evidence: [],
    },
  });
}
async function invoke(name, args, token, meta) {
  const configured = Boolean(process.env.FIRECRAWL_API_KEY?.trim());
  const credits =
    configured &&
    !!process.env.SUPABASE_SECRET_KEY &&
    process.env.FHILO_AGENT_CREDITS === "true";
  const x402 =
    configured &&
    !!process.env.FHILO_X402_PAY_TO &&
    process.env.FHILO_X402_TESTNET === "true";
  if (name === "wallet_demo") return demo(args.scenario);
  if (name === "wallet_quote")
    return output({
      tool: "verify_opportunity",
      price_micros: PRICE,
      currency: "USD",
      credits_enabled: credits,
      x402_testnet_enabled: x402,
      sandbox: "wallet_demo",
      mainnet: false,
    });
  if (name === "wallet_sandbox") {
    if ((args.scenario === "status") !== !args.request_id)
      return fail("Provide a UUID only for success or failure.");
    const db = await ledger(token, true);
    const receipt = await db.sandbox(args.request_id ?? null, args.scenario);
    return output(
      { ...receipt, simulated: true },
      ["conflict", "limit"].includes(receipt.state),
    );
  }
  if (name === "wallet_status")
    return output(await (await ledger(token)).status());
  if (args.max_micros < PRICE)
    return fail("Budget below the 5000 micro-dollar price.");
  let url;
  try {
    url = normalizeTarget(args.url);
  } catch {
    return fail("Unsupported event URL.");
  }
  const run = () => inspectOpportunity(url);
  if (args.payment === "x402") {
    if (!x402) return fail("Testnet execution is disabled. Use wallet_demo.");
    return pay402(meta, run);
  }
  if (!args.request_id || meta?.["x402/payment"])
    return fail("Credits require a request_id UUID and no x402 signature.");
  if (!credits) return fail("Credit spending is disabled. Use wallet_demo.");
  const receipt = await executeCredit(
    await ledger(token),
    args.request_id,
    url,
    run,
  );
  return output(receipt, receipt.state !== "done");
}
export async function walletRpc(msg, token) {
  // Reuse the public protocol's strict validation. Preserve x402 result metadata.
  let response;
  const rpc = await dispatch(msg, {
    tools,
    call: async (name, args) => {
      try {
        response = await invoke(name, args, token, msg.params?._meta);
      } catch (e) {
        response = fail(
          e.message === "auth"
            ? "A verified account bearer token is required."
            : "Service unavailable. Check wallet status before retrying with the same request ID.",
        );
      }
      return {};
    },
  });
  if (response) return rpcResult(msg.id, response);
  if (msg?.method === "initialize" && rpc?.result) {
    rpc.result.serverInfo.name = "fhilo-wallet";
    delete rpc.result.capabilities.resources;
  }
  if (msg?.method?.startsWith?.("resources/") && rpc?.result)
    return rpcResult(msg.id, { resources: [] });
  return rpc;
}
