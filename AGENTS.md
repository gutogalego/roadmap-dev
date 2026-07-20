# AGENTS.md

## Project Overview

This repo is a Bun + Next.js roadmap app. The UI reads static roadmap content from `data/roadmap.json`, stores user progress in browser `localStorage`, and includes a small Drizzle ORM SQLite demo with an unused `users` table.

## Setup

- Install dependencies: `make setup`
- Start dev server: `make dev`
- Run all checks: `make ci`

## Commands

- Format: `make format`
- Format check: `make format-check`
- Lint: `make lint`
- Typecheck: `make typecheck`
- Unit tests: `make test`
- Production build: `make build`
- Generate DB migrations: `make db-generate`
- Apply DB migrations locally: `make db-migrate`

## Architecture

- App routes live in `app/`.
- React components live in `components/`.
- Shared browser/app helpers live in `lib/`.
- Roadmap content lives in `data/roadmap.json`.
- Drizzle schema and DB demo helpers live in `db/`.
- SQL migrations live in `drizzle/`.
- Documentation lives in `docs/`.
- Tests live next to code as `*.test.ts` or `*.test.tsx`.

## Coding Rules

- Prefer small, focused changes.
- Do not move app folders unless the task explicitly asks for a restructure.
- Do not introduce new dependencies without explaining why.
- Keep the roadmap UI browser-first unless the task explicitly asks for server persistence.
- Update tests and docs when behavior changes.
- Do not modify generated build output or local database files.

## Validation Rules

Before opening a PR, run:

```sh
make ci
```

If a check cannot be run locally, explain why in the PR.

## Security Rules

- Never commit secrets.
- Use `.env.example` for required environment variables.
- Do not log tokens, passwords, API keys, or personal data.
- Keep local SQLite files out of git.

## PR Expectations

- Include a summary.
- Include test evidence.
- Mention migrations, breaking changes, or follow-up work.
