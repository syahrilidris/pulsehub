# Bintang super app

One private sign-in for every project, with a guide to each (screenshots, steps and a demo login).
Projects marked `embed` open inside it, each in its own frame from its own address, so every project keeps
its own code, database and releases. The rest open in a new tab. It deploys to the Vercel project `bintang-projects`, with
`launcher` as the root directory. It is separate from the Bintang Finance app in this repository.

Every request goes through one function (`api/index.mjs`). Only the files in `public/` (font, app icons, manifest, robots.txt) are served without signing in.

- **Sign-in:** checks the email and password against the shared Bintang account list in Supabase, then
  allows only the user ids in `OWNER_USER_IDS`. If a setting is missing, the site stays locked.
- **Add a project:** add a line to `lib/projects.mjs` and an icon to `lib/icons.mjs`.
- **Open a project inside the super app:** set `embed`. Both must be on `bintangkids.com`, or the browser
  won't send the project's sign-in cookie. For the same reason, a preview on a `vercel.app` address can show
  embedded projects but not keep them signed in.
- **Add a guide:** add an entry to `lib/guides.mjs`, put 1440×900 WebP screenshots in `images/`, and set
  `guide` on the project. Use `noLogin` in place of `loginNote` when the app opens without an account.
- **Demo logins:** set `GUIDE_LOGINS` in the Vercel project settings, then redeploy. **This repository is
  public, so never commit a password or a screenshot of real data.**

```bash
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3200
npm test
```
