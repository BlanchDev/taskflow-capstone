import { useMutation, useQueryClient } from "@tanstack/react-query";

import { usersApi } from "../api/users.api.ts";
import { userKeys } from "../queries/users.keys.ts";

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersApi.create,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
