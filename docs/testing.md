# Testing

## Test Pyramid

- Unit tests cover deterministic helpers and business rules.
- Integration tests should be added when database or API behavior becomes product-critical.
- E2E tests should be added for critical roadmap workflows once the UI stabilizes.

## Current Test Setup

The repo uses Bun's built-in test runner:

```sh
make test
```

The initial test covers browser progress behavior outside the browser runtime.

## Required Before Merge

```sh
make lint
make typecheck
make test
make build
```

`make ci` runs these checks together.

## Required Before Release

- Full CI
- Manual smoke test of the roadmap UI
- Migration check if database schema changed
- Deployment smoke test on the chosen host

## Fixtures And State

Tests should not rely on hidden local state, production credentials, or a developer's browser storage. Database tests should use temporary SQLite files.
