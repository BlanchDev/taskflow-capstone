import { type QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";

import type { CreateTaskInput, Task, UpdateTaskInput } from "@taskflow/shared";

import { tasksApi } from "../api/tasks.api.ts";
import { taskKeys } from "../queries/tasks.keys.ts";

interface UpdateTaskVariables {
  id: string;
  input: UpdateTaskInput;
}

async function invalidateTaskCollections(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: taskKeys.lists(),
    }),

    queryClient.invalidateQueries({
      queryKey: taskKeys.statistics(),
    }),
  ]);
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskInput) => tasksApi.create(input),

    onSuccess: async (response) => {
      queryClient.setQueryData(taskKeys.detail(response.data.id), response);
      queryClient.setQueryData<Task[]>(
        taskKeys.workspace(),
        (tasks) =>
          tasks && [response.data, ...tasks.filter((task) => task.id !== response.data.id)],
      );

      await invalidateTaskCollections(queryClient);
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: UpdateTaskVariables) => tasksApi.update(id, input),

    onSuccess: async (response) => {
      const queryKey = taskKeys.detail(response.data.id);

      await queryClient.cancelQueries({
        queryKey,
        exact: true,
      });

      queryClient.setQueryData(queryKey, response);
      queryClient.setQueryData<Task[]>(taskKeys.workspace(), (tasks) =>
        tasks?.map((task) => (task.id === response.data.id ? response.data : task)),
      );

      await invalidateTaskCollections(queryClient);
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),

    onSuccess: async (_, id) => {
      const queryKey = taskKeys.detail(id);

      await queryClient.cancelQueries({
        queryKey,
        exact: true,
      });

      queryClient.removeQueries({
        queryKey,
        exact: true,
      });

      queryClient.setQueryData<Task[]>(taskKeys.workspace(), (tasks) =>
        tasks?.filter((task) => task.id !== id),
      );
      await invalidateTaskCollections(queryClient);
    },
  });
}
