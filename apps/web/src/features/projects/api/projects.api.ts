import type {
  AddProjectMemberInput,
  ApiSuccess,
  CreateProjectInput,
  Project,
  ProjectDetails,
  ProjectMember,
} from "@taskflow/shared";

import { apiRequest } from "../../../lib/api-client.ts";

const PROJECTS_ENDPOINT = "/projects";

export const projectsApi = {
  create(input: CreateProjectInput) {
    return apiRequest<ApiSuccess<Project>>(PROJECTS_ENDPOINT, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  addMember(id: string, input: AddProjectMemberInput) {
    return apiRequest<ApiSuccess<ProjectMember>>(
      `${PROJECTS_ENDPOINT}/${encodeURIComponent(id)}/members`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  },

  list(signal?: AbortSignal) {
    return apiRequest<ApiSuccess<Project[]>>(PROJECTS_ENDPOINT, { signal });
  },

  getById(id: string, signal?: AbortSignal) {
    return apiRequest<ApiSuccess<ProjectDetails>>(
      `${PROJECTS_ENDPOINT}/${encodeURIComponent(id)}`,
      { signal },
    );
  },

  getMembers(id: string, signal?: AbortSignal) {
    return apiRequest<ApiSuccess<ProjectMember[]>>(
      `${PROJECTS_ENDPOINT}/${encodeURIComponent(id)}/members`,
      { signal },
    );
  },
};
