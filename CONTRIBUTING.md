# Contributing

## Development Setup

1. Install Bun 1.3.1.
2. Run `make setup`.
3. Run `make dev`.
4. Run `make ci` before opening a pull request.

## Branches

- Create branches from `main`.
- Keep pull requests small and focused.

## Commit Style

Use Conventional Commits:

- `feat: add roadmap filter`
- `fix: preserve selected topic on reload`
- `docs: update setup guide`
- `chore: bump dependencies`

## Pull Requests

Every PR should include:

- Summary
- Test evidence
- Screenshots or logs if UI or behavior changed
- Migration notes if applicable

## Definition Of Done

- Tests added or updated when behavior changes
- Docs updated when setup, architecture, or behavior changes
- `make ci` passes
- No secrets, generated build output, or local database files committed
