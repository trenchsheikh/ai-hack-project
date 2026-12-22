import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
await db.exec(
  "create role authenticated;create role anon;create role service_role bypassrls;create schema fhilo_wallet;grant usage on schema fhilo_wallet to service_role;",
);
await db.exec(
  readFileSync("supabase/migrations/20261222211500_sophia_runs.sql", "utf8"),
);
const reserve = async (id) =>
  (await db.query("select reserve_sophia_run($1) ok", [id])).rows[0].ok;
await db.exec("set role authenticated");
await assert.rejects(reserve(null));
await db.exec("set role service_role");
for (let i = 0; i < 6; i++) assert.equal(await reserve(null), i < 5);
for (let i = 0; i < 6; i++) {
  let id = crypto.randomUUID();
  for (let j = 0; j < 4; j++) assert.equal(await reserve(id), i < 5 && j < 3);
}
console.log("quota tests passed");
await db.close();
