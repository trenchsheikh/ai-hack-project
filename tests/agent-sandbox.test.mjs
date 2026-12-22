import test from "node:test";
import assert from "node:assert/strict";
import { walletRpc } from "../lib/agent-wallet/tools.mjs";
import { hostRoute } from "../src/lib/hosts.js";
import { ledger } from "../lib/agent-wallet/ledger.mjs";
test("wallet calls use the same origin as Google sign-in", () => {
  for (const path of ["/api/mcp/wallet", "/api/wallet/connection"]) {
    assert.equal(hostRoute("sophia.fhilo.io", path, "", "POST").kind, "portal");
    assert.equal(
      hostRoute("analytics.fhilo.io", path, "", "POST").kind,
      "deny",
    );
  }
});
test("sandbox keys cannot access credits or issue other keys", async () => {
  const token = "Bearer fh_test_" + "x".repeat(43);
  await assert.rejects(ledger(token), /auth/);
  const rpc = (args, name = "wallet_sandbox") =>
    walletRpc(
      {
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: { name, arguments: args },
      },
      token,
    );
  assert.equal((await rpc({}, "wallet_status")).result.isError, true);
  assert.equal((await rpc({ scenario: "success" })).result.isError, true);
  assert.equal(
    (await rpc({ scenario: "status", user_id: "x" })).error.code,
    -32602,
  );
  assert.equal(
    (await rpc({ scenario: "status", request_id: crypto.randomUUID() })).result
      .isError,
    true,
  );
});
