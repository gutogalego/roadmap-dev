# ADR 0001: Choose Initial Stack

## Status

Accepted

## Context

The project is an interactive software engineering roadmap. The current app already uses Bun, Next.js, React, TypeScript, Tailwind CSS, static JSON content, and browser-local progress persistence.

The setup should be friendly to humans and coding agents, with deterministic commands, documented conventions, and minimal structural churn.

## Decision

Use the existing Bun + Next.js + React + TypeScript stack and add Drizzle ORM with SQLite as a demonstration layer.

The ORM demo contains a single unused `users` table so the repo can show migrations, type-safe schema declarations, and SQL-like access without changing the browser-first product behavior.

## Consequences

- Local setup remains small and fast.
- The app still runs without a database.
- `db/` and `drizzle/` now document the preferred ORM/migration pattern.
- Future server persistence should build on this pattern instead of inventing a new one casually.
- HostGator deployment must be validated against the selected plan's support for Node.js apps or static export.
