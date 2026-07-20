# Security

## Supported Versions

This repository is experimental. Security fixes should target the default branch unless a release branch is introduced.

## Reporting A Vulnerability

Report vulnerabilities privately to the repository owner. Do not open a public issue for secrets, authentication bypasses, data exposure, or supply-chain concerns.

## Secret Handling

- Never commit `.env` files.
- Keep required environment variable names in `.env.example`.
- Store production secrets only in the deployment platform or GitHub environment secrets.
- Do not log tokens, passwords, API keys, or personal data.
- Keep local SQLite files ignored by git.
