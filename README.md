# job-tracker

[![CI](https://github.com/colby-noah/job-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/colby-noah/job-tracker/actions/workflows/ci.yml)
[![codecov](https://codecov.io/github/colby-noah/job-tracker/graph/badge.svg?token=QILCMMGSFG)](https://codecov.io/github/colby-noah/job-tracker)

Track your job applications in one place: save postings, log when you applied, and keep salary and location details together.

**Live demo:** https://job-tracker-ysx3.onrender.com/ (click **Try the demo**, no sign-up needed)

> Hosted on Render's free tier, so the first load can take ~20 seconds while the server wakes up. Demo data resets nightly.

![Job tracker demo](docs/job-tracker-demo.png)

## Features

- **Accounts:** register, log in, and log out. Passwords are hashed with argon2, and sessions use a JWT in an httpOnly cookie.
- **Try the demo:** one click logs in to a shared demo account with sample jobs (reset nightly).
- **Private data:** each user sees and changes only their own jobs, enforced in the API and covered by integration tests.
- **Track jobs:** add, edit, and delete applications with company, title, work model (onsite/hybrid/remote), experience level, location, salary range, posted and applied dates, and a posting link.
- **Validation:** required fields are checked in the form, and every request is validated on the server with Zod.
- **Light and dark mode:** follows your system theme.

## Tech stack

- **Frontend:** React, TypeScript, Vite, MUI
- **Backend:** Express 5, TypeScript, Zod, argon2 + JWT cookies
- **Database:** PostgreSQL, Drizzle ORM (migrations), Docker Compose for local dev
- **Testing:** Vitest, React Testing Library, Supertest (against a real Postgres)
- **CI/CD & hosting:** GitHub Actions, Codecov, Render, Neon

## Getting started

### Prerequisites

- Node 24
- Docker

### API

```sh
docker compose up -d
cd api
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

### Web

Install & run

```sh
cd web
npm install
npm run dev
```

The seed creates a demo account (`demo@tracker.example` / `demo-password`) with sample jobs. Open http://localhost:5173 and click **Try the demo**.

### Format, lint, & test

Before running API tests the first time, create and migrate the test database:

```sh
docker compose exec db createdb -U tracker tracker_test
cd api && npm run db:migrate:test
```

Works in both `web/` and `api/`:

```sh
npm run format
npm run lint
npm run test:run
```
