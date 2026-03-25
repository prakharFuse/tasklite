import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dbPath = path.join(process.cwd(), 'data', 'app.db');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

/** Node.js built-in SQLite (requires Node >= 22.5). Avoids native addons for frictionless demos. */
export const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL,
    completed_at TEXT
  );

  CREATE TABLE IF NOT EXISTS metrics (
    key TEXT PRIMARY KEY,
    value INTEGER NOT NULL
  );
`);

const existingMetric = db.prepare(`SELECT value FROM metrics WHERE key = 'tasks_completed'`).get() as unknown as
  | { value: number }
  | undefined;
if (existingMetric === undefined) {
  db.prepare(`INSERT INTO metrics (key, value) VALUES ('tasks_completed', 0)`).run();
}
