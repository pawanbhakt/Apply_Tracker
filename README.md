# ApplyTrack

One place to see jobs, apply, track every application and which CV was used,
tailor your CV honestly, and celebrate wins with a community — for every
field, in every country.

**Live product, v1.** Plans: Starter £0 / Pro £9/mo / Team £24/mo.
Points: +1 per application, +5 for hitting your daily goal, +25 for a
50-application day. Streaks and badges included.

## What v1 does — and what it honestly does not

- **Accounts are real.** Email + password sign-up, session cookies, plans,
  daily goal, owner account exempt from plan limits.
- **Dashboard:** scoreboard (applied today, tracked total, points/level/streak,
  daily-goal progress), pipeline by status, breakdown by job board.
- **Applications tracker:** log applications, record which CV was used,
  statuses applied / shortlisted / assessment / interview / offer / rejected.
- **Job board:** searches live listings through Adzuna when keys are set
  (`ADZUNA_APP_ID` / `ADZUNA_APP_KEY`), ranked by CV-keyword overlap, with
  save and one-tap “I applied — log it”. Jobs everywhere, all countries,
  all fields. **There is no LinkedIn API for all jobs** — nothing here claims
  one. Without Adzuna keys the board says so instead of inventing listings.
- **CV library + tailoring studio:** paste a CV and a job description, get a
  tailored CV. It only reorders/reframes your real CV — skills the job asks
  for that are not on your CV are listed as **gaps, never added**.
  Limits (server-enforced): Free 1/day, Pro/Team 7/day.
- **Assisted Apply:** finds matches, shows them, and waits for **your
  approval** before logging anything. Honest wording throughout: it gets you
  one tap away from applying — it **cannot submit applications on external
  job boards for you**, and this app never claims otherwise.
  Limits: Free 2/day, Pro/Team 10/day.
- **Community:** public posts feed (text + image URL) — the start of the
  LinkedIn-like vision. Good news welcome; do not share offer letters or
  documents. The feed shows **only posts written by members** — job listings
  and closing deadlines never appear here; they live on the Jobs tab and in
  the Applications tracker.
- **Admin (owner only):** overview, edit Pro/Team prices, feature switches,
  announcements, CSV export of all applications, website analytics
  (visitors/signups/logins today, 14-day table, conversion, latest signups).
- **v1 has NO public Gmail sync.** Applications are logged manually.
  Automatic Gmail import needs Google verification + a security assessment
  first — it is a documented future step, not built here.
- **No payments are wired yet.** Plan switching in-app only records a
  preference. Stripe comes after hosting — no Stripe keys exist in this repo.

## Tech

Next.js 14 (App Router, TypeScript) + Postgres via Prisma. Deployed on
Render as a **Web Service + managed Postgres** — a static site cannot run
accounts, a database or payments, so do not deploy this as a Static Site.

## Deploy on Render (exact steps)

1. In Render: **New → Web Service**, choose this repository
   (`pawanbhakt/apply_tracker`), branch `main`.
   Or use the Blueprint: **New → Blueprint**, pick this repo — `render.yaml`
   creates the web service **and** the Postgres database together.
2. Render sets `DATABASE_URL` automatically from the linked database.
   Set `NEXTAUTH_SECRET` to a long random string (Render can generate one).
   Set `OWNER_EMAIL` to the owner account email (default
   `pawanbhakt171@gmail.com`).
3. Optional: set `ADZUNA_APP_ID` and `ADZUNA_APP_KEY` (free at
   developer.adzuna.com) and `ADZUNA_COUNTRY` (default `gb`) to enable live
   job search. Without them the job board shows an honest “no source
   connected” state.
4. Build command: `npm install && npx prisma migrate deploy && npm run build`
   Start command: `npm start`
5. Open the service URL, create the owner account first (the first account
   created becomes owner; `OWNER_EMAIL` also grants owner rights), and check
   the Admin tab.

## Run locally

```bash
cp .env.example .env        # fill in DATABASE_URL (local Postgres) + NEXTAUTH_SECRET
npm install
npx prisma migrate deploy   # or: npx prisma migrate dev
npm run dev                 # http://localhost:3000
```

## After hosting: Stripe

Stripe comes next, in this order: live site first (Stripe wants to see it),
then a Stripe account in the owner's business name, then wire checkout.
Until then, no one can actually pay.
