/** Two-tone 24px icons. `.t` is the tinted second tone; everything else is a 2px line in the project's colour. */
const GLYPHS = {
  site: '<path class="t" d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z"/>',
  kids: '<rect class="t" x="6" y="2.5" width="12" height="19" rx="3"/><path d="M9.5 13.5c1.3 1.6 3.7 1.6 5 0M10 9.5v.01M14 9.5v.01"/>',
  hub: '<path class="t" d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M12 17c-4-2.5-2.5-5.5 0-4 2.5-1.5 4 1.5 0 4z"/>',
  class: '<path class="t" d="M12 6.5C10 5 7 4.5 3 4.5v13.5c4 0 7 .5 9 2 2-1.5 5-2 9-2V4.5c-4 0-7 .5-9 2z"/><path d="M12 6.5V20"/>',
  finance: '<rect class="t" x="3" y="6" width="18" height="14" rx="3"/><path d="M6 6l9-3v3M21 11h-4.5a2 2 0 0 0 0 4H21"/>',
  wfm: '<rect class="t" x="3" y="4.5" width="18" height="16" rx="3"/><path d="M8 2.5v4M16 2.5v4M7 11h6M11 15.5h6"/>',
  crm: '<path class="t" d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M8 9h8M8 12.5h5"/>',
  todo: '<rect class="t" x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8 12.5l3 3 5.5-6.5"/>',
  monsters: '<path class="t" d="M4 20.5V11a8 8 0 0 1 16 0v9.5l-3-2-2.5 2-2.5-2-2.5 2-2.5-2z"/><path d="M9 11v1M15 11v1"/>',
  race: '<path class="t" d="M3 17v-4l2.5-1.5L8 7h8l2.5 4.5L21 13v4z"/><path d="M5.5 11.5h13M12 7V4"/><circle cx="7.5" cy="17.5" r="2"/><circle cx="16.5" cy="17.5" r="2"/>',
  card: '<rect class="t" x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6.5L20.5 7"/>',
  study: '<path class="t" d="M12 4L1.5 9.5 12 15l10.5-5.5z"/><path d="M6 12.5V17c3.5 2.5 8.5 2.5 12 0v-4.5M22 10v5"/>',
  alumni: '<circle class="t" cx="9" cy="8" r="4"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M16 4.5a4 4 0 0 1 0 7M18 14.5c2 .8 3.2 2.6 3.5 5.5"/>',
  bpm: '<rect class="t" x="3" y="3" width="7" height="7" rx="2"/><rect class="t" x="14" y="14" width="7" height="7" rx="2"/><path d="M10 6.5h4.5a3 3 0 0 1 3 3V14M14 17.5H9.5a3 3 0 0 1-3-3V14"/>',
  petal: '<path class="t" d="M12 12c-4-2-4-8 0-9 4 1 4 7 0 9zM12 12c2-4 8-4 9 0-1 4-7 4-9 0zM12 12c4 2 4 8 0 9-4-1-4-7 0-9zM12 12c-2 4-8 4-9 0 1-4 7-4 9 0z"/>',
  gridline: '<path class="t" d="M5 3.5h14v10H5z"/><path d="M5 21V3.5h14v10H5M12 3.5v10M5 8.5h14"/>',
  meridian: '<rect class="t" x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="11" r="2"/><path d="M6 16c.5-1.5 4.5-1.5 5 0M14.5 10H18M14.5 14H18"/>',
  hotel: '<path class="t" d="M4 18a8 8 0 0 1 16 0z"/><path d="M2.5 18h19M12 10V7M10 7h4"/>',
  timetable: '<circle class="t" cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  travel: '<rect class="t" x="3" y="7.5" width="18" height="12.5" rx="3"/><path d="M8.5 7.5V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2.5M8 7.5V20M16 7.5V20"/>',
  diary: '<path class="t" d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M9.5 3v18M14 8.5v.01M12.5 13h3.5"/>',
  murah: '<path class="t" d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8a1.5 1.5 0 0 1 0 2l-7 7a1.5 1.5 0 0 1-2 0z"/><path d="M8 8v.01"/>',
  construction: '<path class="t" d="M4 16a8 8 0 0 1 16 0z"/><path d="M2.5 16h19M10 8.5V5h4v3.5M5 19.5h14"/>',
  trivia: '<circle class="t" cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.300c-.7.3-1 .8-1 1.700M12 16.5v.01"/>',
  stress: '<circle class="t" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12v.01"/>',
};

const UI = {
  home: '<path class="t" d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5V15h5v5.5"/>',
  apps: '<rect class="t" x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect class="t" x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  guides: '<path class="t" d="M5 3.5h12a2 2 0 0 1 2 2v15H7a2 2 0 0 1-2-2z"/><path d="M9 8h6M9 12h4"/>',
  account: '<circle class="t" cx="12" cy="8" r="4.5"/><path d="M3.5 21c.8-4.5 4-6.5 8.5-6.5s7.7 2 8.5 6.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  out: '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
};

const svg = (body) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
export const glyph = (id) => svg(GLYPHS[id] ?? GLYPHS.site);
export const ui = (name) => svg(UI[name]);
