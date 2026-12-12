export const userKeys = {
  all: ["users"] as const,

  lists: () => [...userKeys.all, "list"] as const,

  list: () => [...userKeys.lists()] as const,

  projectRoles: () => [...userKeys.all, "project-roles"] as const,

  details: () => [...userKeys.all, "detail"] as const,

  detail: (id: string) => [...userKeys.details(), id] as const,
};
