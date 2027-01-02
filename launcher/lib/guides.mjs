/**
 * Guide content, one entry per slug (/guide/<slug>). Screenshots live in images/ and must
 * only show sample data. Logins are never written here: they come from GUIDE_LOGINS.
 * An app that opens without an account has `noLogin` in place of `loginNote`.
 */
export const GUIDES = {
  finance: {
    intro: "Track accounts, budgets and savings, and see how spending lines up with your habits, sleep and mood.",
    path: "/login",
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
    path: "/login/password",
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
    path: "/signin",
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

  alumniconnect: {
    intro: "Keep graduates in touch through a directory, mentoring, jobs, events and giving, with an alumni office that runs it.",
    path: "/signin",
    noLogin: "Pick one of the demo accounts on the sign-in page. All the people are made up, and changes stay in your own browser. Anyone with the link can open it, so don't enter real alumni details.",
    steps: [
      {
        title: "Choose an account",
        text: "Pick Aina Rashid to see the member side, or Alumni Office to see the staff side. Reset the sample data puts everything back to the start.",
        image: "alumni-signin",
        alt: "Sign-in page with three demo members and the Alumni Office",
      },
      {
        title: "Member: start from the dashboard",
        text: "See your next events, connection requests, new jobs and people you may know. The menu on the left opens everything else.",
        image: "alumni-member",
        alt: "Member dashboard with events, connection requests and jobs",
      },
      {
        title: "Member: find people",
        text: "Search the directory by name, skill, company or city, or filter by year, faculty, industry and chapter. Connect with someone first, then you can message them.",
        image: "alumni-directory",
        alt: "Alumni directory with search, filters and profile cards",
      },
      {
        title: "Member: ask for a mentor",
        text: "Choose a topic to see who can help and how many places they have open. View profile opens the mentor's page.",
        image: "alumni-mentoring",
        alt: "Mentor list with topics and open places",
      },
      {
        title: "Alumni office: verify graduates",
        text: "Go back to the sign-in page and pick Alumni Office. Verifications compares each registration with the graduate register and marks what differs. Approve it, ask for a correction or reject it.",
        image: "alumni-verifications",
        alt: "Verification page comparing a registration with the graduate register",
      },
    ],
  },

  crm: {
    intro: "Answer customers from every channel in one inbox, keep their contact details and follow up with cases.",
    path: "/demo",
    noLogin: "This opens the sample workspace, where the customers are made up and nothing you change is saved. To work with real customers, sign in from the front page with your own CRM account.",
    steps: [
      {
        title: "Answer from the inbox",
        text: "Every conversation is listed on the left, whichever channel it came from. Select one to read it, see the contact on the right and write a reply. Filter by channel or tag at the top.",
        image: "crm-inbox",
        alt: "Inbox with a conversation list, one open message and contact details",
      },
      {
        title: "Check the dashboard",
        text: "See how many conversations need a reply, how quickly the team answers and which channels are busiest.",
        image: "crm-dashboard",
        alt: "Dashboard with totals, conversation volume and channel share",
      },
      {
        title: "Look after contacts",
        text: "Search, filter by channel or tag, and add a contact. A yellow button appears when two contacts look like the same person.",
        image: "crm-contacts",
        alt: "Contact list with company, channel, email and phone",
      },
      {
        title: "Follow up with cases",
        text: "Cases move from Open to In Progress, Waiting on Customer and Resolved. Press New case to add one, or Create case inside a conversation.",
        image: "crm-cases",
        alt: "Case board with cards sorted by status",
      },
    ],
  },

  bpm: {
    intro: "Raise requests such as leave and expense claims, approve them and see where each one is.",
    path: "/login",
    loginNote: "The test users are alice (employee), bob (manager) and carol (HR and workflow admin). Their first password was created when the server was set up: it is DEMO_USER_PASSWORD in the server's .env file. Each user picks a new one at first sign-in.",
    tip: "Sign-in needs the workflow server on the Mac. If Sign in brings you back to this page, which it did on 2 January 2027, the Mac has probably restarted: open Tailscale and Docker, then run unseal.sh from the BPM project's backend/scripts folder. The screens below come from a local copy with made-up requests.",
    steps: [
      {
        title: "Sign in",
        text: "Press Sign in. The login form opens on a separate page, then brings you back.",
        image: "bpm-login",
        alt: "Workflow Portal sign-in page",
      },
      {
        title: "Start a request",
        text: "Choose Start a Request, pick Leave request or Expense Claims, fill in the form and press Submit request. It goes to the right approver by itself.",
        image: "bpm-form",
        alt: "Leave request form with type, dates, days and reason",
      },
      {
        title: "Follow your request",
        text: "Open it from My Requests. The diagram marks the current step in orange, and the page lists the details and history below.",
        image: "bpm-request",
        alt: "Leave request with a diagram showing it is waiting for manager approval",
      },
      {
        title: "Find what needs your approval",
        text: "My Tasks lists requests waiting for you. Ones marked Team can be handled by anyone in your group.",
        image: "bpm-tasks",
        alt: "My Tasks page with one task assigned to you and two offered to the team",
      },
      {
        title: "Approve or reject",
        text: "Read the details, choose Approve or Reject, add a remark and press Submit.",
        image: "bpm-task",
        alt: "Expense claim awaiting approval with claim items and a decision form",
      },
      {
        title: "Admin: choose the approvers",
        text: "As carol, open Groups & Approvers to set each person's line manager and head of department. Process Models is where you add or suspend a workflow.",
        image: "bpm-people",
        alt: "Groups and Approvers page with approvers and workflow groups",
      },
    ],
  },

  ticklist: {
    intro: "Keep to-do lists with due dates, priorities and subtasks, and add up the bills.",
    path: "/",
    noLogin: "It opens straight away with sample tasks. Press Clear them to start with empty lists, or Keep to hold on to the samples.",
    steps: [
      {
        title: "Start with today",
        text: "Today shows what is late, what is left for today and what is coming up. Tap the circle to finish a task, or Move all to today to catch up. The plus button adds a task.",
        image: "ticklist-today",
        alt: "Today page with four late tasks",
      },
      {
        title: "Open a list",
        text: "Lists shows each list with its next task and how many are open. Press New list to add one. Starred and Archive are at the bottom.",
        image: "ticklist-lists",
        alt: "Three lists, with Starred and Archive below",
      },
      {
        title: "Plan by date",
        text: "Calendar puts a dot on each day that has tasks. Select a day to see them, or press Add to put a task on that day.",
        image: "ticklist-calendar",
        alt: "Month calendar with the selected day below",
      },
      {
        title: "Keep track of bills",
        text: "Open a task and tap Photo / bill to attach one. Ticklist reads the total, or you can type it. Bills then shows what is still to pay and the total for each month.",
        image: "ticklist-bills",
        alt: "Bills page before any bill is added",
      },
    ],
  },

  petal: {
    intro: "Track periods, fertile days or a pregnancy, and see what is coming next.",
    path: "/",
    noLogin: "You can use it without an account, and what you enter then stays in that browser. To back it up or use it on another device, create an account on the Me page.",
    steps: [
      {
        title: "Set it up",
        text: "Choose what you want to track. For periods, enter when the last one started and keep the usual lengths if you are not sure.",
        image: "petal-start",
        alt: "Setup form with last period date, period length and cycle length",
      },
      {
        title: "Check today",
        text: "The Today page counts down to the next period and shows the fertile window and ovulation day. Press Period started on the first day of a new one.",
        image: "petal-today",
        alt: "Today page with a countdown, week strip and cycle summary",
      },
      {
        title: "Log how you feel",
        text: "Press Log today, tap the flow and symptoms that apply, then press Save.",
        image: "petal-log",
        alt: "Daily log with flow and symptom buttons",
      },
      {
        title: "Look ahead in the calendar",
        text: "Calendar colours past and expected days. Use Edit period days to correct a date.",
        image: "petal-calendar",
        alt: "Month calendar with period and fertile days coloured",
      },
      {
        title: "Add medicines and visits",
        text: "Health holds medicines and doctor visits. Add to calendar at the top puts the reminders in your own calendar.",
        image: "petal-health",
        alt: "Health page with medicines, doctor and tips tabs",
      },
    ],
  },

  timetable: {
    intro: "See the kids' school timetable on any phone.",
    path: "/",
    loginNote: "Enter the family PIN you chose. It is not kept here. Inside are the children's real timetables, so this guide shows only the first page.",
    steps: [
      {
        title: "Enter the PIN",
        text: "Type the family PIN and press Open.",
        image: "timetable-pin",
        alt: "Page asking for the family PIN",
      },

    ],
  },

  travel: {
    intro: "Plan a trip day by day, with a rough budget and a packing list.",
    path: "/",
    noLogin: "It opens with two example trips. Trips are saved in the browser you use, so they won't show up on another device.",
    steps: [
      {
        title: "Choose a trip",
        text: "Press Open the plan for the next trip, pick another below it, or press Plan a trip to start a new one.",
        image: "travel-home",
        alt: "Front page with an example trip to Kyoto",
      },

      {
        title: "Fill in the days",
        text: "Select a day and press Add to this day. Use the date menu on an activity to move it to another day.",
        image: "travel-days",
        alt: "Plan for one day with an activity",
      },

      {
        title: "Check the budget",
        text: "Budget estimates the stay, food and activities in US dollars, before flights. They are rough prices. Packing next to it is a tick list.",
        image: "travel-budget",
        alt: "Estimated trip budget split into three parts",
      },

    ],
  },

  diary: {
    intro: "Keep the good moments in a notebook, with a screenshot for each one.",
    path: "/",
    noLogin: "Everything stays in the browser you use and nothing is uploaded, so make a backup now and then. Backups are under Aa.",
    steps: [
      {
        title: "Set up the notebook",
        text: "Give it a name, pick a cover and handwriting, then press open the diary.",
        image: "diary-cover",
        alt: "Closed notebook with the setup card",
      },

      {
        title: "Add a win",
        text: "Press add a win, or drop a screenshot on the book. Aa at the top right changes the look and holds the backup.",
        image: "diary-page",
        alt: "Open notebook with one example entry",
      },

    ],
  },

  murah: {
    intro: "Browse cheap Pinduoduo finds with prices in ringgit.",
    path: "/",
    noLogin: "Anyone with the link can open it.",
    tip: "Prices are from the date at the top of the page, so check the final price and shipping before you pay.",
    steps: [
      {
        title: "Find a deal",
        text: "Search or pick a category, then sort by price. Copy name copies the Chinese name to paste into Pinduoduo, and See deal opens the post.",
        image: "murah-deals",
        alt: "Deal list with ringgit prices and categories",
      },

    ],
  },

  construction: {
    intro: "Turn a bill of quantities in Excel into a price submittal you can print.",
    path: "/",
    noLogin: "It opens with a sample BQ. Your own files and company details stay in the browser you use.",
    steps: [
      {
        title: "Add your company and BQ",
        text: "Enter the company name and letterhead on the left, then press Upload my BQ Excel. Download blank template gives you a file in the right layout.",
        image: "construction-preview",
        alt: "Sample price submittal with company details on the left",
      },

      {
        title: "Check the rates",
        text: "Edit items lists every quantity and rate. Changes show in the preview straight away. Then press Print / Save PDF or Excel at the top right.",
        image: "construction-edit",
        alt: "Item table with quantities and rates",
      },

    ],
  },

  trivia: {
    intro: "Answer ten hard questions a round, with no clock.",
    path: "/",
    noLogin: "Press Play and it starts. Questions come from the internet, so it needs a connection.",
    steps: [
      {
        title: "Choose the topics",
        text: "Tap books on the shelf to pick topics, or leave them for a mix. Then press the red button.",
        image: "trivia-start",
        alt: "Start page with a shelf of topic books",
      },

      {
        title: "Answer",
        text: "A right answer is worth 3 points, or 1 if you used Cut two options.",
        image: "trivia-question",
        alt: "Question with four answers",
      },

    ],
  },

  stress: {
    intro: "Pick something annoying and throw tomatoes at it.",
    path: "/",
    noLogin: "It opens straight away. Pictures you add stay on the device.",
    steps: [
      {
        title: "Pick a target and a game",
        text: "Choose a built-in nuisance or your own picture, then pick Bubble Pop, Slingshot, Splat or Typing Vent.",
        image: "stress-lobby",
        alt: "Target picker and four games",
      },

      {
        title: "Play",
        text: "In Splat, choose what to throw and tap the picture. Clean / Reset wipes it. Games at the top left takes you back.",
        image: "stress-splat",
        alt: "Splat game with fruit hitting the target",
      },

    ],
  },

  website: {
    intro: "The public front page, with a door each for kids, parents and teachers.",
    path: "/",
    noLogin: "Anyone can open this site. The apps behind the doors have their own sign-in.",
    steps: [
      {
        title: "Pick a door",
        text: "Kids opens the learning app, Parents opens Parent HQ and Teachers opens BintangClass. Features, Privacy, FAQ and Contact are at the top.",
        image: "site-doors",
        alt: "Front page with Kids, Parents and Teachers doors",
      },
    ],
  },

  "monster-defenders": {
    intro: "A two-player game for one screen: each child guards one side of the treehouse.",
    path: "/",
    noLogin: "Press Play and it starts. The player names are changed in these screenshots.",
    steps: [
      {
        title: "Start the game",
        text: "Press Play. One player taps the left half and the other taps the right. On a keyboard, use A and L, Space for Mega-Blast, S to swap sides and M to mute.",
        image: "monster-menu",
        alt: "Start screen with the controls for the left and right player",
      },
      {
        title: "Defend the treehouse",
        text: "Tap your side when a monster comes from it. Hits fill the Mega bar at the top. When it is full, tap both sides together. The hearts at the top left show how much life is left.",
        image: "monster-play",
        alt: "Treehouse with two heroes, hearts, Mega bar and score",
      },
    ],
  },

  race: {
    intro: "A police car race for one to four players on the same screen.",
    path: "/",
    noLogin: "It opens on the race setup page.",
    steps: [
      {
        title: "Set up the race",
        text: "Choose the number of players, a car, a track and the laps. For young children, turn on Auto-accelerate so they only steer. Then press Start race.",
        image: "race-menu",
        alt: "Setup page with players, cars, tracks and laps",
      },
      {
        title: "Drive",
        text: "Player 1 drives with W, A, S and D and uses Space for the siren and nitro. Your place and lap are at the top left. The pause button is at the top centre.",
        image: "race-drive",
        alt: "Police car on the start line with position, map and speed",
      },
    ],
  },

  "daily-card": {
    intro: "A card a day for the kids: mindset, fun facts, riddles, notes from Dad and small games.",
    path: "/",
    noLogin: "It opens on the first card. The Dad button is behind a small sum so children don't open it by accident. The children's names are hidden in these screenshots.",
    steps: [
      {
        title: "Read a card",
        text: "Pick a type along the top, then press Next Card or swipe. Read to Me reads it aloud, and the heart saves it.",
        image: "card-fact",
        alt: "Fun fact card with Read to Me and Next Card buttons",
      },
      {
        title: "Solve a riddle",
        text: "Let them guess first, then press Tap to See Answer.",
        image: "card-riddle",
        alt: "Riddle card with a hidden answer",
      },
      {
        title: "Play a game",
        text: "Games has quick sums, picture words, counting and a memory game.",
        image: "card-games",
        alt: "Game picker with four games",
      },
      {
        title: "Add your own card",
        text: "Press Dad and solve the sum. Choose a card type, write your message and press Add card. Export JSON keeps a backup of your cards.",
      },
    ],
  },

  gridline: {
    intro: "An open-wheel racing game against 7, 11 or 19 computer drivers, or free practice on your own.",
    path: "/",
    noLogin: "It opens with a short tutorial. Press Skip to go straight to the menu.",
    steps: [
      {
        title: "Pick a circuit and car",
        text: "Circuit changes the track and Garage changes the car and driver. Then press Single player. Quick tutorial shows the controls again.",
        image: "gridline-menu",
        alt: "Main menu with Single player, Circuit and Garage",
      },
      {
        title: "Set up the race",
        text: "Choose the laps, opponents and difficulty. Start with Beginner if you are new to it. Free practice and Pit stop practice are below the race button.",
        image: "gridline-setup",
        alt: "Race settings with laps, opponents, difficulty and qualifying",
      },
      {
        title: "Race",
        text: "Hold Shift and W on the grid, then let go of Shift when the red lights go out. Steer with A and D and brake with S. C changes the camera, R puts you back on the track and P pauses.",
        image: "gridline-drive",
        alt: "View from the car on the grid with standings, speed and track map",
      },
    ],
  },

  meridian: {
    intro: "A five-step membership application, with a page to check its progress.",
    path: "/",
    noLogin: "Applicants don't need an account. To test it, use made-up details, because the last step sends a real application.",
    steps: [
      {
        title: "Enter your details",
        text: "Name and email are required. The card at the top fills in as you type, and answers are kept on the device if you stop halfway. The next step asks for the address.",
        image: "meridian-you",
        alt: "First step with name and email filled in",
      },
      {
        title: "Choose a membership",
        text: "Pick Individual, Household, Concession or Corporate.",
        image: "meridian-plan",
        alt: "Four membership types with prices",
      },
      {
        title: "Attach documents",
        text: "Add the documents it asks for. A phone photo is fine. Use a blank picture when testing, never a real ID.",
        image: "meridian-documents",
        alt: "Document step asking for a photo ID",
      },
      {
        title: "Check an application",
        text: "Press Check an application at the top right, then enter the reference number and the email used to apply.",
        image: "meridian-status",
        alt: "Status page asking for a reference number and email",
      },
    ],
  },

  hotelstaff: {
    intro: "Hotels post shifts, and hospitality workers apply for them.",
    path: "/",
    loginNote: "These logins don't work yet. The app lost its database, and the demo accounts will be added to the new one.",
    tip: "You can open the front page, but signing in fails until the new database is connected.",
    steps: [
      {
        title: "Open the sign-in window",
        text: "Press Get Started on the front page.",
        image: "hotelstaff-home",
        alt: "Front page with a Get Started button",
      },
      {
        title: "Pick a side",
        text: "Press Demo Worker or Demo Hotel to sign in with one click. Workers look for shifts and apply. Hotels post shifts and accept or reject applications.",
        image: "hotelstaff-login",
        alt: "Sign-in window with Demo Worker and Demo Hotel buttons",
      },
    ],
  },
};
