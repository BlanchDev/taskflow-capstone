import { useQuery } from "@tanstack/react-query";

import { usersApi } from "../api/users.api.ts";
import { userKeys } from "./users.keys.ts";

export function useUsers() {
  return useQuery({
    queryKey: userKeys.list(),

    queryFn: ({ signal }) => usersApi.list(signal),

    select: (response) => response.data,
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),

    queryFn: ({ signal }) => usersApi.getById(id, signal),

    enabled: Boolean(id),

    select: (response) => response.data,
  });
}

export function useUserProjectRoles() {
  return useQuery({
    queryKey: userKeys.projectRoles(),
    queryFn: ({ signal }) => usersApi.getProjectRoles(signal),
  });
}
