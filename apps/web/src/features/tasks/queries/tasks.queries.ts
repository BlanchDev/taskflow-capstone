import { useQuery } from "@tanstack/react-query";
import type { Task, TaskFilters } from "@taskflow/shared";

import { tasksApi } from "../api/tasks.api.ts";
import { taskKeys } from "./tasks.keys.ts";

export function useTasks(filters: TaskFilters = {}) {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: ({ signal }) => tasksApi.list(filters, signal),
  });
}

export function useWorkspaceTasks() {
  return useQuery({
    queryKey: taskKeys.workspace(),
    queryFn: async ({ signal }) => {
      const tasks: Task[] = [];
      let page = 1;
      // Workspace counts and due-date filters need the complete task collection.
      for (;;) {
        const response = await tasksApi.list({ page, limit: 100 }, signal);
        tasks.push(...response.data);
        if (!response.meta.hasNextPage) return tasks;
        page += 1;
      }
    },
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: ({ signal }) => tasksApi.getById(id, signal),
    enabled: Boolean(id),
    select: (response) => response.data,
  });
}

export function useTaskStatistics() {
  return useQuery({
    queryKey: taskKeys.statistics(),
    queryFn: ({ signal }) => tasksApi.getStatistics(signal),
    select: (response) => response.data,
  });
}
