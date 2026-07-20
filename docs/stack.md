# Stack

## Product Constraints

- What are we building? An interactive software engineering roadmap for browser users.
- Who uses it? Learners planning and tracking study progress.
- Latency, scale, compliance, budget, hosting constraints? Static content and browser-local progress keep runtime costs low. No regulated data should be stored in the current app.

## Runtime And Language

- Language: TypeScript
- Runtime version: Bun 1.3.1, with Node.js 20+ compatibility for Next.js
- Package manager: Bun
- Framework: Next.js 14 with React 18
- Styling: Tailwind CSS
- Database: SQLite demo only, using Drizzle ORM and Bun SQLite
- Queue/background jobs: None
- Cache: Browser and framework defaults only
- Hosting/deployment target: Local development first; production target should be any Next.js-capable host. HostGator is possible only on plans that support Node.js app hosting or a compatible static export path.

## ORM

Drizzle ORM is included to demonstrate the preferred pattern for migrations, SQL-like access, and type safety. The current roadmap UI does not use the database. The only schema is an unused `users` table in `db/schema.ts`, with migrations in `drizzle/`.

`db/index.ts` demonstrates Bun SQLite access. `@libsql/client` is present as a dev-only connector so Drizzle Kit can apply local SQLite migrations.

Add application database usage only when the product needs shared accounts, server-synced progress, admin editing, analytics, or other server-side mutable data.

## Testing

- Unit: Bun test runner
- Integration: Not added yet
- E2E: Not added yet
- Contract/API: Not applicable yet
- Performance: Not added yet

## Observability

- Logging: Browser console and Next.js runtime logs
- Metrics: Not added yet
- Tracing: Not added yet
- Error reporting: Not added yet

## Non-Goals

- We are not restructuring the app into `src/`.
- We are not adding server accounts or replacing browser-local progress.
- We are not adding a production database.
- We are not optimizing for multi-tenant scale yet.
