import type { Task, TasksResponse, MetricsResponse, ApiErrorResponse } from './types';

/** Fetch the full task list from GET /api/tasks. */
export async function fetchTasks(): Promise<Task[]> {
  const res = await fetch('/api/tasks');
  if (!res.ok) {
    throw new Error('Failed to load tasks');
  }
  const data = (await res.json()) as TasksResponse;
  return data.tasks;
}

/** Fetch the completed-task counter from GET /api/metrics. */
export async function fetchMetrics(): Promise<number> {
  const res = await fetch('/api/metrics');
  if (!res.ok) {
    throw new Error('Failed to load metrics');
  }
  const data = (await res.json()) as MetricsResponse;
  return data.tasksCompleted;
}

/** Create a new task via POST /api/tasks. */
export async function createTask(title: string): Promise<void> {
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  });
  if (!res.ok) {
    const err = (await res.json()) as ApiErrorResponse;
    throw new Error(err.error ?? 'Create failed');
  }
}

/** Mark a task as complete via PATCH /api/tasks/:id/complete. */
export async function completeTask(id: string): Promise<void> {
  const res = await fetch(`/api/tasks/${id}/complete`, { method: 'PATCH' });
  if (!res.ok) {
    throw new Error('Complete failed');
  }
}
