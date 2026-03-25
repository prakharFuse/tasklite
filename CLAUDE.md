# TaskLite — AI / contributor notes

Resolver planning reads **this file from the cloned repo** as the **canonical** technical contract for this codebase. **Do not duplicate** this content in Confluence — use Confluence for program/ticket context that the code cannot tell you.

## Layout

- `server/src` — Express API, SQLite via Node built-in `node:sqlite` (`DatabaseSync`), routes under `routes/`.
- `client/src` — Vite + React SPA; dev proxy sends `/api` to the server.

## Rules

- Prefer **parameterized** SQL (`?` placeholders) for all queries.
- API JSON errors: `{ "error": string }` with appropriate HTTP status.
- TypeScript `strict`; avoid `any` in new code.
- Task `status` is `open` | `done`. Completing an already-done task should be **idempotent** (no double-counting metrics, preserve first `completed_at`).

## Endpoints

- `GET /api/tasks` — list tasks newest first.
- `POST /api/tasks` — body `{ "title": string }`.
- `PATCH /api/tasks/:id/complete` — mark done.
- `GET /api/tasks/export` — CSV export.
- `GET /api/metrics` — includes `tasksCompleted` counter.

When refactoring the client, move fetch logic to `client/src/api/` and keep components thin.

## Error handling

All API errors must return JSON `{ "error": string }` — never HTML. Unknown routes should return 404 with this shape. Unhandled exceptions should return 500 with a generic message.
