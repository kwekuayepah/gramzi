# Gramzi

A daily Wordle-style word game for people in tech and startups. Guess the word in six
tries, unlock clues as you go, then read a short explainer of the concept.

No backend, no database, no accounts. Everything runs in the browser.

## Commands

```bash
npm run dev        # local development at http://localhost:3000
npm test           # unit tests (Vitest)
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # production build
```

## Where things live

| Path | What it holds |
| --- | --- |
| `lib/config.ts` | Every tunable value: max guesses, clue schedule, start date, storage keys |
| `lib/words.ts` | The word list and all its copy. The order is the schedule |
| `lib/*.ts` | Game logic as pure TypeScript with no React, one test file each in `tests/` |
| `hooks/` | `usePuzzleNumber` (which day it is) and `useGame` (state and keyboard input) |
| `components/` | Rendering only; they forward events to the hook |

## Accounts (optional)

Playing never needs an account. Signing in (Google, or a link sent by email) saves a
player's results to a PostgreSQL database so their streak follows them across devices.
With no environment variables set, the sign-in options simply do not appear and
everyone plays as a guest.

Where things live:

- `lib/db/` is the only code that talks to the database (Drizzle ORM). The schema is
  `lib/db/schema.ts`; migrations are in `drizzle/`. It is plain PostgreSQL, so moving
  host means changing `DATABASE_URL` and nothing else.
- `lib/auth/` is the sign-in setup (Better Auth, running inside this app).
- `app/actions/account.ts` is every request the browser can make. Each one checks the
  session, applies a rate limit, validates its input, and touches only that person's rows.
- `lib/streaks.ts`, `lib/results.ts` and `lib/usernames.ts` are pure logic with tests.
  Game logic in `lib/` never imports `lib/db` or `lib/auth`; a test enforces that.

### Run it locally

```bash
# 1. A throwaway database (needs Docker)
docker run -d --name gramzi-pg -e POSTGRES_PASSWORD=localdev -e POSTGRES_DB=gramzi \
  -p 54329:5432 postgres:17-alpine

# 2. Settings
cp .env.example .env.local
#    DATABASE_URL=postgres://postgres:localdev@localhost:54329/gramzi
#    BETTER_AUTH_URL=http://localhost:3000
#    BETTER_AUTH_SECRET=<output of: openssl rand -base64 32>
#    MAGIC_LINK_DEV_LOG=1     (prints sign-in links in the terminal, no email needed)

# 3. Create the tables, then start
npm run db:migrate
npm run dev
```

Restart `npm run dev` after changing `.env.local`. To also run the database tests:
`TEST_DATABASE_URL=postgres://postgres:localdev@localhost:54329/gramzi npm test`.

### Changing the database

Edit `lib/db/schema.ts`, run `npm run db:generate -- --name=what_changed`, add a comment
at the top of the new file in `drizzle/` saying what it does, then `npm run db:migrate`.
Commit the migration. Never edit a migration that has already been applied anywhere.

### Set up production (one-off checklist)

**1. Database (Supabase, used only as PostgreSQL)**

1. Create a project at supabase.com and choose a database password.
2. Open the project, click **Connect**, and copy two connection strings, putting your
   password in each (percent-encode any special characters):
   - **Transaction pooler** (port `6543`, user `postgres.<project-ref>`). This is `DATABASE_URL`.
   - **Direct connection** (port `5432`, host `db.<project-ref>.supabase.co`). This is
     `DATABASE_URL_DIRECT`. It is IPv6 only; if your network cannot reach it, use the
     **Session pooler** string (port `5432`) instead.
3. Put both in `.env.local` and run `npm run db:migrate` once from your machine. Run it
   again whenever a new migration is added.

Do not switch on Supabase Auth or Row Level Security for these tables; the app does
not use either. Access is enforced in `app/actions/account.ts`.

**2. Google sign-in**

1. In Google Cloud Console, create (or pick) a project, then **APIs & Services →
   OAuth consent screen**: app name Gramzi, your support email, privacy policy
   `https://gramzi.vercel.app/privacy`. Publish the app, or only listed test users can sign in.
2. **Credentials → Create credentials → OAuth client ID → Web application**.
3. Authorised JavaScript origins:
   `http://localhost:3000`, `https://gramzi.vercel.app`, `https://gramzi.app`, `https://www.gramzi.app`
4. Authorised redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://gramzi.vercel.app/api/auth/callback/google`
   - `https://gramzi.app/api/auth/callback/google`
   - `https://www.gramzi.app/api/auth/callback/google`
5. Copy the client ID and secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

**3. Email sign-in links (Resend)**

1. At resend.com, add the domain `gramzi.app` and create the DNS records it lists
   (SPF and DKIM). Wait until it shows as verified.
2. Create an API key with sending access. That is `RESEND_API_KEY`.
3. Set `EMAIL_FROM` to an address on that domain, e.g. `Gramzi <login@gramzi.app>`.

Until the domain is verified, leave `RESEND_API_KEY` unset: the email option stays
hidden and Google still works.

**4. Environment variables in Vercel** (Project → Settings → Environment Variables,
Production only)

| Name | Value |
| --- | --- |
| `DATABASE_URL` | the transaction pooler string (port 6543) |
| `BETTER_AUTH_SECRET` | a new `openssl rand -base64 32` (not the local one) |
| `BETTER_AUTH_URL` | `https://gramzi.vercel.app` (change to `https://gramzi.app` when that is the main address) |
| `AUTH_ALLOWED_HOSTS` | `gramzi.vercel.app,gramzi.app,www.gramzi.app` |
| `GOOGLE_CLIENT_ID` | from step 2 |
| `GOOGLE_CLIENT_SECRET` | from step 2 |
| `RESEND_API_KEY` | from step 3 (optional) |
| `EMAIL_FROM` | `Gramzi <login@gramzi.app>` (optional) |

`DATABASE_URL_DIRECT` and `MAGIC_LINK_DEV_LOG` are for your machine only; do not add them.

**5. Redeploy.** The sign-in options are decided when the site is built, so they appear
only after a deploy that follows adding the variables.

## Theme

`app/globals.css` is the single source of truth for colours, type, radius and motion.
Change a value there once and every component follows; components only use the classes
it generates (`bg-surface`, `text-muted`, `rounded-card`, `tile-correct`, ...).
`lib/brand.ts` repeats the few brand values that generated images need, and a test fails
if the two drift apart. Run the dev server and open `/styleguide` to see every token in
light and dark side by side (that page does not exist in production).

## Common changes

- **Add words:** append to the end of `lib/words.ts`. Never insert or reorder, because
  that changes which word lands on which day. `npm test` checks every entry.
- **Set the launch date:** change `EPOCH_DATE` in `lib/config.ts` to the UTC date of
  puzzle #1. Changing it after launch renumbers every puzzle.
- **Change difficulty:** edit `MAX_GUESSES` or `CLUE_SCHEDULE` in `lib/config.ts`.

## How the daily word works

The puzzle number is the count of UTC days since `EPOCH_DATE`, so everyone gets the same
word and it changes at midnight UTC. The list wraps around when it runs out. Because
there is no server, the answers ship with the page.
