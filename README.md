# job-tracker

[![CI](https://github.com/colby-noah/job-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/colby-noah/job-tracker/actions/workflows/ci.yml)
[![codecov](https://codecov.io/github/colby-noah/job-tracker/graph/badge.svg?token=QILCMMGSFG)](https://codecov.io/github/colby-noah/job-tracker)

A job application tracking web app (in progress). Frontend: React + TypeScript. Backend: Express + PostgreSQL.

## Tech stack

- TypeScript
- React
- Vite
- Vitest
- Express
- PostgreSQL
- Drizzle
- Docker
- ESLint + Prettier
- GitHub Actions

## Getting started

### Prerequisites

- Node 24
- Docker

### Web

Install & run

```sh
cd web
npm install
npm run dev
```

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

### Format, lint, & test

Works in both `web/` and `api/`:

```sh
npm run format
npm run lint
npm run test:run
```
