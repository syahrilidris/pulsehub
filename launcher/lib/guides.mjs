/**
 * Guide content, one entry per slug (/guide/<slug>). Screenshots live in images/ and must
 * only show sample data. Logins are never written here: they come from GUIDE_LOGINS.
 */
export const GUIDES = {
  finance: {
    intro: "Track accounts, budgets and savings, and see how spending lines up with your habits, sleep and mood.",
    signIn: "/login",
    loginNote: "The demo account holds 90 days of made-up data. It can't see your own account, and you can change anything in it.",
    steps: [
      {
        title: "Sign in",
        text: "Open the app and use the demo login above. Your own account uses your Bintang password.",
        image: "finance-login",
        alt: "Bintang Finance sign-in form",
      },
      {
        title: "Check the overview",
        text: "See net worth, this month's cashflow, your best habit streak and average sleep. Use Quick add at the top right to log a transaction, habit or workout from any page.",
        image: "finance-overview",
        alt: "Overview page with net worth, cashflow, trend chart and today's habits",
      },
      {
        title: "Manage accounts and budgets",
        text: "The Finance page lists every account with its balance. A budget bar warns you at 85% and turns red once you pass 100%. Scroll down for transactions and savings goals.",
        image: "finance-accounts",
        alt: "Finance page with account cards, income and expense chart and budgets",
      },
      {
        title: "Import a bank statement",
        text: "Choose Import statement, then drop in a Maybank or Touch 'n Go card PDF. The PDF is read on your device and never uploaded. Only the transactions you save are stored.",
        image: "finance-import",
        alt: "Import statement page with a drop area for a PDF",
      },
      {
        title: "Tick off habits and check in",
        text: "On the Wellness page, tick today's habits, set the mood, energy, sleep and water sliders, then press Save check-in.",
        image: "finance-wellness",
        alt: "Wellness page with the habit checklist and check-in sliders",
      },
      {
        title: "Look for patterns",
        text: "Analytics covers 7, 30 or 90 days. Use the two CSV buttons to download your data.",
        image: "finance-analytics",
        alt: "Analytics page with cashflow, savings rate and spending by category",
      },
    ],
  },

  wfm: {
    intro: "Plan shifts, follow attendance and review call quality for contact-centre teams.",
    signIn: "/login/password",
    loginNote: "This login is a line manager for both sample projects. Pages under Administration need a super admin.",
    tip: "The sample schedules and attendance cover 1 July to 7 August 2026, so pages open empty for the current month. Set the month to July 2026 to see them filled in.",
    steps: [
      {
        title: "Sign in",
        text: "Press Sign in on the front page, then enter the demo email and password.",
        image: "wfm-login",
        alt: "Bintang WFM sign-in form",
      },
      {
        title: "Plan the schedule",
        text: "Open Schedule and pick a month. Click any day to change a shift or mark leave, or use Generate to fill the month. The project picker at the top switches between the two sample projects.",
        image: "wfm-schedule",
        alt: "Monthly schedule with morning and afternoon shifts for each person",
      },
      {
        title: "Check attendance",
        text: "Attendance Report shows on-time, late, early and absent days for each person. You can export it as CSV or print it.",
        image: "wfm-attendance",
        alt: "Attendance report with a status bar for each staff member",
      },
      {
        title: "Read call evaluations",
        text: "Evaluations lists every scored call. Filter by agent, template or status, or show critical fails only.",
        image: "wfm-evaluations",
        alt: "List of quality evaluations with scores and statuses",
      },
      {
        title: "Review quality for the month",
        text: "QA Report ranks the top and bottom performers and shows how scores move from week to week.",
        image: "wfm-qa",
        alt: "QA report with top performers, score trend and score distribution",
      },
    ],
  },

  "demo-angular": {
    intro: "A demo portal where students apply to universities in Malaysia and admission offices review the applications.",
    signIn: "/signin",
    loginNote: "There are two logins because each one opens a different side of the portal. Both only show sample data.",
    steps: [
      {
        title: "Sign in",
        text: "Press Sign in at the top right. Use the student login to apply, or the admission login to review.",
        image: "demo-signin",
        alt: "Sign-in page of the Study in Malaysia demo",
      },
      {
        title: "Student: start from the dashboard",
        text: "See active applications, credits and how complete the profile is. Find programmes opens the course list.",
        image: "demo-student",
        alt: "Student dashboard with application count and profile completion",
      },
      {
        title: "Student: follow an application",
        text: "My Applications lists each one with its status. Select one to see its form, documents, issues and history.",
        image: "demo-applications",
        alt: "Application list with one application open",
      },
      {
        title: "Admission office: review applications",
        text: "Sign out, then sign in with the admission login. The dashboard shows what is waiting for a decision. Use Review applications to open the queue and Manage intakes to open or close intakes.",
        image: "demo-admission",
        alt: "Admission office dashboard with totals and application statuses",
      },
    ],
  },
};
