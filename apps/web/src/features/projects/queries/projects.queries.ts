import { useQuery } from "@tanstack/react-query";

import { projectsApi } from "../api/projects.api.ts";
import { projectKeys } from "./projects.keys.ts";

export function useProjects() {
  return useQuery({
    queryKey: projectKeys.list(),

    queryFn: ({ signal }) => projectsApi.list(signal),

    select: (response) => response.data,
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: projectKeys.detail(id),

    queryFn: ({ signal }) => projectsApi.getById(id, signal),

    enabled: Boolean(id),

    select: (response) => response.data,
  });
}

export function useProjectMembers(id: string) {
  return useQuery({
    queryKey: projectKeys.members(id),

    queryFn: ({ signal }) => projectsApi.getMembers(id, signal),

    enabled: Boolean(id),

    select: (response) => response.data,
  });
}
