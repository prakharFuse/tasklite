import { useCallback, useEffect, useState, type ReactElement } from 'react';

interface Task {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  completedAt: string | null;
}

/**
 * DEMO: Intentional issues for Resolver
 * - DEMO-102: after createTask, we do not refetch the list (stale UI until manual reload).
 * - DEMO-301: all API + types live in this file (god component).
 */
export function App(): ReactElement {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [metrics, setMetrics] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    const res = await fetch('/api/tasks');
    if (!res.ok) {
      throw new Error('Failed to load tasks');
    }
    const data = (await res.json()) as { tasks: Task[] };
    setTasks(data.tasks);
  }, []);

  const loadMetrics = useCallback(async () => {
    const res = await fetch('/api/metrics');
    if (!res.ok) {
      throw new Error('Failed to load metrics');
    }
    const data = (await res.json()) as { tasksCompleted: number };
    setMetrics(data.tasksCompleted);
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        setLoading(true);
        await Promise.all([loadTasks(), loadMetrics()]);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    })();
  }, [loadTasks, loadMetrics]);

  const createTask = async () => {
    const trimmed = title.trim();
    if (trimmed.length === 0) {
      return;
    }
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: trimmed })
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setError(err.error ?? 'Create failed');
      return;
    }
    setTitle('');
    setError(null);
    // DEMO-102: missing await loadTasks() — list stays stale until user refreshes page
  };

  const completeTask = async (id: string) => {
    const res = await fetch(`/api/tasks/${id}/complete`, { method: 'PATCH' });
    if (!res.ok) {
      setError('Complete failed');
      return;
    }
    await loadTasks();
    await loadMetrics();
  };

  return (
    <>
      <h1>TaskLite</h1>
      <p className="sub">Internal task tracker — demo app for Resolver</p>

      <div className="panel">
        <div className="row">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="New task title"
            aria-label="New task title"
          />
          <button type="button" onClick={() => void createTask()}>
            Add task
          </button>
        </div>
        {error !== null ? <p className="note" style={{ color: '#b91c1c' }}>{error}</p> : null}
      </div>

      <div className="panel">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <strong>Tasks</strong>
          {loading ? <span className="metrics">Loading…</span> : null}
          {metrics !== null ? (
            <span className="metrics">Completed counter (server): {metrics}</span>
          ) : null}
        </div>
        <ul className="tasks">
          {tasks.map((t) => (
            <li key={t.id}>
              <span>{t.title}</span>
              <span className="row">
                <span className={t.status === 'done' ? 'badge done' : 'badge'}>{t.status}</span>
                {t.status === 'open' ? (
                  <button type="button" className="secondary" onClick={() => void completeTask(t.id)}>
                    Complete
                  </button>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
        {tasks.length === 0 && !loading ? <p className="note">No tasks yet.</p> : null}
      </div>

      <p className="note">
        Tip: after adding a task, refresh the page to see it appear — intentional DEMO-102 behavior.
      </p>
    </>
  );
}
