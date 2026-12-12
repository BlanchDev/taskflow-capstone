import type {
  ApiSuccess,
  CreateTaskInput,
  PaginatedResponse,
  Task,
  TaskFilters,
  TaskStatistics,
  UpdateTaskInput,
} from "@taskflow/shared";

import { apiRequest, apiRequestVoid } from "../../../lib/api-client.ts";

const TASKS_ENDPOINT = "/tasks";

export const tasksApi = {
  list(filters: TaskFilters = {}, signal?: AbortSignal) {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(filters)) {
      if (value === undefined || value === "") {
        continue;
      }

      params.set(key, String(value));
    }

    const query = params.toString();

    const endpoint = query ? `${TASKS_ENDPOINT}?${query}` : TASKS_ENDPOINT;

    return apiRequest<PaginatedResponse<Task>>(endpoint, { signal });
  },

  getById(id: string, signal?: AbortSignal) {
    return apiRequest<ApiSuccess<Task>>(`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`, { signal });
  },

  getStatistics(signal?: AbortSignal) {
    return apiRequest<ApiSuccess<TaskStatistics>>(`${TASKS_ENDPOINT}/statistics`, { signal });
  },

  create(input: CreateTaskInput) {
    return apiRequest<ApiSuccess<Task>>(TASKS_ENDPOINT, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  update(id: string, input: UpdateTaskInput) {
    return apiRequest<ApiSuccess<Task>>(`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },

  delete(id: string) {
    return apiRequestVoid(`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};
