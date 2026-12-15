# TrialScope

Search and track obesity clinical trials from ClinicalTrials.gov, and see what changed each week.

**Live site:** https://trialscope-theta.vercel.app  
**Data pipeline:** [clinical-trials-landscape](https://github.com/vibinprabhutr-cloud/clinical-trials-landscape)

## Problem

ClinicalTrials.gov lists more than 15,000 obesity studies, but it shows each trial only as it is today.
Business-development and competitive-intelligence teams need to know what *changed*: which trials
started recruiting, whose completion date slipped, which results were posted, especially for the
sponsors and drugs they follow. Doing that by hand means re-reading registry pages every week.

TrialScope downloads the whole obesity landscape every week, records every difference from the
previous download, and lets anyone search the trials and follow a personal watchlist. No account needed.

## Features

- **Search** more than 15,000 trials by text (title, sponsor, NCT ID or drug), phase, drug and active status.
  Filters live in the URL, so a search can be bookmarked or shared, and results are paginated.
- **What changed:** each load is compared with the one before. New trials, status and phase changes,
  moved start and completion dates, enrollment changes and posted results are listed by category.
- **Watchlist:** choose sponsors, drugs and NCT IDs, then view only the changes that affect them.
  The choices are kept in httpOnly cookies and checked against allow-lists, so no login is needed.
- **Drug and sponsor pages:** 23 drugs matched by generic name, brand name and development code
  (semaglutide also finds Wegovy, Ozempic and Rybelsus), and 15 sponsors whose subsidiaries'
  registrations are grouped together (AstraZeneca includes MedImmune).

## Architecture

```mermaid
flowchart TD
    A[ClinicalTrials.gov API v2] -->|"weekly GitHub Actions run:<br>ingest, transform, load"| B[("Neon PostgreSQL 18<br>AWS Singapore")]
    B -->|"read-only role,<br>pooled connection"| C["Next.js on Vercel<br>functions in Singapore"]
    C --> D[Browser]
```

| Layer | Tools | Notes |
|---|---|---|
| Pipeline ([separate repo](https://github.com/vibinprabhutr-cloud/clinical-trials-landscape)) | Python 3.11, requests, pandas, psycopg 3, GitHub Actions | Each load is one transaction using `COPY`. It refuses to load if the trial count drops by more than 5% (a broken download), and SQL compares old and new rows to fill `trial_changes`. Runs every Monday; the database password is an encrypted Actions secret. |
| Database | Neon serverless PostgreSQL 18 | The website signs in as `trialscope_web`, a role that can only read, through Neon's connection pooler. The role is created by a SQL script kept in the pipeline repo. |
| Web app | Next.js 16 (App Router, React Server Components, Server Actions), TypeScript, Tailwind CSS 4, node-postgres | Partial prerendering: the page shell is served from Vercel's edge, and database results stream in from functions pinned to the database's region (`vercel.json`). All SQL is parameterised. |
| Quality | Vitest (22 unit tests), ESLint, GitHub Actions CI | Every push to `main` and every pull request runs lint, tests, a production build and a Docker build. |
| Packaging | Docker | Multi-stage image on Node 24, using Next.js standalone output and a non-root user. |

## Key findings

- **The registry moves faster than anyone can follow by hand.** Between the downloads of 10 and
  12 December 2026, TrialScope recorded **90 changes** in two days: 14 new trials, 26 status changes,
  18 start dates and 16 completion dates moved, 13 enrollment changes, 2 sets of results posted and
  1 phase change.
- **The field is getting crowded and commercial.** Industry sponsored 31% of obesity trials starting
  in 2026, up from 10% in 2021.
- **Two companies dominate.** Novo Nordisk and Eli Lilly run 26% of the 506 active industry trials.
- **Industry research has gone global.** The share of industry trials with a site in China rose from
  5% (2017–21) to 27% (2022–26).

The landscape figures come from the pipeline repo's [one-page brief](https://github.com/vibinprabhutr-cloud/clinical-trials-landscape/blob/main/docs/landscape_brief.md), which links each number to its SQL query.

## How to run

You need Node.js 24 and a PostgreSQL database filled by the
[pipeline](https://github.com/vibinprabhutr-cloud/clinical-trials-landscape), with the read-only role
from its `sql/web_role.sql`.

```bash
git clone https://github.com/vibinprabhutr-cloud/trialscope.git
cd trialscope
npm ci
cp .env.example .env.local   # then fill in PGPASSWORD; for Neon also set PGHOST and PGSSLMODE=require
npm run dev                  # http://localhost:3000
```

Checks, the same ones CI runs:

```bash
npm run lint
npm test
npm run build
```

With Docker:

```bash
docker build -t trialscope .
docker run --rm -p 3000:3000 --env-file .env.local trialscope
# for a database on your own machine, add: -e PGHOST=host.docker.internal
```

**Deploying:** import the repository into Vercel and set `PGHOST` (Neon's pooled host), `PGDATABASE`,
`PGUSER`, `PGPASSWORD` and `PGSSLMODE=require`. `vercel.json` runs the functions in Singapore, next to the database.
