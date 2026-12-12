import type { ApiSuccess, CreateUserInput, User, UserDetails } from "@taskflow/shared";

import { apiRequest } from "../../../lib/api-client.ts";
import { projectsApi } from "../../projects/api/projects.api.ts";

const USERS_ENDPOINT = "/users";

export const usersApi = {
  create(input: CreateUserInput) {
    return apiRequest<ApiSuccess<User>>(USERS_ENDPOINT, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async getProjectRoles(signal?: AbortSignal) {
    const { data: projects } = await projectsApi.list(signal);
    const memberships = await Promise.all(
      projects.map(async (project) => {
        const { data: members } = await projectsApi.getMembers(project.id, signal);
        return members.map(({ user, role }) => ({
          userId: user.id,
          projectId: project.id,
          projectName: project.name,
          role,
        }));
      }),
    );

    return memberships.flat();
  },

  list(signal?: AbortSignal) {
    return apiRequest<ApiSuccess<User[]>>(USERS_ENDPOINT, { signal });
  },

  getById(id: string, signal?: AbortSignal) {
    return apiRequest<ApiSuccess<UserDetails>>(`${USERS_ENDPOINT}/${encodeURIComponent(id)}`, {
      signal,
    });
  },
};
