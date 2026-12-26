# Bintang Projects launcher

The private launcher at **projects.bintangkids.com**: a link to every project, plus a guide with
screenshots, steps and a demo login. It deploys to the Vercel project `bintang-projects`, with
`launcher` as the root directory. It is separate from the Bintang Finance app in this repository.

Every request goes through one function (`api/index.mjs`). Only `public/robots.txt` is served without signing in.

- **Sign-in:** checks the email and password against the shared Bintang account list in Supabase, then
  allows only the user ids in `OWNER_USER_IDS`. If a setting is missing, the site stays locked.
- **Add a project:** add a line to `lib/projects.mjs`.
- **Add a guide:** add an entry to `lib/guides.mjs`, put 1440×900 WebP screenshots in `images/`, and set
  `guide` on the project. Use `noLogin` in place of `loginNote` when the app opens without an account.
- **Demo logins:** set `GUIDE_LOGINS` in the Vercel project settings, then redeploy. **This repository is
  public, so never commit a password or a screenshot of real data.**

```bash
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3200
npm test
```
