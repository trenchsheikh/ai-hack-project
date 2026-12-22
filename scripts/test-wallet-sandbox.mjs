import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import fs from "node:fs";
const db = new PGlite(),
  uid = crypto.randomUUID(),
  uid2 = crypto.randomUUID(),
  key = crypto.randomUUID();
const scalar = async (q) =>
  (await db.query("select " + q + " as val")).rows[0].val;
await db.exec(
  `create role authenticated; create role anon; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); insert into auth.users values ('${uid}'),('${uid2}'); create function auth.uid() returns uuid language sql as $$select current_setting('app.uid',true)::uuid$$; `,
);
await db.exec(
  fs.readFileSync(
    "supabase/migrations/20261222194000_agent_wallet.sql",
    "utf8",
  ),
);
await db.exec(
  fs.readFileSync(
    "supabase/migrations/20261222203000_wallet_sandbox.sql",
    "utf8",
  ),
);
const call = async (s = "status", k = null, user = uid) =>
  (await db.query("select wallet_sandbox($1,$2,$3) as val", [user, k, s]))
    .rows[0].val;
for (const role of ["anon", "authenticated"]) {
  await db.exec("set role " + role);
  await assert.rejects(call(), /permission denied/);
  await assert.rejects(
    db.query("select * from fhilo_wallet_sandbox.accounts"),
    /permission denied/,
  );
}
await db.exec("set role service_role");
assert.equal((await call()).balance_micros, 1000000);
await assert.rejects(call("success"), /Invalid sandbox request/);
const first = await call("success", key);
assert.equal(first.balance_micros, 995000);
assert.equal(first.charged_micros, 5000);
assert.deepEqual(await call("success", key), {
  ...first,
  charged_micros: 0,
  replayed: true,
});
assert.equal((await call("failure", key)).state, "conflict");
assert.equal(
  (await call("failure", crypto.randomUUID())).balance_micros,
  995000,
);
assert.equal((await call("status", null, uid2)).activity.length, 0);
assert.equal((await call("success", key, uid2)).charged_micros, 5000);
for (let i = 1; i < 200; i++)
  assert.equal((await call("success", crypto.randomUUID())).state, "done");
assert.equal(
  (await call("success", crypto.randomUUID())).state,
  "insufficient",
);
assert.equal((await call()).balance_micros, 0);
await db.exec(`set role authenticated; set app.uid='${uid}'`);
assert.equal((await scalar("wallet_status()")).balance_micros, 1000000);
console.log(
  "PASS sandbox ACL, replay, conflict, failure, isolation, overspend, real credit unchanged.",
);
import { walletRpc } from "../lib/agent-wallet/tools.mjs";
import { ledger } from "../lib/agent-wallet/ledger.mjs";
await assert.rejects(
  db.query("select wallet_connection(null,'resolve',null)"),
  /permission denied/,
);
await db.exec("set role service_role");
process.env.SUPABASE_URL = "https://db.invalid";
process.env.SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fixture";
process.env.SUPABASE_SECRET_KEY = "sb_secret_fixture";
global.fetch = async (url, init) => {
  assert.equal(url.hostname, "db.invalid");
  if (url.pathname === "/auth/v1/user") {
    assert.equal(init.headers.Authorization, "Bearer fixture");
    return Response.json({ id: uid2, email_confirmed_at: "2026-10-10" });
  }
  assert.equal(init.headers.apikey, process.env.SUPABASE_SECRET_KEY);
  assert.equal(init.headers.Authorization, undefined);
  const args = JSON.parse(init.body);
  if (url.pathname.endsWith("wallet_connection")) {
    const val = (
      await db.query("select wallet_connection($1,$2,$3) as val", [
        args.p_user,
        args.p_action,
        args.p_digest,
      ])
    ).rows[0].val;
    return Response.json(val);
  }
  assert.equal(url.pathname, "/rest/v1/rpc/wallet_sandbox");
  assert.equal(args.p_user, uid2);
  return Response.json(await call(args.p_scenario, args.p_key, args.p_user));
};
const user = await ledger("Bearer fixture");
const invoke = async (
  key,
  scenario = "status",
  request_id = undefined,
  name = "wallet_sandbox",
) => {
  const args =
    name === "wallet_status"
      ? {}
      : { scenario, ...(request_id ? { request_id } : {}) };
  return (
    await walletRpc(
      {
        id: 3,
        method: "tools/call",
        jsonrpc: "2.0",
        params: { name, arguments: args },
      },
      "Bearer " + key,
    )
  ).result;
};
const a = await user.connection("issue");
assert.equal((await invoke(a.key)).structuredContent.balance_micros, 995000);
assert.equal(
  (await invoke(a.key, "status", null, "wallet_status")).isError,
  true,
);
const id = crypto.randomUUID();
assert.equal(
  (await invoke(a.key, "success", id)).structuredContent.balance_micros,
  990000,
);
assert.equal(
  (await invoke("fixture", "success", id)).structuredContent.replayed,
  true,
);
const b = await user.connection("issue");
assert.equal((await invoke(a.key)).isError, true);
assert.equal((await invoke(b.key)).structuredContent.balance_micros, 990000);
await user.connection("revoke");
assert.equal((await invoke(b.key)).isError, true);
const c = await user.connection("issue");
await db.exec(
  "update fhilo_wallet_sandbox.connections set expires_at=now()-interval '1 minute'",
);
assert.equal((await invoke(c.key)).isError, true);
console.log(
  "PASS MCP sandbox key scope, same-account replay, rotation, revocation and expiry",
);
await db.close();
