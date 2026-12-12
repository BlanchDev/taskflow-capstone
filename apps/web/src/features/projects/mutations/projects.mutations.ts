import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AddProjectMemberInput } from "@taskflow/shared";

import { userKeys } from "../../users/index.ts";
import { projectsApi } from "../api/projects.api.ts";
import { projectKeys } from "../queries/projects.keys.ts";

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: projectsApi.create,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: projectKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: userKeys.projectRoles() }),
      ]);
    },
  });
}

export function useAddProjectMember(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AddProjectMemberInput) => projectsApi.addMember(projectId, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: projectKeys.members(projectId) }),
        queryClient.invalidateQueries({ queryKey: userKeys.projectRoles() }),
      ]);
    },
  });
}
