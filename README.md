# TaskLite

A lightweight internal task tracker built with **TypeScript**, **React**, **Express**, and **SQLite**.

TaskLite is a deliberately simple CRUD application that teams use to track work items. It ships as a single deployable unit: an Express API backed by SQLite and a Vite-powered React frontend.

## Tech stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, Vite, TypeScript |
| **Backend** | Express 4, TypeScript |
| **Database** | SQLite via Node.js built-in [`node:sqlite`](https://nodejs.org/api/sqlite.html) — no native addons |
| **Runtime** | Node.js >= 22.5 (required for `node:sqlite`) |

## Getting started

```bash
pnpm install
pnpm dev
```

| Service | URL |
|---------|-----|
| API | http://localhost:4050 |
| UI | http://localhost:5173 (proxies `/api` to the API server) |

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/tasks` | List all tasks (newest first) |
| `POST` | `/api/tasks` | Create a task — body: `{ "title": string }` |
| `PATCH` | `/api/tasks/:id/complete` | Mark a task as done |
| `GET` | `/api/tasks/export` | Download tasks as CSV |
| `GET` | `/api/metrics` | Server-side metrics (`tasksCompleted` counter) |

All error responses use the shape `{ "error": string }` with an appropriate HTTP status code.

## Project structure

```
tasklite/
├── client/
│   ├── src/
│   │   ├── App.tsx          # Main UI component
│   │   ├── main.tsx         # React entry point
│   │   └── styles.css       # Global styles
│   ├── index.html
│   ├── tsconfig.json
│   └── vite.config.ts
├── server/
│   ├── src/
│   │   ├── db.ts            # SQLite initialisation and schema
│   │   ├── index.ts         # Express app entry point
│   │   └── routes/
│   │       ├── tasks.ts     # Task CRUD + export
│   │       └── metrics.ts   # Metrics endpoint
│   ├── tsconfig.json
│   └── tsconfig.build.json
├── data/                    # SQLite database file (gitignored)
├── CLAUDE.md                # AI / contributor conventions
├── package.json
└── README.md
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start API + UI in watch mode (concurrent) |
| `pnpm dev:server` | Start API only (tsx watch) |
| `pnpm dev:client` | Start UI only (Vite dev server) |
| `pnpm build` | Compile server TypeScript + build Vite SPA |
| `pnpm start` | Run compiled API server (`server/dist/`) |
| `pnpm typecheck` | Type-check both server and client |

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `4050` | API server port |
| `SQLITE_PATH` | — | Not yet supported. Database is hardcoded to `data/app.db` |

## Database

The SQLite database is created automatically on first run at `data/app.db`. The schema is defined in `server/src/db.ts`:

- **`tasks`** — `id` (text PK), `title`, `status` (`open` | `done`), `created_at`, `completed_at`
- **`metrics`** — key-value store; currently tracks `tasks_completed` counter

## Known issues

This codebase has several intentional issues for demonstration purposes:

- **Double-count on complete** — Completing an already-done task increments the `tasks_completed` metric again and overwrites `completed_at`.
- **Stale UI after create** — After adding a task, the list does not refresh until the user manually reloads the page.
- **Monolithic client** — All API calls, TypeScript types, and UI logic live in a single `App.tsx` file.
- **No error handling middleware** — The Express server has no 404 handler or global error middleware; unknown routes return Express's default HTML error page.
- **Hardcoded DB path** — The SQLite file path is hardcoded with no environment variable override.
- **No pagination** — `GET /api/tasks` returns all rows in a single response.
- **No rate limiting** — No abuse protection on any endpoint.

## Contributing

See `CLAUDE.md` for coding conventions, endpoint contracts, and the error handling policy.
