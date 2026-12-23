# Bintang Finance

Bintang Finance is one dashboard for **personal finance**, **wellness & habits** and **unified analytics**. It is built with the Next.js App Router (TypeScript), Supabase Auth, and Supabase Postgres with Row Level Security, and it deploys to Vercel.

Live at **https://finance.bintangkids.com**.

| Module | What you get |
| --- | --- |
| Overview (`/`) | Net worth, monthly cashflow, best active habit streak, 7-day average sleep, today's habits, recent transactions, a cross-module trend chart and a quick-add modal (transaction, habit toggle, workout) |
| Finance (`/finance`) | Account cards with live balances, income vs expense chart, budget bars (warning at 85% or more, alert over 100%), a filterable and paginated transactions table, savings goals, statement import and CSV export |
| Wellness (`/wellness`) | Optimistic daily habit checklist with streaks, check-in sliders (mood, energy, sleep, water, journal note), workout log and weekly chart |
| Analytics (`/analytics`) | 7d / 30d / 90d selector, cumulative cashflow and savings-rate charts, expense donut, habit heatmap, correlation scatter (spending vs mood, sleep vs habits, sleep vs mood) and CSV downloads |
| Settings (`/settings`) | Profile, currency, timezone, dark/light/system theme, guarded sample-data loader |

## Stack

- Next.js 16 App Router with Cache Components (authenticated content streams in behind `<Suspense>` with skeletons)
- `@supabase/ssr` cookie sessions: `createServerClient` in `src/lib/supabase/server.ts`, `createBrowserClient` in `src/lib/supabase/client.ts`, session refresh in `src/proxy.ts` (Next 16's name for middleware)
- Server Actions with Zod validation and `revalidatePath` in `src/actions/`
- Tailwind CSS v4, shadcn/ui-style primitives on Radix (`src/components/ui/`), Recharts, Sonner toasts, next-themes
- Postgres functions for the heavy lifting: `monthly_finance_summary`, `budget_progress`, `habit_streaks`, `set_habit_log`, `daily_metrics`, `cross_domain_summary`, `import_statement`, `seed_demo_data`

```
src/
  app/(auth)/login, register     sign-in and sign-up
  app/auth/callback/route.ts     email confirmation / PKCE code exchange
  app/(app)/                     protected dashboard: /, finance, wellness, analytics, settings
  app/api/health/route.ts        health check
  app/api/analytics/export/      authenticated CSV export (?module=finance|wellness&range=7d|30d|90d|all)
  actions/                       server actions: auth, finance, wellness, profile
  components/                    ui primitives, charts, quick-add, page sections
  lib/supabase/                  client.ts, server.ts, middleware.ts
  lib/data.ts                    server-only data loaders
  lib/statements/                PDF statement readers, category suggestions and their tests
supabase/
  migrations/                    schema, RLS, functions, signup trigger, demo generator
  seed.sql                       local demo user + 90 days of deterministic data
```

## Database and security

Every table references `auth.users(id) ON DELETE CASCADE`, has RLS enabled, and has `SELECT`, `INSERT`, `UPDATE` and `DELETE` policies scoped to `auth.uid()`:

- `profiles` (auto-created on signup by a trigger, along with default categories and a first account)
- Finance: `accounts`, `categories`, `transactions`, `budgets`, `savings_goals`
- Wellness: `habits`, `habit_logs` (unique on `habit_id, logged_date`, so toggles are idempotent), `wellness_checkins`, `workouts`
- Analytics: `analytics_events` (module, event name, JSONB properties), written by server actions and the CSV export

Child tables use composite foreign keys (`(account_id, user_id) → accounts(id, user_id)` and similar), so a user can't attach rows to another user's account, category or habit even though foreign-key checks bypass RLS. Reporting functions and the `account_balances` view run as the caller (`security invoker`), so RLS still applies. The demo generator lives in a non-exposed `private` schema.

### Sharing a Supabase project with another app

Bintang Finance is designed to live alongside another app in the same Supabase project (it currently shares `bintangclass-db`):

- Internal functions live in their own `pulsehub_private` schema, so they never overwrite another app's `private` helpers.
- The signup trigger (`pulsehub_on_auth_user_created`) only bootstraps users whose metadata has `app = "pulsehub"`, which Bintang Finance's sign-up form sets. Users who signed up through the other app get their Bintang Finance profile, default categories and first account lazily, the first time they open Bintang Finance (`public.pulsehub_ensure_profile()`).
- Auth users are shared: an account from the other app can sign in to Bintang Finance, and the other way round.
- Auth email templates and the Site URL are project-wide, so add Bintang Finance's callback URLs to the redirect allow list (below) rather than changing the Site URL.

The app only ever uses the **publishable (anon) key**. The service-role or secret key is not read anywhere and must never be added to `NEXT_PUBLIC_*` variables.

## Importing statements

**Finance → Import statement** reads a PDF statement, shows every row for checking, and saves the ones you keep.

- **Supported:** Maybank savings and current account statements from Maybank2u, and Touch 'n Go card statements (the current "Customer Transactions Statement" and the older portal printout). Scans, credit card statements and Touch 'n Go eWallet history are not supported.
- **Privacy:** the PDF is parsed in the browser with `pdfjs-dist`. The file, its password and the full account number are never sent to the server. The rows are, first to check for duplicates and then to save the ones you keep. New accounts are named with the last four digits.
- **Checks:** each row's amount must explain the change in the running balance, and the totals must match the statement's own. Anything that doesn't add up is shown before saving.
- **Repeat imports:** every row gets a SHA-256 fingerprint (`transactions.import_key`, unique per user), so importing the same statement twice adds nothing. Rows that look like a hand-entered transaction are flagged and left unticked.
- **Transfers:** rows with `is_transfer` change account balances but are left out of income, spending, budgets and analytics. Card reloads, transfers to the holder's own name and refunded card holds are suggested as transfers.

To support another bank, add a reader next to `src/lib/statements/maybank.ts` that returns a `Statement`, and register it in `parse.ts`. **Never commit a real statement**: tests build made-up ones from coordinates.

## Local development

```bash
cp .env.example .env.local          # fill in your Supabase URL and publishable key
npm install
npm run dev
```

With the Supabase CLI and Docker you can run everything locally:

```bash
npx supabase start                  # local stack, applies migrations and seed.sql
npx supabase status                 # shows the local URL and publishable key for .env.local
```

The seed creates `demo@pulsehub.local` / `pulsehub-demo` with 90 days of sample data. **Don't run `seed.sql` against production**: it creates a user with a known password. On a hosted project, new users can load the same sample data once from the Overview or Settings page (`seed_demo_data()` refuses if the account already has data or was seeded before).

Apply migrations to a hosted project with `npx supabase link --project-ref <ref>` and `npx supabase db push`.

### Checks

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

## Deploying on Vercel

1. Import the GitHub repo into Vercel (framework preset: Next.js).
2. Add these environment variables for **Production** and **Preview**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
3. Every pull request gets a Preview Deployment. `GET /api/health` reports `supabaseConfigured: true` when the variables are set.

### Supabase Auth redirect URLs

In the Supabase dashboard, open **Authentication → URL Configuration** and set:

| Setting | Value |
| --- | --- |
| Site URL | `https://<your-production-domain>` (if the project is shared, leave the other app's Site URL and only add the redirect URLs) |
| Redirect URLs | `https://<your-production-domain>/auth/callback` |
| | `https://*-<your-vercel-team-slug>.vercel.app/auth/callback` (Preview Deployments) |
| | `http://localhost:3000/auth/callback` (local development) |

Sign-up emails link to `/auth/callback?next=/`, which exchanges the code (PKCE) or verifies the `token_hash`, sets the session cookie and redirects into the app. If email confirmation is turned off, sign-up signs the user in immediately.
