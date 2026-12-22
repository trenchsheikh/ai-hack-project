import { createHash, randomBytes } from "node:crypto";
const hash = (value) => createHash("sha256").update(value).digest("hex");
export const PRICE = 5000;
export async function ledger(token, sandboxOnly = false) {
  if (!/^Bearer [\w.-]+$/i.test(token || "")) throw Error("auth");
  const root = process.env.SUPABASE_URL;
  const pub = process.env.SUPABASE_PUBLISHABLE_KEY;
  async function api(path, args, privileged = false) {
    const key = privileged ? process.env.SUPABASE_SECRET_KEY : pub;
    if (!key || !root?.startsWith("https://")) throw Error("config");
    const authorization = privileged
      ? key.startsWith("sb_secret_")
        ? null
        : "Bearer " + key
      : token;
    const res = await fetch(new URL(path, root), {
      method: args ? "POST" : "GET",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(6000),
      headers: {
        apikey: key,
        ...(authorization ? { Authorization: authorization } : {}),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
    });
    if (!res.ok) throw Error(res.status === 401 ? "auth" : "ledger");
    return res.json();
  }
  const connection = (id, action, digest = null) =>
    api(
      "/rest/v1/rpc/wallet_connection",
      { p_user: id, p_action: action, p_digest: digest },
      true,
    );
  const sandbox = (id) => (key, scenario) =>
    api(
      "/rest/v1/rpc/wallet_sandbox",
      { p_user: id, p_key: key, p_scenario: scenario },
      true,
    );
  if (/^Bearer fh_test_/i.test(token)) {
    if (!sandboxOnly || !/^fh_test_[\w-]{43}$/.test(token.slice(7)))
      throw Error("auth");
    const identity = await connection(null, "resolve", hash(token.slice(7)));
    if (!identity?.id) throw Error("auth");
    return { sandbox: sandbox(identity.id) };
  }
  const user = await api("/auth/v1/user");
  if (!user?.id || !user.email_confirmed_at || user.is_anonymous)
    throw Error("auth");
  return {
    userId: user.id, provider:user.app_metadata?.provider, sandbox: sandbox(user.id),
    async connection(action) {
      if (action === "issue") {
        const key = "fh_test_" + randomBytes(32).toString("base64url");
        const info = await connection(user.id, action, hash(key));
        return { ...info, key };
      }
      if (!["status", "revoke"].includes(action)) throw Error("invalid");
      return connection(user.id, action);
    },
    status: () => api("/rest/v1/rpc/wallet_status", {}),
    reserve: (key, target) =>
      api(
        "/rest/v1/rpc/wallet_reserve",
        { p_user: user.id, p_key: key, p_target: target },
        true,
      ),
    finish: (key, result) =>
      api(
        "/rest/v1/rpc/wallet_finish",
        { p_user: user.id, p_key: key, p_result: result },
        true,
      ),
  };
}
export async function executeCredit(db, key, url, run) {
  const reservation = await db.reserve(key, url);
  if (reservation.state !== "reserved")
    return { ...reservation, replayed: reservation.state === "done" };
  let result;
  try {
    result = await run();
  } catch {
    return db.finish(key, null);
  }
  // A lost commit response is ambiguous. Never refund or rerun automatically.
  return db.finish(key, result);
}
