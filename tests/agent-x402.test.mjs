import test from "node:test";
import assert from "node:assert/strict";
import { pay402 } from "../lib/agent-wallet/x402.mjs";

const payTo = "0x" + "1".repeat(40);
const from = "0x" + "2".repeat(40);
const transaction = "0x" + "f".repeat(64);
const original = process.env.FHILO_X402_PAY_TO;
test.after(() => {
  if (original == null) delete process.env.FHILO_X402_PAY_TO;
  else process.env.FHILO_X402_PAY_TO = original;
});
test.beforeEach(() => {
  process.env.FHILO_X402_PAY_TO = payTo;
});

async function payment(n) {
  const {
    accepts: [accepted],
    resource,
  } = (await pay402()).structuredContent;
  return {
    "x402/payment": {
      x402Version: 2,
      accepted,
      resource,
      payload: {
        authorization: {
          from,
          to: payTo,
          nonce: "0x" + String(n).repeat(64),
          value: "5000",
          validAfter: "0",
          validBefore: String(Math.floor(Date.now() / 1000) + 60),
        },
        signature: "0x" + "b".repeat(130),
      },
    },
  };
}
function fixture(
  t,
  verify = { isValid: true },
  settle = { success: true, transaction, network: "eip155:84532" },
) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const action = url.split("/").pop();
    calls.push(action);
    assert.equal(url, "https://x402.org/facilitator/" + action);
    const body = JSON.parse(init.body);
    assert.equal(body.x402Version, 2);
    assert.deepEqual(body.paymentPayload.accepted, body.paymentRequirements);
    return Response.json(action === "verify" ? verify : settle);
  });
  const run = async () => {
    calls.push("run");
    return { status: "open" };
  };
  return { calls, run };
}

test("missing address fails closed, unpaid challenge quotes exactly 0.005 test USDC", async (t) => {
  const { calls, run } = fixture(t);
  delete process.env.FHILO_X402_PAY_TO;
  assert.equal((await pay402({}, run)).isError, true);
  process.env.FHILO_X402_PAY_TO = payTo;
  const quote = await pay402({}, run);
  assert.equal(quote.isError, true);
  assert.deepEqual(JSON.parse(quote.content[0].text), quote.structuredContent);
  assert.equal(quote.structuredContent.accepts[0].amount, "5000");
  assert.equal(quote.structuredContent.accepts[0].network, "eip155:84532");
  assert.deepEqual(calls, []);
});
test("wrong recipient, amount, chain and expired authorization never reach facilitator", async (t) => {
  const { calls, run } = fixture(t);
  for (const change of [
    (p) => (p.payload.authorization.to = from),
    (p) => (p.payload.authorization.value = "1"),
    (p) => (p.accepted.network = "eip155:8453"),
    (p) => (p.payload.authorization.validBefore = "1"),
  ]) {
    const meta = await payment(1);
    change(meta["x402/payment"]);
    assert.equal((await pay402(meta, run)).isError, true);
  }
  assert.deepEqual(calls, []);
});
test("rejected verification prevents settlement", async (t) => {
  const { calls, run } = fixture(t, { isValid: false });
  assert.equal((await pay402(await payment(2), run)).isError, true);
  assert.deepEqual(calls, ["verify"]);
});
test("unconfirmed settlement stops execution and blocks retries", async (t) => {
  const { calls, run } = fixture(t, undefined, { success: false });
  const meta = await payment(3);
  assert.equal((await pay402(meta, run)).isError, true);
  assert.equal((await pay402(meta, run)).isError, true);
  assert.deepEqual(calls, ["verify", "settle"]);
});
test("mock settlement runs once under concurrency and returns a receipt", async (t) => {
  const { calls, run } = fixture(t);
  const meta = await payment(4);
  const [ok, replay] = await Promise.all([
    pay402(meta, run),
    pay402(meta, run),
  ]);
  assert.equal(ok.structuredContent.status, "open");
  assert.equal(ok._meta["x402/payment-response"].transaction, transaction);
  assert.equal(replay.isError, true);
  assert.equal((await pay402(meta, run)).isError, true);
  assert.deepEqual(calls, ["verify", "settle", "run"]);
});
test("provider failure after settlement reports the receipt without leaking internal errors", async (t) => {
  fixture(t);
  const failure = await pay402(await payment(5), async () => {
    throw new Error("secret");
  });
  assert.equal(failure.isError, true);
  assert.equal(failure._meta["x402/payment-response"].transaction, transaction);
  assert.doesNotMatch(JSON.stringify(failure), /secret/);
});
