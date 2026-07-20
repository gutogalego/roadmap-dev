# Setup Checklist Mapping

This file maps the requested setup guidelines to the repository changes.

## 1. Define Stack

Satisfied by:

- `docs/stack.md`
- `docs/decisions/0001-choose-stack.md`
- `package.json`

Decision: Bun, Next.js, React, TypeScript, Tailwind CSS, and Drizzle ORM with SQLite demo migrations.

## 2. Discuss Initial Structure

Satisfied by:

- `docs/architecture.md`
- `AGENTS.md`

Decision: keep the current structure. No `src/` migration was added because the request asked for minimal changes and no code structure change.

## 3. Deployment Shape

Satisfied by:

- `docs/operations.md`
- `README.md`
- `Makefile`

Decision: local development and production build commands are deterministic. HostGator remains a target candidate, but the exact path depends on whether the selected plan supports Node.js apps or static export.

## 4. ORM

Satisfied by:

- `drizzle.config.ts`
- `db/schema.ts`
- `db/index.ts`
- `drizzle/0000_violet_gabe_jones.sql`
- `.env.example`

Decision: add Drizzle ORM as a small demonstration layer. The `users` table is intentionally unused by the roadmap UI.

Note: `@libsql/client` is included as a dev-only migration connector for Drizzle Kit. The typed demo helper still uses Bun SQLite.

## 5. Tests

Satisfied by:

- `lib/browser-progress.test.ts`
- `package.json` test scripts
- `docs/testing.md`
- `.github/workflows/ci.yml`

Decision: use Bun's built-in test runner for now. Add integration and E2E tests when database/API behavior or stable user journeys justify them.

## README Requirements

Satisfied by:

- `README.md`

Includes deterministic setup, run, test, common commands, environment variables, architecture links, contribution links, and security links.

## AGENTS.md Requirements

Satisfied by:

- `AGENTS.md`
- `.github/copilot-instructions.md`

Decision: `AGENTS.md` is the source of truth. Tool-specific instructions point back to it.

## Safe Automation

Satisfied by:

- `.github/workflows/ci.yml`
- `.github/workflows/dependency-review.yml`
- `.github/dependabot.yml`
- `docs/operations.md`
- `SECURITY.md`

Repository settings like branch protection, secret scanning, and CodeQL must still be enabled in GitHub.

## Low-Friction Contribution Flow

Satisfied by:

- `CONTRIBUTING.md`
- `.github/pull_request_template.md`
- `.github/ISSUE_TEMPLATE/`
- `.github/CODEOWNERS`

## Intentionally Not Added Yet

- `LICENSE`: the repo is marked private in `package.json`; choose a license when public distribution is intended.
- `CODE_OF_CONDUCT.md`: add when the repo becomes public or community-facing.
- `.devcontainer/`: useful later, but not necessary for this minimal Bun setup.
- Release workflow, SBOM, and artifact attestations: add when the project starts publishing release artifacts.
- MCP servers: no concrete use case yet.
