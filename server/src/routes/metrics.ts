import { Router } from 'express';
import { db } from '../db.js';

export const metricsRouter = Router();

metricsRouter.get('/', (_req, res) => {
  const row = db.prepare(`SELECT value FROM metrics WHERE key = 'tasks_completed'`).get() as unknown as { value: number };
  res.json({ tasksCompleted: row.value });
});
