/**
 * Every project on the launcher. Add one by adding a line.
 * `guide` is the slug of a page in guides.mjs; leave it out until the guide is written.
 */
export const SECTIONS = [
  { id: "main", title: "bintangkids.com" },
  { id: "other", title: "Other projects" },
];

export const PROJECTS = [
  { section: "main", name: "Bintang Kids", url: "https://bintangkids.com", desc: "Main website.", emoji: "⭐", tag: "Main", guide: "website" },
  { section: "main", name: "Bintang Kids App", url: "https://app.bintangkids.com", desc: "The kids' learning app.", emoji: "📱" },
  { section: "main", name: "Parent HQ", url: "https://hub.bintangkids.com", desc: "Kid profiles, progress and Family Pass.", emoji: "👪" },
  { section: "main", name: "BintangClass", url: "https://class.bintangkids.com", desc: "Classroom.", emoji: "🏫" },
  { section: "main", name: "Bintang Finance", url: "https://finance.bintangkids.com", desc: "Money, habits and wellbeing in one dashboard.", emoji: "💰", guide: "finance" },
  { section: "main", name: "Bintang WFM", url: "https://wfm.bintangkids.com", desc: "Workforce management.", emoji: "🗓️", tag: "Admin", guide: "wfm" },
  { section: "main", name: "Bintang CRM", url: "https://crm.bintangkids.com", desc: "Customer support and email.", emoji: "📇", tag: "Admin", guide: "crm" },
  { section: "main", name: "Ticklist", url: "https://todo.bintangkids.com", desc: "To-do lists with subtasks, due dates and tags.", emoji: "✅", guide: "ticklist" },
  { section: "main", name: "Monster Defenders", url: "https://game.bintangkids.com", desc: "Game.", emoji: "👾", tag: "Game", guide: "monster-defenders" },
  { section: "main", name: "Bintang Race", url: "https://race.bintangkids.com", desc: "Racing game.", emoji: "🏁", tag: "Game", guide: "race" },
  { section: "main", name: "Dad's Daily Card", url: "https://card.bintangkids.com", desc: "Daily card.", emoji: "💌", guide: "daily-card" },

  { section: "other", name: "Study in Malaysia (Angular demo)", url: "https://web-demo-psi-jade.vercel.app", desc: "University application portal, for students and admission offices.", emoji: "🎓", tag: "Demo", guide: "demo-angular" },
  { section: "other", name: "AlumniConnect", url: "https://alumniconnect-three-opal.vercel.app", desc: "University alumni network, for graduates and the alumni office.", emoji: "🤝", tag: "Demo", guide: "alumniconnect" },
  { section: "other", name: "BPM Portal", url: "https://bpm-portal.vercel.app", desc: "Requests, approvals and workflows.", emoji: "📋", guide: "bpm" },
  { section: "other", name: "Petal", url: "https://petal-tracker-one.vercel.app", desc: "Period, ovulation and pregnancy tracker.", emoji: "🌸", guide: "petal" },
  { section: "other", name: "Gridline GP", url: "https://gridline-gp.vercel.app", desc: "3D open-wheel racing game.", emoji: "🏎️", tag: "Game", guide: "gridline" },
  { section: "other", name: "Meridian Membership", url: "https://onboarding-nine-liard.vercel.app", desc: "Member sign-up flow.", emoji: "🪪", guide: "meridian" },
  { section: "other", name: "HotelStaff Connect", url: "https://hotelstaff.vercel.app", desc: "Hospitality staffing.", emoji: "🏨", guide: "hotelstaff" },
];
