// Validate with Supabase Auth before reading the dashboard cache.
export async function discoverySession(request, load, fetchUser = fetch) {
  const headers = {
    "Cache-Control": "private, no-store",
    Vary: "Authorization",
  };
  const reply = (status, data = {}) => Response.json(data, { status, headers });
  const authorization = request.headers.get("authorization") || "";
  if (!/^Bearer [^\s,]+$/i.test(authorization)) return reply(401);
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return reply(503);
  try {
    const result = await fetchUser(new URL("/auth/v1/user", url), {
      headers: { authorization, apikey: key },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok)
      return reply(result.status === 401 || result.status === 403 ? 401 : 503);
    const user = await result.json();
    if (
      !user.id ||
      user.is_anonymous ||
      user.app_metadata?.provider !== "google"
    )
      return reply(403);
    return reply(200, {
      user: {
        id: user.id,
        user_metadata: {
          full_name: String(user.user_metadata?.full_name || ""),
        },
      },
      initialData: await load(),
    });
  } catch {
    return reply(503);
  }
}
