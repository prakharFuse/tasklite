import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { db } from '../db.js';

export const tasksRouter = Router();

interface TaskRow {
  id: string;
  title: string;
  status: string;
  created_at: string;
  completed_at: string | null;
}

tasksRouter.get('/', (_req, res) => {
  const rows = db.prepare(`SELECT id, title, status, created_at, completed_at FROM tasks ORDER BY created_at DESC`).all() as unknown as TaskRow[];
  res.json({
    tasks: rows.map((r) => ({
      id: r.id,
      title: r.title,
      status: r.status,
      createdAt: r.created_at,
      completedAt: r.completed_at
    }))
  });
});

tasksRouter.post('/', (req, res) => {
  const title = req.body?.title;
  if (typeof title !== 'string' || title.trim().length === 0) {
    res.status(400).json({ error: 'title is required' });
    return;
  }
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO tasks (id, title, status, created_at, completed_at) VALUES (?, ?, 'open', ?, NULL)`
  ).run(id, title.trim(), createdAt);
  res.status(201).json({
    task: { id, title: title.trim(), status: 'open', createdAt, completedAt: null }
  });
});

/**
 * DEMO: Intentional bug for Resolver demo (DEMO-101).
 * Increments tasks_completed on every call, even when the task was already done.
 * Fix: only increment when transitioning from open -> done.
 */
tasksRouter.patch('/:id/complete', (req, res) => {
  const { id } = req.params;
  const row = db.prepare(`SELECT id, status FROM tasks WHERE id = ?`).get(id) as unknown as
    | { id: string; status: string }
    | undefined;
  if (row === undefined) {
    res.status(404).json({ error: 'task not found' });
    return;
  }

  const completedAt = new Date().toISOString();
  db.prepare(`UPDATE tasks SET status = 'done', completed_at = ? WHERE id = ?`).run(completedAt, id);

  const metric = db.prepare(`SELECT value FROM metrics WHERE key = 'tasks_completed'`).get() as unknown as {
    value: number;
  };
  db.prepare(`UPDATE metrics SET value = ? WHERE key = 'tasks_completed'`).run(metric.value + 1);

  const task = db.prepare(`SELECT id, title, status, created_at, completed_at FROM tasks WHERE id = ?`).get(id) as unknown as TaskRow;
  res.json({
    task: {
      id: task.id,
      title: task.title,
      status: task.status,
      createdAt: task.created_at,
      completedAt: task.completed_at
    }
  });
});

tasksRouter.get('/export', (_req, res) => {
  const rows = db.prepare(`SELECT id, title, status, created_at, completed_at FROM tasks ORDER BY created_at ASC`).all() as unknown as TaskRow[];
  const header = 'id,title,status,createdAt,completedAt\n';
  const body = rows
    .map((r) => `${r.id},${escapeCsv(r.title)},${r.status},${r.created_at},${r.completed_at ?? ''}`)
    .join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.send(header + body);
});

function escapeCsv(value: string): string {
  if (value.includes('"') || value.includes(',') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
