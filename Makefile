.PHONY: setup dev build start test lint typecheck format format-check db-generate db-migrate db-push ci

setup:
	bun install --frozen-lockfile

dev:
	bun run dev

build:
	bun run build

start:
	bun run start

test:
	bun run test

lint:
	bun run lint

typecheck:
	bun run typecheck

format:
	bun run format

format-check:
	bun run format:check

db-generate:
	bun run db:generate

db-migrate:
	bun run db:migrate

db-push:
	bun run db:push

ci:
	bun run ci
