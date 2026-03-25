import cors from 'cors';
import express from 'express';
import { metricsRouter } from './routes/metrics.js';
import { tasksRouter } from './routes/tasks.js';

const app = express();
const port = Number(process.env.PORT) || 4050;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'tasklite-demo' });
});

app.use('/api/tasks', tasksRouter);
app.use('/api/metrics', metricsRouter);

app.listen(port, () => {
  console.log(`TaskLite API listening on http://localhost:${port}`);
});
