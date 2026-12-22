// Run with @electric-sql/pglite installed locally. Uses an isolated in-memory database.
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
  `create role authenticated; create role anon; create role service_role; create schema auth; create table auth.users(id uuid primary key); insert into auth.users values ('${uid}'),('${uid2}'); create function auth.uid() returns uuid language sql as $$select current_setting('app.uid',true)::uuid$$; `,
);
await db.exec(
  fs.readFileSync(
    "supabase/migrations/20261222194000_agent_wallet.sql",
    "utf8",
  ),
);
const status = () => scalar("wallet_status()"),
  reserve = (k = key, t = "test") =>
    scalar(`wallet_reserve('${uid}','${k}','${t}')`),
  finish = (k = key, r = "null") =>
    scalar(`wallet_finish('${uid}','${k}',${r})`);
await db.exec("set role anon;");
for (let call of [status, reserve, finish])
  await assert.rejects(call(), /permission denied/);
await db.exec(`set role authenticated; set app.uid='${uid}'`);
for (let call of [reserve, finish])
  await assert.rejects(call(), /permission denied/);
await assert.rejects(
  db.query("select * from fhilo_wallet.calls"),
  /permission denied/,
);
assert.deepEqual(await status(), { balance_micros: 1000000, activity: [] });
await db.exec("set role service_role");
assert.equal((await reserve()).state, "reserved");
assert.equal((await reserve()).state, "pending");
assert.equal((await reserve(key, "x")).state, "conflict");
assert.equal((await finish(key, "'42'")).state, "done");
assert.equal((await finish()).result, 42);
assert.equal((await reserve()).result, 42);
const k = crypto.randomUUID();
await reserve(k);
assert.equal((await finish(k)).balance_micros, 995000);
assert.equal((await finish(k, "'42'")).state, "failed");
const stale = crypto.randomUUID();
await reserve(stale);
await db.exec(
  "reset role; update fhilo_wallet.calls set created_at = now() - interval '6 minutes' where state='pending'; set role service_role",
);
assert.equal((await finish(stale, "'42'")).state, "failed");
for (let i = 1; i < 200; i++)
  assert.equal((await reserve(crypto.randomUUID())).state, "reserved");
assert.equal((await reserve(crypto.randomUUID())).state, "insufficient");
await db.exec("set role authenticated;");
assert.equal((await status()).balance_micros, 0);
assert.equal((await status()).activity.length, 20);
await db.exec(`set app.uid='${uid2}'`);
assert.deepEqual(await status(), { balance_micros: 1000000, activity: [] });
console.log(
  "PASS role isolation, wallet isolation, replay, conflict, refund, stale, 200 draws, overspend, activity",
);
await db.close();
