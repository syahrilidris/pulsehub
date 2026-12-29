const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ENTITIES[c]);

const LOGO =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#1E1B4B"/><path d="M32 10l6.2 12.6 13.9 2-10 9.8 2.4 13.8L32 41.7l-12.5 6.5 2.4-13.8-10-9.8 13.9-2z" fill="#FACC15"/></svg>';
const ICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231E1B4B'/%3E%3Cpath d='M32 10l6.2 12.6 13.9 2-10 9.8 2.4 13.8L32 41.7l-12.5 6.5 2.4-13.8-10-9.8 13.9-2z' fill='%23FACC15'/%3E%3C/svg%3E";

const CSS = `
:root { color-scheme:light dark; --bg:light-dark(#f6f5fc,#0f0d2e); --card:light-dark(#fff,#1b1847); --line:light-dark(#d5d1ea,#2d2970); --text:light-dark(#1e1b4b,#f5f3ff); --muted:light-dark(#5b5785,#b3afe0); --link:light-dark(#5236c9,#facc15); --accent:#facc15; --on-accent:#0f0d2e; }
:root[data-theme=light] { color-scheme:light; }
:root[data-theme=dark] { color-scheme:dark; }
* { box-sizing:border-box; }
body { margin:0; font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--text); min-height:100vh; line-height:1.5; }
main { max-width:960px; margin:0 auto; padding:16px 20px 64px; }
nav { display:flex; align-items:center; gap:8px; margin-bottom:16px; }
#theme { margin-left:auto; }
nav form { order:1; }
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
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:14px; }
.card { display:flex; flex-direction:column; background:var(--card); border:1px solid var(--line); border-radius:14px; padding:18px; }
.top { display:flex; align-items:center; gap:10px; }
.emoji { font-size:26px; }
.name { font-weight:650; font-size:17px; line-height:1.25; }
.tag { margin-left:auto; font-size:12px; font-weight:600; color:var(--on-accent); background:var(--accent); border-radius:999px; padding:2px 8px; }
.desc { color:var(--muted); font-size:14px; margin:8px 0 6px; }
.url { font-size:13px; color:var(--muted); font-family:ui-monospace,Menlo,monospace; overflow-wrap:anywhere; margin-bottom:14px; }
.actions { display:flex; gap:8px; align-items:center; margin-top:auto; }
.soon { color:var(--muted); font-size:13px; margin-left:4px; }
h2 { font-size:18px; margin:32px 0 12px; }
footer { margin-top:32px; color:var(--muted); font-size:13px; }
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
const THEME_INIT = `try { const t = localStorage.getItem("theme"); if (t) document.documentElement.dataset.theme = t; } catch {}`;

// With no saved choice the site follows the device. Switching back to the device's mode clears the choice.
const THEME_SCRIPT = `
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

const page = ({ title, body, nonce, nav = "", script = "" }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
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

const SIGN_OUT = '<form method="post" action="/logout"><button class="btn">Sign out</button></form>';

export function loginPage({ error, next = "/", email = "", nonce }) {
  return page({
    title: "Sign in | Bintang Projects",
    nonce,
    body: `<div class="login">
<header>${LOGO}<h1>Bintang Projects</h1></header>
<p class="sub">Sign in with your Bintang account.</p>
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

const FILTER_SCRIPT = `
const q = document.getElementById("q"), count = document.getElementById("count");
const cards = [...document.querySelectorAll(".card")], sections = [...document.querySelectorAll("section")];
function filter() {
  const term = q.value.trim().toLowerCase();
  for (const c of cards) c.hidden = !c.dataset.search.includes(term);
  for (const s of sections) s.hidden = !s.querySelector(".card:not([hidden])");
  count.textContent = cards.filter((c) => !c.hidden).length + " of " + cards.length + " projects";
}
q.addEventListener("input", filter);
q.addEventListener("keydown", (e) => {
  if (e.key === "Enter") document.querySelector(".card:not([hidden]) a")?.click();
});
filter();`;

function card(p) {
  const search = `${p.name} ${p.url} ${p.desc} ${p.tag ?? ""}`.toLowerCase();
  return `<div class="card" data-search="${esc(search)}">
<div class="top"><span class="emoji" aria-hidden="true">${p.emoji}</span><span class="name">${esc(p.name)}</span>${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ""}</div>
<div class="desc">${esc(p.desc)}</div>
<div class="url">${esc(p.url.replace("https://", ""))}</div>
<div class="actions"><a class="btn primary" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="Open ${esc(p.name)}">Open</a>${
    p.guide
      ? `<a class="btn" href="/guide/${esc(p.guide)}" aria-label="Guide to ${esc(p.name)}">Guide</a>`
      : '<span class="soon">No guide yet</span>'
  }</div>
</div>`;
}

export function launcherPage({ projects, sections, nonce }) {
  const blocks = sections
    .map((s) => {
      const items = projects.filter((p) => p.section === s.id);
      return `<section><h2>${esc(s.title)}</h2><div class="grid">${items.map(card).join("")}</div></section>`;
    })
    .join("");
  return page({
    title: "Bintang Projects",
    nonce,
    script: FILTER_SCRIPT,
    nav: SIGN_OUT,
    body: `<header>${LOGO}<h1>Bintang Projects</h1></header>
<p class="sub">Open any project, or read its guide for the steps and the demo login.</p>
<input id="q" type="search" placeholder="Filter projects" aria-label="Filter projects" autofocus>
${blocks}
<footer id="count" aria-live="polite"></footer>`,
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
    nav: '<a class="back" href="/">All projects</a>',
    body: `<header><span class="emoji" aria-hidden="true">${project.emoji}</span><h1>${esc(project.name)}</h1></header>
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
  return page({ title, nonce, body: `<h1>${esc(title)}</h1><p class="sub">${esc(text)}</p><a href="/">All projects</a>` });
}
