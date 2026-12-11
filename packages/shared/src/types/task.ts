export type TaskStatus = "pending" | "in_progress" | "completed";

export type TaskPriority = "low" | "medium" | "high";

export type TaskSortBy = "createdAt" | "updatedAt" | "title" | "priority";

export type SortOrder = "asc" | "desc";

export interface Task {
  id: string;
  projectId: string;
  assigneeId: string | null;
  createdById: string;

  title: string;
  description: string | null;

  status: TaskStatus;
  priority: TaskPriority;

  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  projectId: string;
  createdById: string;
  title: string;

  description?: string | null;
  assigneeId?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
}

export type UpdateTaskInput = Partial<Omit<CreateTaskInput, "projectId" | "createdById">>;

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  projectId?: string;
  assigneeId?: string;

  page?: number;
  limit?: number;

  sortBy?: TaskSortBy;
  sortOrder?: SortOrder;
}

export interface TaskStatistics {
  total: number;

  byStatus: {
    pending: number;
    inProgress: number;
    completed: number;
  };

  byPriority: {
    low: number;
    medium: number;
    high: number;
  };

  completionRate: number;
}
