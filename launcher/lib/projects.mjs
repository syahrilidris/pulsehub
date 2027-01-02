/**
 * Every project in the super app. Add one by adding a line, and an icon with the same id in icons.mjs.
 * `guide` is the slug of a page in guides.mjs; leave it out until the guide is written.
 * `embed` opens the project inside the super app. The others open in a new tab. Only set it for a project
 * on bintangkids.com: browsers don't send another site's sign-in cookies to a page opened inside this one.
 * `keepAlive` leaves an embedded project running while another is on screen. Games stop, so their sound does too.
 */
export const CATEGORIES = [
  { id: "family", title: "Family" },
  { id: "personal", title: "Personal" },
  { id: "work", title: "Work" },
  { id: "games", title: "Games" },
  { id: "demos", title: "Demos" },
];

/** The shortcuts on the home screen, in order. */
export const HOME = ["finance", "wfm", "race", "kids", "hub", "class", "todo"];

export const PROJECTS = [
  { id: "site", name: "Bintang Kids", short: "Website", category: "family", color: "gold", url: "https://bintangkids.com", desc: "Main website.", guide: "website" },
  { id: "kids", name: "Bintang Kids App", short: "Kids App", category: "family", color: "pink", url: "https://app.bintangkids.com", desc: "The kids' learning app." },
  { id: "hub", name: "Parent HQ", short: "Parent HQ", category: "family", color: "sky", url: "https://hub.bintangkids.com", desc: "Kid profiles, progress and Family Pass." },
  { id: "class", name: "BintangClass", short: "Class", category: "family", color: "green", url: "https://class.bintangkids.com", desc: "Classroom." },
  { id: "timetable", name: "School Timetable", short: "Timetable", category: "family", color: "blue", url: "https://timetable.bintangkids.com", desc: "The kids' school timetable, behind a family PIN.", guide: "timetable" },
  { id: "finance", name: "Bintang Finance", short: "Finance", category: "personal", color: "green", url: "https://finance.bintangkids.com", desc: "Money, habits and wellbeing in one dashboard.", embed: true, keepAlive: true, guide: "finance" },
  { id: "wfm", name: "Bintang WFM", short: "WFM", category: "work", color: "blue", url: "https://wfm.bintangkids.com", desc: "Workforce management.", embed: true, keepAlive: true, guide: "wfm" },
  { id: "crm", name: "Bintang CRM", short: "CRM", category: "work", color: "violet", url: "https://crm.bintangkids.com", desc: "Customer support and email.", guide: "crm" },
  { id: "construction", name: "Construction BQ Studio", short: "BQ Studio", category: "work", color: "gold", url: "https://construction.bintangkids.com", desc: "Turns a bill of quantities into a price submittal.", guide: "construction" },
  { id: "todo", name: "Ticklist", short: "Ticklist", category: "personal", color: "sky", url: "https://todo.bintangkids.com", desc: "To-do lists with due dates, a calendar and bills.", guide: "ticklist" },
  { id: "travel", name: "Wayfold Travel Planner", short: "Travel", category: "personal", color: "red", url: "https://travel.bintangkids.com", desc: "Trip plans by day, with a budget and packing list.", guide: "travel" },
  { id: "diary", name: "Little Wins Diary", short: "Diary", category: "personal", color: "gold", url: "https://diary.bintangkids.com", desc: "A diary for good moments, with screenshots taped in.", guide: "diary" },
  { id: "murah", name: "Murah Household Deals", short: "Murah", category: "personal", color: "pink", url: "https://murah-household-deals.vercel.app", desc: "Cheap finds on Pinduoduo, priced in ringgit.", guide: "murah" },
  { id: "monsters", name: "Monster Defenders", short: "Monsters", category: "games", color: "violet", url: "https://game.bintangkids.com", desc: "Game.", guide: "monster-defenders" },
  { id: "race", name: "Bintang Race", short: "Race", category: "games", color: "red", url: "https://race.bintangkids.com", desc: "Racing game.", embed: true, guide: "race" },
  { id: "trivia", name: "The Hard Ten", short: "Trivia", category: "games", color: "green", url: "https://trivia.bintangkids.com", desc: "Ten hard trivia questions a round.", guide: "trivia" },
  { id: "stress", name: "Stress Release Arcade", short: "Stress", category: "games", color: "pink", url: "https://stress.bintangkids.com", desc: "Four quick games for taking it out on a 404 error.", guide: "stress" },
  { id: "card", name: "Dad's Daily Card", short: "Daily Card", category: "personal", color: "pink", url: "https://card.bintangkids.com", desc: "Daily card.", guide: "daily-card" },
  { id: "study", name: "Study in Malaysia (Angular demo)", short: "Study MY", category: "demos", color: "blue", url: "https://web-demo-psi-jade.vercel.app", desc: "University application portal, for students and admission offices.", guide: "demo-angular" },
  { id: "alumni", name: "AlumniConnect", short: "Alumni", category: "demos", color: "gold", url: "https://alumniconnect-three-opal.vercel.app", desc: "University alumni network, for graduates and the alumni office.", guide: "alumniconnect" },
  { id: "bpm", name: "BPM Portal", short: "BPM", category: "work", color: "gold", url: "https://bpm-portal.vercel.app", desc: "Requests, approvals and workflows.", guide: "bpm" },
  { id: "petal", name: "Petal", short: "Petal", category: "personal", color: "red", url: "https://petal-tracker-one.vercel.app", desc: "Period, ovulation and pregnancy tracker.", guide: "petal" },
  { id: "gridline", name: "Gridline GP", short: "Gridline", category: "games", color: "blue", url: "https://gridline-gp.vercel.app", desc: "3D open-wheel racing game.", guide: "gridline" },
  { id: "meridian", name: "Meridian Membership", short: "Meridian", category: "demos", color: "violet", url: "https://onboarding-nine-liard.vercel.app", desc: "Member sign-up flow.", guide: "meridian" },
  { id: "hotel", name: "HotelStaff Connect", short: "HotelStaff", category: "demos", color: "green", url: "https://hotelstaff.vercel.app", desc: "Hospitality staffing.", guide: "hotelstaff" },
];
