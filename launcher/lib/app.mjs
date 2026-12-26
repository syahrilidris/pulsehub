import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { GUIDES } from "./guides.mjs";
import { guidePage, launcherPage, loginPage, messagePage } from "./html.mjs";
import { PROJECTS, SECTIONS } from "./projects.mjs";
import { checkLogin, clearedCookie, configured, sessionCookie, signedIn } from "./session.mjs";

const IMAGE_NAMES = new Set(Object.values(GUIDES).flatMap((g) => g.steps.map((s) => s.image)));

function headers(nonce, extra = {}) {
  return {
    "cache-control": "private, no-store",
    "content-security-policy": [
      "default-src 'none'",
      "img-src 'self' data:",
      "style-src 'unsafe-inline'",
      nonce ? `script-src 'nonce-${nonce}'` : "script-src 'none'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "base-uri 'none'",
    ].join("; "),
    "referrer-policy": "same-origin",
    "x-content-type-options": "nosniff",
    "x-robots-tag": "noindex, nofollow",
    ...extra,
  };
}

const html = (body, { status = 200, nonce } = {}) =>
  new Response(body, { status, headers: headers(nonce, { "content-type": "text/html; charset=utf-8" }) });

const redirect = (location, extra) => new Response(null, { status: 303, headers: headers(null, { location, ...extra }) });

/** Only paths this site serves, so the login form can't send anyone elsewhere. */
function safeNext(value) {
  const slug = /^\/guide\/([a-z0-9-]+)$/.exec(value ?? "")?.[1];
  return slug && Object.hasOwn(GUIDES, slug) ? value : "/";
}

function loginsFor(slug, env) {
  try {
    const logins = JSON.parse(env.GUIDE_LOGINS ?? "{}")[slug];
    return Array.isArray(logins) ? logins : [];
  } catch {
    console.error("GUIDE_LOGINS is not valid JSON");
    return [];
  }
}

async function login(request, env) {
  const form = await request.formData().catch(() => new FormData());
  const field = (name) => (typeof form.get(name) === "string" ? form.get(name) : "");
  const email = field("email").trim().slice(0, 254);
  const password = field("password").slice(0, 256);
  const next = safeNext(field("next"));

  let userId = null;
  try {
    if (email && password) userId = await checkLogin(email, password, env);
  } catch (error) {
    console.error(error.message);
    return html(loginPage({ error: "Sign-in isn't available right now. Try again in a minute.", next, email }), { status: 503 });
  }
  if (!userId) {
    return html(loginPage({ error: "That email and password can't open this page.", next, email }), { status: 401 });
  }
  return redirect(next, { "set-cookie": sessionCookie(userId, env) });
}

export async function handle(request, env = process.env) {
  const { pathname } = new URL(request.url);

  if (!configured(env)) {
    return html(messagePage({ title: "Not set up yet", text: "The sign-in settings are missing, so this site stays locked." }), {
      status: 503,
    });
  }
  if (request.method === "POST") {
    if (pathname === "/login") return login(request, env);
    if (pathname === "/logout") return redirect("/login", { "set-cookie": clearedCookie });
    return new Response(null, { status: 405, headers: headers() });
  }

  // Everything below this line needs a session.
  if (!signedIn(request, env)) {
    if (pathname.startsWith("/images/")) return new Response(null, { status: 401, headers: headers() });
    return html(loginPage({ next: safeNext(pathname) }), { status: pathname === "/login" ? 200 : 401 });
  }

  const nonce = randomBytes(16).toString("base64");
  if (pathname === "/login") return redirect("/");
  if (pathname === "/") return html(launcherPage({ projects: PROJECTS, sections: SECTIONS, nonce }), { nonce });

  const slug = /^\/guide\/([a-z0-9-]+)$/.exec(pathname)?.[1];
  const project = slug && PROJECTS.find((p) => p.guide === slug);
  if (project) return html(guidePage({ project, guide: GUIDES[slug], logins: loginsFor(slug, env), nonce }), { nonce });

  const image = /^\/images\/([a-z0-9-]+)\.webp$/.exec(pathname)?.[1];
  if (image && IMAGE_NAMES.has(image)) {
    const file = await readFile(new URL(`../images/${image}.webp`, import.meta.url));
    return new Response(file, {
      headers: headers(null, { "content-type": "image/webp", "cache-control": "private, max-age=3600" }),
    });
  }
  return html(messagePage({ title: "Page not found", text: "That address isn't part of the launcher." }), { status: 404 });
}
