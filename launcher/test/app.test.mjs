import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { afterEach, test } from "node:test";
import { handle } from "../lib/app.mjs";
import { GUIDES } from "../lib/guides.mjs";
import { CATEGORIES, HOME, PROJECTS } from "../lib/projects.mjs";
import { sessionCookie } from "../lib/session.mjs";

const OWNER = "11111111-1111-4111-8111-111111111111";
const STRANGER = "22222222-2222-4222-8222-222222222222";
const env = {
  SUPABASE_URL: "https://auth.example.com",
  SUPABASE_PUBLISHABLE_KEY: "key",
  OWNER_USER_IDS: OWNER,
  SESSION_SECRET: "x".repeat(40),
  GUIDE_LOGINS: JSON.stringify({ finance: [{ label: "Demo", username: "demo-user", password: "pass<word>" }] }),
};
const realFetch = globalThis.fetch;
afterEach(() => (globalThis.fetch = realFetch));

const get = (path, cookie, e = env) =>
  handle(new Request(`https://site.test${path}`, { headers: cookie ? { cookie } : {} }), e);
const cookieFor = (id, e = env, now) => sessionCookie(id, e, now).split(";")[0];
const post = (fields) =>
  handle(new Request("https://site.test/login", { method: "POST", body: new URLSearchParams(fields) }), env);
const authReturns = (status, body = {}) => (globalThis.fetch = async () => Response.json(body, { status }));

test("signed-out visitors get no projects, logins or screenshots", async () => {
  for (const path of ["/", "/guide/finance", "/api/index", "/anything", "/images/finance-overview.webp"]) {
    const res = await get(path);
    const body = await res.text();
    assert.equal(res.status, 401, path);
    assert.doesNotMatch(body, /demo-user|pass&lt;|finance\.bintangkids|WFM/, path);
  }
});

test("forged, expired and non-owner sessions are refused", async () => {
  const good = cookieFor(OWNER);
  const cookies = [
    `${good}x`,
    cookieFor(OWNER, { ...env, SESSION_SECRET: "y".repeat(40) }),
    cookieFor(STRANGER),
    cookieFor(OWNER, env, Date.now() - 31 * 86_400_000),
    "bp_session=a.b",
  ];
  for (const cookie of cookies) assert.equal((await get("/", cookie)).status, 401, cookie);
  assert.equal((await get("/", good)).status, 200);
});

test("missing settings keep the site locked", async () => {
  for (const key of ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "OWNER_USER_IDS", "SESSION_SECRET"]) {
    assert.equal((await get("/", cookieFor(OWNER), { ...env, [key]: "" })).status, 503, key);
  }
});

test("only an owner's correct password signs in", async () => {
  authReturns(200, { user: { id: OWNER } });
  const ok = await post({ email: "a@b.c", password: "p", next: "/guide/finance" });
  assert.equal(ok.status, 303);
  assert.equal(ok.headers.get("location"), "/guide/finance");
  assert.match(ok.headers.get("set-cookie"), /HttpOnly; Secure; SameSite=Lax/);

  authReturns(200, { user: { id: STRANGER } });
  const stranger = await post({ email: "a@b.c", password: "p" });
  assert.equal(stranger.status, 401);
  assert.equal(stranger.headers.get("set-cookie"), null);

  authReturns(400);
  assert.equal((await post({ email: "a@b.c", password: "p" })).status, 401);
  authReturns(429);
  assert.equal((await post({ email: "a@b.c", password: "p" })).status, 503);
});

test("every page has the light and dark switch, and its scripts are allowed to run", async () => {
  const pages = [await get("/"), await get("/", cookieFor(OWNER)), await get("/guide/race", cookieFor(OWNER)), await get("/nope", cookieFor(OWNER))];
  for (const res of pages) {
    const body = await res.text();
    const nonce = /script-src 'nonce-([^']+)'/.exec(res.headers.get("content-security-policy"))[1];
    assert.match(body, /id="theme"/);
    const scripts = [...body.matchAll(/<script nonce="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, [nonce, nonce]);
  }
});

test("login never redirects off the site", async () => {
  authReturns(200, { user: { id: OWNER } });
  for (const next of ["https://evil.test", "//evil.test", "/guide/../x", "/guide/nope", "/guide/constructor"]) {
    assert.equal((await post({ email: "a@b.c", password: "p", next })).headers.get("location"), "/", next);
  }
});

test("a guide for an app without accounts shows no login box", async () => {
  const body = await (await get("/guide/race", cookieFor(OWNER))).text();
  assert.match(body, /No login needed/);
  assert.doesNotMatch(body, /Demo login|No login has been added/);
});

test("guides show their login, escaped, and every screenshot exists", async () => {
  const body = await (await get("/guide/finance", cookieFor(OWNER))).text();
  assert.match(body, /demo-user/);
  assert.match(body, /pass&lt;word&gt;/);
  for (const [slug, guide] of Object.entries(GUIDES)) {
    assert.ok(PROJECTS.some((p) => p.guide === slug), slug);
    assert.ok(guide.noLogin || guide.loginNote, slug);
    assert.equal((await get(`/guide/${slug}`, cookieFor(OWNER))).status, 200);
    for (const s of guide.steps.filter((s) => s.image)) assert.ok(existsSync(new URL(`../images/${s.image}.webp`, import.meta.url)), s.image);
  }
  assert.equal((await get("/images/finance-login.webp", cookieFor(OWNER))).headers.get("content-type"), "image/webp");
  assert.equal((await get("/images/..%2Fpackage.webp", cookieFor(OWNER))).status, 404);
});

test("the super app lists every project, and may only frame the embedded ones", async () => {
  const res = await get("/", cookieFor(OWNER));
  const body = await res.text();
  for (const p of PROJECTS) {
    assert.ok(body.includes(p.embed ? `href="#app/${p.id}"` : `href="${p.url}" target="_blank"`), p.id);
    assert.ok(CATEGORIES.some((c) => c.id === p.category), p.id);
  }
  assert.equal(new Set(PROJECTS.map((p) => p.id)).size, PROJECTS.length);
  for (const id of HOME) assert.ok(PROJECTS.some((p) => p.id === id), id);

  const embedded = PROJECTS.filter((p) => p.embed);
  const frames = /frame-src ([^;]+)/.exec(res.headers.get("content-security-policy"))[1].split(" ");
  assert.deepEqual(frames, embedded.map((p) => p.url));
  for (const p of embedded) assert.match(p.url, /^https:\/\/[a-z]+\.bintangkids\.com$/, "sign-in needs the same site");
});

test("every project has its own icon", async () => {
  const { glyph } = await import("../lib/icons.mjs");
  assert.equal(new Set(PROJECTS.map((p) => glyph(p.id))).size, PROJECTS.length);
});
