# Environment variables (monorepo)

This monorepo uses a root-level `.env` for shared defaults, while allowing package-level overrides with package-local `.env` files. The loading order is:

1. Monorepo root `.env` (e.g., `golinks/.env`)
2. Package-level `.env` (e.g., `packages/database/.env`)

Later files override earlier values.

## Variables

- DATABASE_URL
  - Path to the SQLite-compatible file used by the sql.js backend.
  - Relative paths are resolved against the database package root (`packages/database`).
  - Default: `data/golinks.db` under `packages/database/`.
  - Examples:
    - Absolute: `/absolute/path/to/golinks.db`
    - Relative: `data/golinks.db`

- PORT
  - The HTTP port used by `apps/server`.
  - Default: `3333`.

## Examples

Root `.env` example (create `golinks/.env`):

```
# Database file path (relative to packages/database/ when not absolute)
DATABASE_URL=data/golinks.db

# API server port
PORT=3333
```

Package-local override (optional), e.g. `packages/database/.env`:

```
# Use a different DB for local experiments
DATABASE_URL=data/golinks.dev.db
```

## Notes
- `packages/database/src/scripts/run.ts` automatically loads `.env` from the monorepo root (detected via `turbo.json` or `pnpm-workspace.yaml`) and then the package-level `.env`.
- The database library exports `resolvedDbPath`, so scripts should not duplicate path resolution logic.
- The web app and server can continue to rely on `process.env.PORT` and other envs without caring about where the `.env` lives.
