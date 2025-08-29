# Go Links Monorepo

A Google-style go/links service built with Node.js, TypeScript, React (Vite), and SQLite (via sql.js). Create short, memorable links that redirect to longer URLs.

Monorepo layout:

- `apps/server` — Express API and redirector (serves built web in production)
- `apps/web` — React + Tailwind UI (Vite)
- `packages/database` — SQLite (sql.js) wrapper, migrations, setup utilities

Tooling:

- Package manager: pnpm
- Orchestration: Turborepo

## Prerequisites

- Node.js 18+
- pnpm (install with: `npm i -g pnpm`)

## Install

```bash
pnpm install
```

## Quick start (new local setup)

```bash
pnpm install
sudo pnpm setup    # seeds DB, updates /etc/hosts, creates .env
pnpm launch        # runs web, server, and local reverse proxy
```

What `pnpm setup` does:

- Initializes the SQLite database and schema via `@golinks/database`
- Writes a managed block to `/etc/hosts` mapping go-hosts to a separate loopback IP (default `127.0.0.2`)
- Creates a repo-root `.env` (from `.env.example` or defaults) with:
  - `LISTEN_HOST` (default `127.0.0.2`)
  - `LISTEN_PORT=80`
  - `ALLOWED_HOSTS=go,go.local,golinks.local`
  - `TARGET_PORT=3333`

Note: modifying `/etc/hosts` and binding to port 80 require admin privileges, hence `sudo`.

## Environment variables

Both the server and the database package read env via `dotenv`.

- Optional in development; sensible defaults are used.
- To customize, create `.env` files in:
  - `apps/server/.env` (picked up by the server)
  - `packages/database/.env` (picked up by the database package)

Common variables:

```
PORT=3333                # Server port (apps/server)
NODE_ENV=development     # Node environment
DATABASE_URL=./data/golinks.db  # Path relative to packages/database (or absolute)
```

Notes:

- If `DATABASE_URL` is not set, the database defaults to `packages/database/data/golinks.db` and is created automatically.

## Development

Run web and server in parallel (two terminals):

```bash
# Terminal 1: Web (Vite)
pnpm -F @golinks/web dev

# Terminal 2: Server (ts-node)
pnpm -F @golinks/server dev
```

URLs:

- Web UI (Vite): http://localhost:5173
- API base: http://localhost:3333
- Go redirects: http://localhost:3333/go/<name>

In development, the server does not serve the Vite dev UI; use the Vite URL for the frontend.

## Production (local)

Build web, then build and start the server (which serves the built UI):

```bash
# Build all
pnpm build

# Start server (serves apps/web/dist)
pnpm start
```

Server will be available at: http://localhost:3333

## Database

The project uses SQLite via `sql.js` (runs in-process). Data is persisted to the file at `DATABASE_URL` (or the default path) on each write.

Workspace scripts are wired via Turborepo from the root `package.json`:

- Setup (create DB, ensure schema):
  ```bash
  pnpm setup
  ```
- Run migrations (executes SQL in `packages/database/src/migrations/*.sql`):
  ```bash
  pnpm migrate
  ```

These map to `@golinks/database` scripts:

- `setup` → `ts-node src/scripts/setup-db.ts`
- `migrate` → `ts-node src/scripts/run.ts`

## API Endpoints

- `GET /api/links` — Get all links
- `POST /api/links` — Create a new link
  ```json
  {
    "name": "meeting",
    "url": "https://meet.google.com/..."
  }
  ```
- `GET /api/links/:name` — Get a specific link by name
- `PUT /api/links/:id` — Update a link
- `DELETE /api/links/:id` — Delete a link
- `GET /go/:name` — Redirect to the target URL

## Using Go Links

Once you've created a go link (e.g., `go/meeting`), you can use it in several ways:

- Browser: `http://localhost:3333/go/meeting`
- Custom search engine: Map `go/*` → `http://localhost:3333/go/*`
- Terminal helper (macOS):
  ```bash
  function go() { open "http://localhost:3333/go/$1"; }
  ```

## Roadmap

- [ ] OKTA authentication
- [ ] User management and permissions
- [ ] Link analytics (click tracking)
- [ ] Link expiration
- [ ] Bulk import/export
- [ ] API rate limiting
- [ ] Docker support

## License

MIT
