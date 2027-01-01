import { glyph } from "./icons.mjs";

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ENTITIES[c]);

export const LOGO =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#1E1B4B"/><path d="M32 10l6.2 12.6 13.9 2-10 9.8 2.4 13.8L32 41.7l-12.5 6.5 2.4-13.8-10-9.8 13.9-2z" fill="#FACC15"/></svg>';
export const ICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231E1B4B'/%3E%3Cpath d='M32 10l6.2 12.6 13.9 2-10 9.8 2.4 13.8L32 41.7l-12.5 6.5 2.4-13.8-10-9.8 13.9-2z' fill='%23FACC15'/%3E%3C/svg%3E";

export const TOKENS = `
:root { color-scheme:light dark; --bg:light-dark(#f2f1fa,#0f0d2e); --card:light-dark(#fff,#1b1847); --line:light-dark(#d5d1ea,#2d2970); --text:light-dark(#1e1b4b,#f5f3ff); --muted:light-dark(#5b5785,#b3afe0); --link:light-dark(#5236c9,#facc15); --accent:#facc15; --on-accent:#0f0d2e; }
:root[data-theme=light] { color-scheme:light; }
:root[data-theme=dark] { color-scheme:dark; }
`;
export const FONT = `@font-face { font-family:Jakarta; src:url(/fonts/jakarta.woff2) format("woff2"); font-weight:200 800; font-display:swap; }`;

const CSS = `${TOKENS}${FONT}
* { box-sizing:border-box; }
body { margin:0; font-family:Jakarta,system-ui,sans-serif; background:var(--bg); color:var(--text); min-height:100vh; line-height:1.5; }
main { max-width:960px; margin:0 auto; padding:16px 20px 64px; }
nav { display:flex; align-items:center; gap:8px; margin-bottom:16px; }
#theme { margin-left:auto; }
header { display:flex; align-items:center; gap:14px; margin-bottom:8px; }
header svg { width:44px; height:44px; flex:none; }
h1 { font-size:28px; margin:0; line-height:1.2; }
.sub { color:var(--muted); margin:0 0 28px; }
a { color:var(--link); }
:focus-visible { outline:2px solid var(--link); outline-offset:2px; }
input { width:100%; padding:12px 14px; border-radius:10px; border:1px solid var(--line); background:var(--card); color:var(--text); font-size:16px; }
.btn { display:inline-flex; align-items:center; justify-content:center; min-height:40px; padding:8px 16px; border-radius:10px; border:1px solid var(--line); background:transparent; color:var(--text); font:600 14px/1.2 inherit; font-family:inherit; text-decoration:none; cursor:pointer; }
.btn:hover { border-color:var(--link); }
.btn.primary { background:var(--accent); border-color:var(--accent); color:var(--on-accent); }
.card { display:flex; flex-direction:column; background:var(--card); border:1px solid var(--line); border-radius:14px; padding:18px; }
.emoji svg { display:block; width:36px; height:36px; fill:none; stroke:var(--link); stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
.emoji .t { fill:var(--link); fill-opacity:.2; }
h2 { font-size:18px; margin:32px 0 12px; }
.login { max-width:380px; margin:10vh auto 0; }
.login .card { gap:14px; }
label { display:block; font-size:14px; font-weight:600; margin-bottom:6px; }
.error { color:light-dark(#991b1b,#fecaca); background:light-dark(#fee2e2,#4c1130); border-radius:10px; padding:10px 14px; margin:0; font-size:14px; }
.back { font-size:14px; }
.cred { display:grid; grid-template-columns:90px 1fr auto; gap:8px 12px; align-items:center; font-size:15px; }
.cred + .cred { margin-top:18px; padding-top:18px; border-top:1px solid var(--line); }
.cred h3 { grid-column:1/-1; margin:0; font-size:15px; }
.cred span { color:var(--muted); font-size:14px; }
.cred code { font-family:ui-monospace,Menlo,monospace; overflow-wrap:anywhere; }
.note { color:var(--muted); font-size:14px; margin:14px 0 0; }
.tip { border:1px solid var(--accent); border-radius:14px; padding:14px 18px; margin:20px 0 0; }
.steps { list-style:none; counter-reset:step; margin:0; padding:0; }
.steps li { counter-increment:step; margin:0 0 36px; }
.steps h3 { font-size:17px; margin:0 0 4px; }
.steps h3::before { content:counter(step) ". "; color:var(--link); }
.steps p { margin:0 0 12px; max-width:68ch; }
.steps img { display:block; width:100%; height:auto; border-radius:12px; border:1px solid var(--line); }
[hidden] { display:none !important; }
@media (max-width:520px) { .cred { grid-template-columns:1fr auto; } .cred span { grid-column:1/-1; margin-bottom:-8px; } }
`;

// Runs before the first paint, so a saved choice never flashes the other mode.
export const THEME_INIT = `try { const t = localStorage.getItem("theme"); if (t) document.documentElement.dataset.theme = t; } catch {}`;

// With no saved choice the site follows the device. Switching back to the device's mode clears the choice.
export const THEME_SCRIPT = `
const theme = document.getElementById("theme"), device = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (document.documentElement.dataset.theme ?? (device.matches ? "dark" : "light")) === "dark";
const labelTheme = () => (theme.textContent = isDark() ? "Light mode" : "Dark mode");
theme.addEventListener("click", () => {
  const next = isDark() ? "light" : "dark", root = document.documentElement;
  if ((next === "dark") === device.matches) delete root.dataset.theme;
  else root.dataset.theme = next;
  try {
    if (root.dataset.theme) localStorage.setItem("theme", next);
    else localStorage.removeItem("theme");
  } catch {}
  labelTheme();
});
device.addEventListener("change", labelTheme);
labelTheme();
theme.hidden = false;`;

/** The manifest is fetched with cookies so that a protected preview can serve it too. */
export const HEAD = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#1e1b4b">
<link rel="manifest" href="/manifest.webmanifest" crossorigin="use-credentials">
<link rel="apple-touch-icon" href="/icon-192.png">`;

const page = ({ title, body, nonce, nav = "", script = "" }) => `<!doctype html>
<html lang="en">
<head>
${HEAD}
<title>${esc(title)}</title>
<link rel="icon" href="${ICON}">
<style>${CSS}</style>
<script nonce="${nonce}">${THEME_INIT}</script>
</head>
<body>
<main>
<nav>${nav}<button class="btn" id="theme" type="button" hidden></button></nav>
${body}</main>
<script nonce="${nonce}">${THEME_SCRIPT}${script}</script>
</body>
</html>`;

export function loginPage({ error, next = "/", email = "", nonce }) {
  return page({
    title: "Sign in | Bintang",
    nonce,
    body: `<div class="login">
<header>${LOGO}<h1>Bintang</h1></header>
<p class="sub">One sign-in, then all your apps in one place.</p>
<form class="card" method="post" action="/login">
${error ? `<p class="error" role="alert">${esc(error)}</p>` : ""}
<input type="hidden" name="next" value="${esc(next)}">
<div><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="username" required value="${esc(email)}"${email ? "" : " autofocus"}></div>
<div><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required${email ? " autofocus" : ""}></div>
<button class="btn primary">Sign in</button>
</form>
</div>`,
  });
}

const COPY_SCRIPT = `
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-copy]");
  if (!b) return;
  try {
    await navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent);
    b.textContent = "Copied";
  } catch {
    b.textContent = "Copy failed";
  }
  setTimeout(() => (b.textContent = "Copy"), 1500);
});`;

function credentials(logins) {
  if (!logins.length) return '<p class="note">No login has been added for this app yet.</p>';
  const row = (id, label, value) =>
    `<span>${label}</span><code id="${id}">${esc(value)}</code><button class="btn" data-copy="${id}" aria-label="Copy ${label.toLowerCase()}">Copy</button>`;
  return logins
    .map(
      (l, i) =>
        `<div class="cred"><h3>${esc(l.label)}</h3>${row(`u${i}`, "Username", l.username)}${row(`p${i}`, "Password", l.password)}</div>`,
    )
    .join("");
}

export function guidePage({ project, guide, logins, nonce }) {
  const steps = guide.steps
    .map(
      (s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>${
        s.image
          ? `
<img src="/images/${esc(s.image)}.webp" alt="${esc(s.alt)}" width="1440" height="900" loading="lazy">`
          : ""
      }</li>`,
    )
    .join("");
  return page({
    title: `${project.name} guide`,
    nonce,
    script: COPY_SCRIPT,
    nav: '<a class="back" href="/#guides">All guides</a>',
    body: `<header><span class="emoji">${glyph(project.id)}</span><h1>${esc(project.name)}</h1></header>
<p class="sub">${esc(guide.intro)}</p>
<a class="btn primary" href="${esc(project.url + guide.path)}" target="_blank" rel="noopener">${guide.noLogin ? "Open app" : "Open sign-in page"}</a>
${
  guide.noLogin
    ? `<h2>No login needed</h2>
<p>${esc(guide.noLogin)}</p>`
    : `<h2>Demo login</h2>
<div class="card" style="display:block">${credentials(logins)}<p class="note">${esc(guide.loginNote)}</p></div>`
}
${guide.tip ? `<p class="tip">${esc(guide.tip)}</p>` : ""}
<h2>How to use it</h2>
<ol class="steps">${steps}</ol>`,
  });
}

export function messagePage({ title, text, nonce }) {
  return page({ title, nonce, body: `<h1>${esc(title)}</h1><p class="sub">${esc(text)}</p><a href="/">Back to home</a>` });
}
