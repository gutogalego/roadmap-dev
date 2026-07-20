# Architecture

## System Context

The app is a browser-first roadmap experience. It has no required external services at runtime.

## Main Components

- Frontend: Next.js app route in `app/`, React components in `components/`.
- Roadmap data: Static JSON in `data/roadmap.json`.
- Browser persistence: `lib/browser-progress.ts` stores completion state in `localStorage`.
- ORM demo: `db/schema.ts`, `db/index.ts`, `drizzle.config.ts`, and `drizzle/` migrations define an unused SQLite `users` table.
- Documentation and automation: Root docs, `docs/`, `Makefile`, and `.github/`.

## Data Flow

1. The app renders roadmap areas and topics from `data/roadmap.json`.
2. The user marks topics complete in the browser.
3. Completion state is saved to localStorage.
4. On reload, `lib/browser-progress.ts` loads saved progress.

The Drizzle demo is separate from this flow and exists only to show the migration/access pattern.

## Boundaries

- `app/` owns route-level composition.
- `components/` owns UI behavior and visual states.
- `lib/` owns shared application helpers.
- `data/` owns bundled roadmap content.
- `db/` owns database schema and typed database exports.
- `drizzle/` owns generated SQL migrations and migration metadata.
- `docs/` owns longer-lived project decisions and operating notes.

## Invariants

- The app must run without a database.
- Browser progress must survive reloads in the same browser.
- Local database files must not be committed.
- Documentation should stay aligned with setup commands.

## Known Tradeoffs

- Browser-local progress is simple and cheap, but not shared across devices.
- Drizzle is included before product database usage so the repo can demonstrate migrations early.
- HostGator deployment depends on plan capabilities; local and CI flows are the source of truth for now.
