import { esc, FONT, HEAD, ICON, LOGO, THEME_INIT, THEME_SCRIPT, TOKENS } from "./html.mjs";
import { glyph, ui } from "./icons.mjs";

// The super app is one page. The address after # says what is on screen: nothing for home, `apps`, `guides`,
// `account`, or `app/<id>` for a project opened inside it.

const CSS = `${TOKENS}${FONT}
* { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
html, body { height:100%; }
body { margin:0; display:grid; grid-template:"stage" 1fr "nav" auto / 1fr; height:100dvh; overflow:hidden; background:var(--bg); color:var(--text); font:500 15px/1.5 Jakarta,system-ui,sans-serif; }
button, input { font:inherit; color:inherit; }
button { cursor:pointer; }
a { color:inherit; text-decoration:none; }
h1, h2, h3, p, ul { margin:0; padding:0; }
ul { list-style:none; }
[hidden] { display:none !important; }
:focus-visible { outline:3px solid var(--link); outline-offset:2px; }
.i { width:24px; height:24px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; flex:none; }
.i .t { fill:currentColor; fill-opacity:.22; }

#stage { grid-area:stage; position:relative; min-height:0; min-width:0; }
.view { position:absolute; inset:0; overflow-y:auto; overscroll-behavior:contain; outline:none; }
.wrap { max-width:1080px; margin:0 auto; padding:0 20px 40px; }

.hero { background-color:#1e1b4b; color:#fff; padding:max(20px,env(safe-area-inset-top)) 0 52px; background-image:${starPattern()}; background-repeat:no-repeat; background-position:right top; }
.hero .wrap { padding-bottom:0; }
.brand { display:flex; align-items:center; gap:10px; font-weight:700; font-size:17px; }
.brand svg { width:32px; height:32px; }
.hero h1 { font-size:clamp(26px,5vw,38px); line-height:1.15; font-weight:800; letter-spacing:-.02em; margin-top:26px; text-wrap:balance; }
.find { display:flex; align-items:center; gap:12px; width:100%; min-height:54px; padding:0 18px; border:0; border-radius:16px; background:var(--card); color:var(--muted); box-shadow:0 6px 20px rgb(30 27 75 / .16); text-align:left; }
.find input { flex:1; min-width:0; border:0; background:none; outline:none; color:var(--text); font-size:16px; height:54px; }
.find:focus-within { outline:3px solid var(--link); outline-offset:2px; }
.home-find { margin-top:-27px; }

.tiles { display:grid; grid-template-columns:repeat(4,1fr); gap:20px 8px; margin-top:28px; }
.tile { display:flex; flex-direction:column; align-items:center; gap:8px; font-size:13px; font-weight:600; text-align:center; line-height:1.25; }
.ico { flex:none; display:grid; place-items:center; width:60px; height:60px; border-radius:20px; color:var(--c); background:color-mix(in oklab,var(--c) 15%,var(--card)); transition:transform .18s cubic-bezier(.2,.8,.2,1); }
.ico .i { width:30px; height:30px; }
.tile:hover .ico { transform:translateY(-3px); }
.tile:active .ico { transform:scale(.93); }
${colors()}

h2 { font-size:19px; font-weight:800; letter-spacing:-.01em; margin:38px 0 14px; }
.row { display:flex; gap:14px; overflow-x:auto; scroll-snap-type:x mandatory; scrollbar-width:none; margin:0 -20px; padding:4px 20px; scroll-padding:20px; }
.row::-webkit-scrollbar { display:none; }
.feature { flex:0 0 min(78%,320px); scroll-snap-align:start; background:var(--card); border-radius:20px; overflow:hidden; }
.feature img { display:block; width:100%; height:auto; aspect-ratio:16/9; object-fit:cover; object-position:top; background:var(--line); }
.feature div { padding:14px 16px 16px; }
.feature h3 { font-size:16px; font-weight:700; }
.feature p { color:var(--muted); font-size:14px; line-height:1.45; }
.recent { display:flex; align-items:center; gap:12px; flex:0 0 auto; padding:10px 18px 10px 10px; border-radius:16px; background:var(--card); font-weight:600; scroll-snap-align:start; }
.recent .ico, .item .ico, .sheet .ico { width:44px; height:44px; border-radius:14px; }
.recent .i, .item .ico .i, .sheet .ico .i { width:24px; height:24px; }

.top { padding-top:max(24px,env(safe-area-inset-top)); }
.top h1 { font-size:28px; font-weight:800; letter-spacing:-.02em; margin-bottom:16px; }
.plain { box-shadow:none; }
.chips { display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; margin:14px -20px 8px; padding:4px 20px; }
.chips button { flex:none; min-height:40px; padding:0 16px; border:0; border-radius:12px; background:var(--card); font-weight:600; font-size:14px; }
.chips [aria-pressed=true] { background:var(--text); color:var(--bg); }
.list { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr)); gap:10px; margin-top:12px; }
.item { display:flex; align-items:center; background:var(--card); border-radius:16px; }
.item > a:first-child { display:flex; align-items:center; gap:14px; flex:1; min-width:0; padding:12px 14px; border-radius:16px; }
.item b { display:flex; align-items:center; gap:6px; font-weight:700; line-height:1.3; }
.item b .i { width:15px; height:15px; color:var(--muted); }
.item small { display:block; color:var(--muted); font-size:13px; line-height:1.4; }
.item .g { display:grid; place-items:center; width:48px; align-self:stretch; color:var(--muted); border-radius:16px; }
.item .g:hover { color:var(--text); }
.empty { color:var(--muted); padding:28px 0; }
.panel { background:var(--card); border-radius:20px; padding:18px; margin-top:14px; max-width:560px; }
.panel h3 { font-size:16px; font-weight:700; }
.panel p { color:var(--muted); margin:4px 0 14px; font-size:14px; }
.btn { min-height:44px; padding:0 18px; border:0; border-radius:12px; font-weight:700; background:var(--bg); }
.btn.go { background:#facc15; color:#1e1b4b; }

#tabs { grid-area:nav; display:flex; background:var(--card); border-top:1px solid var(--line); padding:6px 8px max(6px,env(safe-area-inset-bottom)); }
#tabs a, #tabs button { position:relative; flex:1; display:flex; flex-direction:column; align-items:center; gap:3px; padding:6px 2px; border:0; border-radius:14px; background:none; color:var(--muted); font-size:12px; font-weight:600; }
#tabs [aria-current] { color:var(--link); }
#tabs .side { display:none; }

#bar { display:flex; align-items:center; gap:4px; position:absolute; inset:0 0 auto; height:calc(52px + env(safe-area-inset-top)); padding:env(safe-area-inset-top) 6px 0; background:#1e1b4b; color:#fff; z-index:2; }
#bar > * { display:flex; align-items:center; justify-content:center; gap:8px; min-width:44px; height:44px; border:0; border-radius:12px; background:none; color:inherit; font-weight:700; }
#bar > *:hover { background:rgb(255 255 255 / .12); }
#bar :focus-visible { outline-color:#facc15; }
#switch { flex:1; }
#switch .i { width:18px; height:18px; }
#frames { position:absolute; inset:calc(52px + env(safe-area-inset-top)) 0 0; background:var(--bg); }
#frames iframe { position:absolute; inset:0; width:100%; height:100%; border:0; background:var(--bg); }
#wait { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:18px; padding:24px; text-align:center; background:var(--bg); z-index:1; }
#wait .ico { width:84px; height:84px; border-radius:28px; animation:breathe 1.4s ease-in-out infinite alternate; }
#wait .ico .i { width:42px; height:42px; }
#slow { color:var(--muted); max-width:34ch; }
#slow a { color:var(--link); text-decoration:underline; }
@keyframes breathe { to { transform:scale(1.08); } }

dialog { border:0; padding:0; color:inherit; }
dialog::backdrop { background:rgb(15 13 46 / .55); }
.sheet { width:100%; max-width:520px; margin:auto auto 0; background:var(--card); border-radius:24px 24px 0 0; padding:20px 14px max(20px,env(safe-area-inset-bottom)); }
.sheet[open] { animation:rise .24s cubic-bezier(.2,.8,.2,1); }
.sheet h2 { margin:0 8px 8px; }
.sheet li a { display:flex; align-items:center; gap:14px; padding:8px; border-radius:16px; font-weight:700; }
.sheet li a:hover, .sheet [aria-current] { background:var(--bg); }
.sheet .on { margin-left:auto; color:var(--muted); font-size:13px; font-weight:600; }
@keyframes rise { from { transform:translateY(40px); opacity:0; } }

body.in-app #tabs { display:none; }

@media (min-width:900px) {
  body, body.in-app { grid-template:"nav stage" 1fr / 88px 1fr; }
  #tabs, body.in-app #tabs { display:flex; flex-direction:column; gap:4px; padding:16px 8px; border:0; background:#1e1b4b; overflow-y:auto; }
  #tabs a, #tabs button { flex:none; color:#c9c6ee; }
  #tabs a:hover { background:rgb(255 255 255 / .08); }
  #tabs [aria-current] { background:rgb(255 255 255 / .14); color:#fff; }
  #tabs :focus-visible { outline-color:#facc15; }
  #tabs .side { display:flex; }
  #tabs hr { width:32px; border:0; border-top:1px solid rgb(255 255 255 / .2); margin:10px auto; }
  #tabs .running::after { content:""; position:absolute; top:6px; right:20px; width:8px; height:8px; border-radius:50%; background:#facc15; }
  #tabs #out { margin-top:auto; }
  #bar { display:none; }
  #frames { inset:0; }
  .hero { padding-top:28px; }
  .tiles { grid-template-columns:repeat(8,1fr); }
  .wrap { padding-left:32px; padding-right:32px; }
  .row { overflow:visible; flex-wrap:wrap; margin:0; padding:0; }
  .feature { flex:1 1 0; }
  .feature:hover { box-shadow:0 8px 28px rgb(30 27 75 / .14); }
}
/* A phone held sideways, mostly for games: the bar moves to the left edge. */
@media (max-width:899px) and (max-height:480px) and (orientation:landscape) {
  #bar { inset:0 auto 0 0; flex-direction:column; width:calc(48px + env(safe-area-inset-left)); height:auto; padding:6px 2px 6px env(safe-area-inset-left); }
  #switch { flex:none; }
  #switch span { display:none; }
  #frames { inset:0 0 0 calc(48px + env(safe-area-inset-left)); }
}
@media (prefers-reduced-motion:reduce) { *, ::backdrop { animation:none !important; transition:none !important; } }
`;

function starPattern() {
  const star = (x, y, s, o) =>
    `%3Cpath transform='translate(${x} ${y}) scale(${s})' fill='%23facc15' fill-opacity='${o}' d='M0-22l6.200 12.600 13.900 2-10 9.800 2.400 13.800L0 9.700l-12.500 6.500 2.400-13.800-10-9.800 13.900-2z'/%3E`.replace(/(\.\d)00/g, "$1");
  const svg = `%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200'%3E${star(215, 70, 2.1, 0.16)}${star(110, 45, 0.5, 0.45)}${star(140, 120, 0.3, 0.7)}${star(280, 150, 0.4, 0.3)}${star(60, 100, 0.2, 0.4)}%3C/svg%3E`;
  return `url("data:image/svg+xml,${svg}")`;
}

function colors() {
  const light = { gold: "#a16207", pink: "#be185d", sky: "#0369a1", green: "#047857", blue: "#1d4ed8", violet: "#6d28d9", red: "#dc2626" };
  const dark = { gold: "#facc15", pink: "#f9a8d4", sky: "#7dd3fc", green: "#6ee7b7", blue: "#93c5fd", violet: "#c4b5fd", red: "#fca5a5" };
  return Object.keys(light)
    .map((c) => `.c-${c} { --c:light-dark(${light[c]},${dark[c]}); }`)
    .join("\n");
}

/** An embedded project opens in here; any other opens in a new tab. */
const link = (p) => (p.embed ? `href="#app/${esc(p.id)}"` : `href="${esc(p.url)}" target="_blank" rel="noopener"`) + ` data-open="${esc(p.id)}"`;
const ico = (p) => `<span class="ico c-${esc(p.color)}">${glyph(p.id)}</span>`;
const newTab = '<span class="sr"> (opens in a new tab)</span>';

const SCRIPT = `
const apps = JSON.parse(document.getElementById("data").textContent);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const views = ["home", "apps", "guides", "account"], frames = new Map();
let current = null, slowTimer;

const hour = new Date().getHours();
$("#hello").textContent = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

function recents() {
  try { return JSON.parse(localStorage.getItem("recent") ?? "[]").filter((id) => Object.hasOwn(apps, id)); } catch { return []; }
}
function remember(id) {
  try { localStorage.setItem("recent", JSON.stringify([id, ...recents().filter((r) => r !== id)].slice(0, 6))); } catch {}
  showRecents();
}
function showRecents() {
  const ids = recents();
  $("#recent").hidden = !ids.length;
  $("#recent .row").replaceChildren(...ids.map((id) => {
    const a = $('.item [data-open="' + id + '"]').cloneNode(true);
    a.className = "recent";
    a.replaceChildren(a.querySelector(".ico"), apps[id].name);
    return a;
  }));
}

function waiting(on) {
  clearTimeout(slowTimer);
  $("#wait").hidden = !on;
  $("#slow").hidden = true;
  if (on) slowTimer = setTimeout(() => ($("#slow").hidden = false), 10000);
}

function leave() {
  if (!current) return;
  const frame = frames.get(current);
  if (apps[current].keepAlive) frame.hidden = true;
  else {
    frame.remove();
    frames.delete(current);
  }
  current = null;
}

function openApp(id) {
  if (current === id) return;
  leave();
  current = id;
  const app = apps[id];
  let frame = frames.get(id);
  if (!frame) {
    frame = document.createElement("iframe");
    frame.title = app.name;
    frame.allow = "autoplay; clipboard-write; fullscreen; gamepad; screen-wake-lock";
    frame.src = app.url;
    frame.addEventListener("load", () => {
      frame.dataset.ready = "1";
      if (current === id) { waiting(false); frame.focus(); }
    });
    frames.set(id, frame);
    $("#frames").append(frame);
  }
  frame.hidden = false;
  $("#switch span").textContent = app.short;
  $("#wait .ico").replaceWith($('.item [data-open="' + id + '"] .ico').cloneNode(true));
  for (const a of $$("[data-out]")) a.href = app.url;
  waiting(!frame.dataset.ready);
  remember(id);
}

function route() {
  const hash = location.hash.slice(1), id = hash.startsWith("app/") ? hash.slice(4) : null;
  const inApp = Boolean(id && Object.hasOwn(apps, id) && apps[id].embed);
  const view = inApp ? null : views.includes(hash) ? hash : "home";
  $("#menu").close();
  if (inApp) openApp(id);
  else leave();
  document.body.classList.toggle("in-app", inApp);
  $("#app").hidden = !inApp;
  $("#out").hidden = !inApp;
  for (const v of views) $("#" + v).hidden = v !== view;
  document.title = inApp ? apps[id].name : "Bintang";
  for (const a of $$("#tabs a, #menu a")) {
    const mine = a.dataset.open ? a.dataset.open === current : a.dataset.view === view;
    mine ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    if (a.dataset.open) {
      const running = frames.has(a.dataset.open);
      a.classList.toggle("running", running);
      const note = a.querySelector(".on");
      if (note) note.textContent = mine ? "On screen" : running ? "Open" : "";
    }
  }
  if (view && view !== "apps") $("#" + view).focus({ preventScroll: true });
}
addEventListener("hashchange", route);

document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-open]");
  if (a && !apps[a.dataset.open].embed) remember(a.dataset.open);
});
$("#switch").addEventListener("click", () => $("#menu").showModal());
$("#menu").addEventListener("click", (e) => {
  if (e.target === $("#menu") || e.target.closest("a")) $("#menu").close();
});

const q = $("#q"), items = $$("#apps .item");
let category = "";
function filter() {
  const term = q.value.trim().toLowerCase();
  for (const i of items) i.hidden = !(i.dataset.search.includes(term) && (!category || i.dataset.category === category));
  $("#none").hidden = items.some((i) => !i.hidden);
}
q.addEventListener("input", filter);
q.addEventListener("keydown", (e) => {
  if (e.key === "Enter") items.find((i) => !i.hidden)?.querySelector("a").click();
});
for (const b of $$(".chips button")) b.addEventListener("click", () => {
  category = b.dataset.category;
  for (const other of $$(".chips button")) other.setAttribute("aria-pressed", String(other === b));
  filter();
});
$("#find").addEventListener("click", () => {
  location.hash = "apps";
  route();
  q.focus();
});

let install;
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  install = e;
  $("#install").hidden = false;
});
$("#install").addEventListener("click", async () => {
  await install.prompt();
  $("#install").hidden = true;
});
if (matchMedia("(display-mode: standalone)").matches) $("#add").hidden = true;

filter();
showRecents();
route();`;

export function shellPage({ projects, categories, home, guides, nonce }) {
  const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
  const inside = projects.filter((p) => p.embed);
  const data = Object.fromEntries(projects.map(({ id, name, short, url, embed, keepAlive }) => [id, { name, short, url, embed, keepAlive }]));
  const title = (id) => categories.find((c) => c.id === id).title;

  const tile = (p) => `<a class="tile" ${link(p)}>${ico(p)}<span>${esc(p.short)}${p.embed ? "" : newTab}</span></a>`;
  const item = (p) => `<li class="item" data-category="${esc(p.category)}" data-search="${esc(`${p.name} ${p.short} ${p.desc} ${title(p.category)}`.toLowerCase())}">
<a ${link(p)}>${ico(p)}<span><b>${esc(p.name)}${p.embed ? "" : ui("out") + newTab}</b><small>${esc(p.desc)}</small></span></a>${
    p.guide ? `<a class="g" href="/guide/${esc(p.guide)}" aria-label="Guide to ${esc(p.name)}">${ui("guides")}</a>` : ""
  }</li>`;
  const feature = (p) => `<a class="feature" ${link(p)}><img src="/images/${esc(guides[p.guide].steps.at(-1).image)}.webp" alt="" width="1440" height="900"><div><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p></div></a>`;
  const tab = (view, label) => `<a href="#${view === "home" ? "" : view}" data-view="${view}">${ui(view)}${label}</a>`;

  return `<!doctype html>
<html lang="en">
<head>
${HEAD}
<title>Bintang</title>
<link rel="icon" href="${ICON}">
<style>${CSS}
.sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }</style>
<script nonce="${nonce}">${THEME_INIT}</script>
</head>
<body>
<div id="stage">
<main class="view" id="home" tabindex="-1">
<div class="hero"><div class="wrap"><div class="brand">${LOGO}Bintang</div><h1 id="hello">Hello</h1></div></div>
<div class="wrap">
<button class="find home-find" id="find" type="button">${ui("search")}Search your apps</button>
<div class="tiles">${home.map((id) => tile(byId[id])).join("")}<a class="tile" href="#apps"><span class="ico c-gold">${ui("apps")}</span><span>All apps</span></a></div>
<section id="recent" hidden><h2>Recently used</h2><div class="row"></div></section>
<section><h2>Opens inside Bintang</h2><div class="row">${inside.map(feature).join("")}</div></section>
</div>
</main>
<main class="view" id="apps" tabindex="-1" hidden><div class="wrap top">
<h1>All apps</h1>
<label class="find plain">${ui("search")}<input id="q" type="search" placeholder="Search your apps" aria-label="Search your apps" autocomplete="off"></label>
<div class="chips"><button type="button" data-category="" aria-pressed="true">All</button>${categories.map((c) => `<button type="button" data-category="${esc(c.id)}" aria-pressed="false">${esc(c.title)}</button>`).join("")}</div>
<ul class="list">${projects.map(item).join("")}</ul>
<p class="empty" id="none" hidden>No app matches that. Try another word, or choose All.</p>
</div></main>
<main class="view" id="guides" tabindex="-1" hidden><div class="wrap top">
<h1>Guides</h1>
<ul class="list">${projects
    .filter((p) => p.guide)
    .map((p) => `<li class="item"><a href="/guide/${esc(p.guide)}">${ico(p)}<span><b>${esc(p.name)}</b><small>${esc(guides[p.guide].intro)}</small></span></a></li>`)
    .join("")}</ul>
</div></main>
<main class="view" id="account" tabindex="-1" hidden><div class="wrap top">
<h1>Account</h1>
<div class="panel" id="add"><h3>Add to your home screen</h3><p>Opens full screen, like any other app. On Android, use the Chrome menu, then Add to Home screen.</p><button class="btn go" id="install" type="button" hidden>Install</button></div>
<div class="panel"><h3>Appearance</h3><p>Follows your device until you switch it. Each app keeps its own setting.</p><button class="btn" id="theme" type="button" hidden></button></div>
<div class="panel"><h3>Sign out</h3><p>This signs you out of the super app. Each app has its own sign out.</p><form method="post" action="/logout"><button class="btn">Sign out</button></form></div>
</div></main>
<main id="app" hidden>
<div id="bar"><a href="#" aria-label="Home">${ui("home")}</a><button id="switch" type="button" aria-haspopup="dialog" aria-label="Switch app"><span></span>${ui("down")}</button><a data-out href="#" target="_blank" rel="noopener" aria-label="Open in a new tab">${ui("out")}</a></div>
<div id="frames"><div id="wait" role="status"><span class="ico"></span><span class="sr">Opening</span><p id="slow" hidden>This is taking longer than usual. You can <a data-out href="#" target="_blank" rel="noopener">open it in a new tab</a> instead.</p></div></div>
</main>
</div>
<nav id="tabs" aria-label="Main">${tab("home", "Home")}${tab("apps", "Apps")}${tab("guides", "Guides")}${tab("account", "Account")}<hr class="side">${inside
    .map((p) => `<a class="side" ${link(p)}>${glyph(p.id)}${esc(p.short)}</a>`)
    .join("")}<a class="side" id="out" data-out href="#" target="_blank" rel="noopener" hidden>${ui("out")}New tab</a></nav>
<dialog class="sheet" id="menu" aria-labelledby="menu-title"><h2 id="menu-title">Switch app</h2><ul>${inside
    .map((p) => `<li><a ${link(p)}>${ico(p)}${esc(p.name)}<span class="on"></span></a></li>`)
    .join("")}<li><a href="#apps"><span class="ico c-gold">${ui("apps")}</span>All apps</a></li></ul></dialog>
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script nonce="${nonce}">${THEME_SCRIPT}${SCRIPT}</script>
</body>
</html>`;
}
