import type {
  ApiSuccess,
  PaginatedResponse,
  Task,
  TaskFilters,
  TaskStatistics,
} from "@taskflow/shared";

import { apiRequest } from "../../../lib/api-client.ts";

export const tasksApi = {
  list(filters: TaskFilters = {}) {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== "") {
        params.set(key, String(value));
      }
    }

    const query = params.toString();
    const suffix = query ? `?${query}` : "";

    return apiRequest<PaginatedResponse<Task>>(`/tasks${suffix}`);
  },

  getById(id: string) {
    return apiRequest<ApiSuccess<Task>>(`/tasks/${encodeURIComponent(id)}`);
  },

  getStatistics() {
    return apiRequest<ApiSuccess<TaskStatistics>>("/tasks/statistics");
  },
};
