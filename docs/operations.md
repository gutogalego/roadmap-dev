# Operations

## Local Development

```sh
make setup
make dev
```

## Production Build

```sh
make build
make start
```

## HostGator Notes

HostGator can be used only if the selected plan supports the app's runtime needs.

- For Node.js-capable hosting, build the app, set production environment variables, and run the Next.js start command through the host's process manager.
- For static hosting, first confirm the app can be exported with the selected Next.js settings. Do not assume static export until it is tested.

## Environment Variables

- `DB_FILE_NAME`: local SQLite file for the ORM demo
- `NEXTAUTH_URL`: base URL used by metadata defaults

Production secrets should live in the deployment platform or GitHub Environments, not in repository files.

## GitHub Settings To Enable

These are repository settings, not files that can be fully enforced from the codebase:

- Require pull requests before merge.
- Require at least one approval.
- Require status checks to pass.
- Require branches to be up to date before merge.
- Require conversation resolution.
- Block force pushes and branch deletions on `main`.
- Enable secret scanning and push protection.
- Enable Dependabot security updates.
- Enable CodeQL/default code scanning where available.

## Dependency Updates

Dependabot is configured in `.github/dependabot.yml` for package and GitHub Actions updates.
