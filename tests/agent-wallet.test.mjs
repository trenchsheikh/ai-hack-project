import test from "node:test";
import assert from "node:assert/strict";
import { walletRpc } from "../lib/agent-wallet/tools.mjs";
const call = async (name, args = {}, token) =>
  await walletRpc(
    {
      id: 1,
      jsonrpc: "2.0",
      method: "tools/call",
      params: { name, arguments: args },
    },
    token,
  );
test("sandbox uses one provider execution and refunds failures", async () => {
  for (const scenario of ["success", "retry", "failure"]) {
    const {
      result: { structuredContent: r },
    } = await call("wallet_demo", { scenario });
    assert.equal(r.provider_calls, 1);
    assert.equal(r.balance_micros, scenario === "failure" ? 1000000 : 995000);
  }
});
test("rejects anonymous, forged identities and low spending limits", async () => {
  assert.equal((await call("wallet_status")).result.isError, true);
  assert.equal(
    (await call("wallet_status", { user_id: "x" })).error.code,
    -32602,
  );
  assert.match(
    (
      await call("verify_opportunity", {
        payment: "credits",
        max_micros: 1,
        url: "https://demo.devpost.com/",
      })
    ).result.structuredContent.error,
    /Budget/,
  );
});
test("verified identity, reservation, external provider, completion and replay", async (t) => {
  const env = {
    SUPABASE_URL: "https://db.invalid",
    SUPABASE_SECRET_KEY: "sb_secret_mock",
    SUPABASE_PUBLISHABLE_KEY: "sb_publishable_mock",
    FHILO_AGENT_CREDITS: "true",
    FIRECRAWL_API_KEY: "mock",
  };
  for (const [k, v] of Object.entries(env)) {
    const original = process.env[k];
    process.env[k] = v;
    t.after(() => {
      if (original === undefined) delete process.env[k];
      else process.env[k] = original;
    });
  }
  const id = crypto.randomUUID(),
    token = "Bearer usertoken";
  let hits = 0,
    done;
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const u = new URL(input);
    if (u.hostname === "api.firecrawl.dev") {
      hits++;
      assert.equal(init.headers.Authorization, "Bearer mock");
      return Response.json({
        success: true,
        data: {
          metadata: { statusCode: 200, url: "https://demo.devpost.com/" },
          markdown: "Registration is open.",
        },
      });
    }
    if (u.pathname === "/auth/v1/user") {
      assert.equal(init.headers.Authorization, token);
      return Response.json({ id, email_confirmed_at: "2026-01-01" });
    }
    assert.equal(init.headers.apikey, env.SUPABASE_SECRET_KEY);
    assert.equal(init.headers.Authorization, undefined);
    const args = JSON.parse(init.body);
    assert.equal(args.p_user, id);
    if (u.pathname.endsWith("wallet_reserve"))
      return Response.json(done || { state: "reserved" });
    assert.ok(args.p_result.availability_evidence.length);
    done = { state: "done", result: args.p_result, balance_micros: 995000 };
    return Response.json(done);
  });
  const args = {
    payment: "credits",
    url: "https://demo.devpost.com/",
    max_micros: 5000,
    request_id: crypto.randomUUID(),
  };
  const run = async () =>
    (await call("verify_opportunity", args, token)).result.structuredContent;
  assert.equal((await run()).state, "done");
  assert.equal((await run()).replayed, true);
  assert.equal(hits, 1);
});
