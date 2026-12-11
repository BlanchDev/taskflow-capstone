import assert from "node:assert/strict";

import type { ApiErrorResponse, ApiSuccess, ProjectMember } from "@taskflow/shared";

export const BASE_URL = "http://127.0.0.1:3000";
export const API_PREFIX = "/api/v1";

export const PROJECT_ID = "10000000-0000-4000-8000-000000000001";

export const SEED_TASK_TITLES = ["Configure database", "Design dashboard", "Develop REST API"];

export async function request(path: string, options: RequestInit = {}): Promise<Response> {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  return fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
}

export async function requestJson<T>(
  path: string,
  expectedStatus = 200,
  options: RequestInit = {},
): Promise<T> {
  const response = await request(path, options);
  const text = await response.text();

  assert.equal(response.status, expectedStatus, `${options.method ?? "GET"} ${path}: ${text}`);

  return JSON.parse(text) as T;
}

export function jsonOptions(method: "POST" | "PATCH", body: unknown): RequestInit {
  return {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  };
}

export async function expectApiError(
  path: string,
  status: number,
  code: string,
  options: RequestInit = {},
): Promise<ApiErrorResponse> {
  const body = await requestJson<ApiErrorResponse>(path, status, options);

  assert.equal(body.success, false);
  assert.equal(body.error.code, code);

  return body;
}

export async function resolveSeedMembers() {
  const body = await requestJson<ApiSuccess<ProjectMember[]>>(
    `${API_PREFIX}/projects/${PROJECT_ID}/members`,
  );

  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.data));

  const owner = body.data.find((member) => member.role === "owner");

  const assignee = body.data.find((member) => member.role === "member");

  assert.ok(owner?.user.id, "Seed owner not found");
  assert.ok(assignee?.user.id, "Seed member not found");

  return {
    userId: owner.user.id,
    assigneeId: assignee.user.id,
  };
}

export async function cleanupTask(id: string) {
  const response = await request(`${API_PREFIX}/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  if (response.status === 404) {
    const body = (await response.json()) as ApiErrorResponse;

    assert.equal(body.error.code, "TASK_NOT_FOUND");

    return;
  }

  assert.equal(response.status, 204, `Failed to clean up test task: ${id}`);
}
