/** Entity returned by GET /api/tasks */
export interface Task {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  completedAt: string | null;
}

/** Response envelope for GET /api/tasks */
export interface TasksResponse {
  tasks: Task[];
}

/** Response envelope for GET /api/metrics */
export interface MetricsResponse {
  tasksCompleted: number;
}

/** Error envelope returned by all API error responses (CLAUDE.md) */
export interface ApiErrorResponse {
  error?: string;
}
