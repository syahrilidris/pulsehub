import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "bp_session";
const MAX_AGE = 60 * 60 * 24 * 30;

const list = (value) => (value ?? "").split(",").map((s) => s.trim()).filter(Boolean);

/** Missing or weak settings must lock everyone out, never let them in. */
export function configured(env) {
  return Boolean(
    env.SUPABASE_URL &&
      env.SUPABASE_PUBLISHABLE_KEY &&
      list(env.OWNER_USER_IDS).length &&
      (env.SESSION_SECRET ?? "").length >= 32,
  );
}

const sign = (payload, env) => createHmac("sha256", env.SESSION_SECRET).update(payload).digest("base64url");

export function sessionCookie(userId, env, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp: now + MAX_AGE * 1000 })).toString("base64url");
  return `${COOKIE}=${payload}.${sign(payload, env)}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`;
}

export const clearedCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

export function signedIn(request, env, now = Date.now()) {
  if (!configured(env)) return false;
  const cookie = (request.headers.get("cookie") ?? "")
    .split(/;\s*/)
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
  const [payload, signature] = (cookie ?? "").split(".");
  if (!payload || !signature) return false;

  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(payload, env));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;

  try {
    const { sub, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return exp > now && list(env.OWNER_USER_IDS).includes(sub);
  } catch {
    return false;
  }
}

/**
 * Checks an email and password against the shared Bintang account list.
 * Returns the user's id if they are an owner, otherwise null.
 */
export async function checkLogin(email, password, env) {
  const response = await fetch(new URL("/auth/v1/token?grant_type=password", env.SUPABASE_URL), {
    method: "POST",
    headers: { "content-type": "application/json", apikey: env.SUPABASE_PUBLISHABLE_KEY },
    body: JSON.stringify({ email, password }),
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 429 || response.status >= 500) throw new Error(`Sign-in service returned ${response.status}`);
  if (!response.ok) return null;
  const id = (await response.json())?.user?.id;
  return list(env.OWNER_USER_IDS).includes(id) ? id : null;
}
