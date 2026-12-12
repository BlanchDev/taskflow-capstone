import type { TaskFilters } from "@taskflow/shared";

export const taskKeys = {
  all: ["tasks"] as const,

  lists: () => [...taskKeys.all, "list"] as const,

  list: (filters: TaskFilters = {}) => [...taskKeys.lists(), filters] as const,
  workspace: () => [...taskKeys.lists(), "workspace"] as const,

  details: () => [...taskKeys.all, "detail"] as const,

  detail: (id: string) => [...taskKeys.details(), id] as const,

  statistics: () => [...taskKeys.all, "statistics"] as const,
};
