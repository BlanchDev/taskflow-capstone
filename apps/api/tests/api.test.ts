import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";

import type {
  ApiSuccess,
  CreateTaskInput,
  PaginatedResponse,
  Project,
  ProjectDetails,
  ProjectMember,
  Task,
  TaskStatistics,
  User,
  UserDetails,
} from "@taskflow/shared";

import {
  API_PREFIX,
  cleanupTask,
  expectApiError,
  jsonOptions,
  PROJECT_ID,
  request,
  requestJson,
  resolveSeedMembers,
  SEED_TASK_TITLES,
} from "./helpers.ts";

const TASKS = `${API_PREFIX}/tasks`;
const USERS = `${API_PREFIX}/users`;
const PROJECTS = `${API_PREFIX}/projects`;

test("TaskFlow API Integration Tests", async (t) => {
  const { userId, assigneeId } = await resolveSeedMembers();

  const testTitle = `Integration Test ${randomUUID()}`;
  const updatedTitle = `Updated ${testTitle}`;

  const createdTasks = new Set<string>();

  let taskId: string | undefined;

  t.after(async () => {
    for (const id of createdTasks) {
      await cleanupTask(id);
    }
  });

  function requireTaskId(): string {
    assert.ok(taskId, "Test task has not been created");

    return taskId;
  }

  // ==========================================
  // TASKS
  // ==========================================

  await t.test("Create Task", async () => {
    const input: CreateTaskInput = {
      title: testTitle,
      description: "Automated CRUD workflow test",
      projectId: PROJECT_ID,
      createdById: userId,
      assigneeId,
      priority: "high",
    };

    const body = await requestJson<ApiSuccess<Task>>(TASKS, 201, jsonOptions("POST", input));

    assert.equal(typeof body.data.id, "string");
    assert.ok(body.data.id.length > 0);

    taskId = body.data.id;
    createdTasks.add(taskId);

    assert.equal(body.success, true);
    assert.equal(body.data.title, testTitle);
    assert.equal(body.data.status, "pending");
    assert.equal(body.data.priority, "high");

    // Additional relationship assertions
    assert.equal(body.data.projectId, PROJECT_ID);
    assert.equal(body.data.createdById, userId);
    assert.equal(body.data.assigneeId, assigneeId);
  });

  await t.test("Get Task by ID", async () => {
    const id = requireTaskId();

    const body = await requestJson<ApiSuccess<Task>>(`${TASKS}/${id}`);

    assert.equal(body.success, true);
    assert.equal(body.data.id, id);
    assert.equal(body.data.title, testTitle);
  });

  await t.test("Update Task", async () => {
    const id = requireTaskId();

    const body = await requestJson<ApiSuccess<Task>>(
      `${TASKS}/${id}`,
      200,
      jsonOptions("PATCH", {
        title: updatedTitle,
        status: "completed",
        priority: "low",
      }),
    );

    assert.equal(body.success, true);
    assert.equal(body.data.id, id);
    assert.equal(body.data.title, updatedTitle);
    assert.equal(body.data.status, "completed");
    assert.equal(body.data.priority, "low");
  });

  await t.test("Delete Task", async () => {
    const id = requireTaskId();

    const response = await request(`${TASKS}/${id}`, {
      method: "DELETE",
    });

    assert.equal(response.status, 204);
    assert.equal(await response.text(), "");
  });

  await t.test("Verify Deletion", async () => {
    const id = requireTaskId();

    await expectApiError(`${TASKS}/${id}`, 404, "TASK_NOT_FOUND");

    createdTasks.delete(id);
    taskId = undefined;
  });

  await t.test("List Tasks", async () => {
    const body = await requestJson<PaginatedResponse<Task>>(TASKS);

    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.equal(typeof body.meta.total, "number");
  });

  await t.test("Filter Tasks", async () => {
    const body = await requestJson<PaginatedResponse<Task>>(
      `${TASKS}?status=pending&priority=high`,
    );

    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length > 0);

    for (const task of body.data) {
      assert.equal(task.status, "pending");
      assert.equal(task.priority, "high");
    }
  });

  await t.test("Search Tasks", async () => {
    const body = await requestJson<PaginatedResponse<Task>>(`${TASKS}?search=database`);

    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length > 0);

    for (const task of body.data) {
      const text = `${task.title} ${task.description ?? ""}`.toLowerCase();

      assert.ok(text.includes("database"));
    }
  });

  await t.test("Paginated Tasks", async () => {
    const { data, meta } = await requestJson<PaginatedResponse<Task>>(`${TASKS}?page=1&limit=2`);

    assert.equal(data.length, 2);
    assert.equal(meta.page, 1);
    assert.equal(meta.limit, 2);

    assert.equal(meta.totalPages, Math.ceil(meta.total / meta.limit));

    assert.equal(meta.hasNextPage, true);
    assert.equal(meta.hasPreviousPage, false);
  });

  await t.test("Sort Tasks", async () => {
    const { data } = await requestJson<PaginatedResponse<Task>>(
      `${TASKS}?sortBy=title&sortOrder=asc&page=1&limit=100`,
    );

    const seedTaskIds = new Set([
      "20000000-0000-4000-8000-000000000001",
      "20000000-0000-4000-8000-000000000002",
      "20000000-0000-4000-8000-000000000003",
    ]);

    const seedTasks = data.filter((task) => seedTaskIds.has(task.id));

    const titles = seedTasks.map((task) => task.title);

    assert.equal(seedTasks.length, SEED_TASK_TITLES.length);
    assert.deepEqual(titles, SEED_TASK_TITLES);
  });

  await t.test("Task Statistics", async () => {
    const { data } = await requestJson<ApiSuccess<TaskStatistics>>(`${TASKS}/statistics`);

    const statusTotal = Object.values(data.byStatus).reduce((sum, value) => sum + value, 0);

    const priorityTotal = Object.values(data.byPriority).reduce((sum, value) => sum + value, 0);

    assert.equal(statusTotal, data.total);
    assert.equal(priorityTotal, data.total);

    const expectedRate = data.total === 0 ? 0 : (data.byStatus.completed / data.total) * 100;

    assert.ok(
      Math.abs(data.completionRate - expectedRate) <= 0.005 + Number.EPSILON * 100,
      `Unexpected completion rate: ${data.completionRate}`,
    );
  });

  // ==========================================
  // USERS
  // ==========================================

  await t.test("List Users", async () => {
    const { success, data } = await requestJson<ApiSuccess<User[]>>(USERS);

    assert.equal(success, true);
    assert.ok(Array.isArray(data));
    assert.ok(data.length > 0);

    for (const user of data) {
      assert.equal("email" in user, false);
    }
  });

  await t.test("Get User by ID", async () => {
    const { success, data } = await requestJson<ApiSuccess<UserDetails>>(`${USERS}/${userId}`);

    assert.equal(success, true);
    assert.equal(data.id, userId);
    assert.equal(data.name, "Emir");
  });

  // ==========================================
  // PROJECTS
  // ==========================================

  await t.test("List Projects", async () => {
    const { success, data } = await requestJson<ApiSuccess<Project[]>>(PROJECTS);

    assert.equal(success, true);
    assert.ok(Array.isArray(data));
    assert.ok(data.length > 0);
  });

  await t.test("Get Project by ID", async () => {
    const { success, data } = await requestJson<ApiSuccess<ProjectDetails>>(
      `${PROJECTS}/${PROJECT_ID}`,
    );

    assert.equal(success, true);
    assert.equal(data.id, PROJECT_ID);
    assert.equal(data.name, "TaskFlow Demo");

    assert.equal(data.owner.id, data.ownerId);
    assert.equal(data.owner.name, "Emir");
  });

  await t.test("List Project Members", async () => {
    const { success, data } = await requestJson<ApiSuccess<ProjectMember[]>>(
      `${PROJECTS}/${PROJECT_ID}/members`,
    );

    assert.equal(success, true);
    assert.ok(Array.isArray(data));
    assert.equal(data.length, 3);

    const roles = Object.fromEntries(data.map((member) => [member.user.name, member.role]));

    assert.deepEqual(roles, {
      Emir: "owner",
      Ahmet: "member",
      Büşra: "admin",
    });
  });

  // ==========================================
  // VALIDATION & ERRORS
  // ==========================================

  await t.test("Invalid UUID", async () => {
    const body = await expectApiError(`${TASKS}/abc`, 400, "INVALID_ID");

    assert.equal(body.error.message, "Invalid task ID");
  });

  await t.test("Task Not Found", async () => {
    await expectApiError(`${TASKS}/${randomUUID()}`, 404, "TASK_NOT_FOUND");
  });

  await t.test("Invalid Body", async () => {
    const body = await expectApiError(
      TASKS,
      400,
      "VALIDATION_ERROR",
      jsonOptions("POST", {
        title: "",
        priority: "urgent",
      }),
    );

    for (const field of ["title", "priority", "projectId", "createdById"]) {
      assert.ok(body.error.message.includes(field));
    }
  });

  await t.test("Empty Update", async (context) => {
    const fixture = await requestJson<ApiSuccess<Task>>(
      TASKS,
      201,
      jsonOptions("POST", {
        title: `Validation Test ${randomUUID()}`,
        projectId: PROJECT_ID,
        createdById: userId,
      }),
    );

    const id = fixture.data.id;

    assert.equal(typeof id, "string");
    assert.ok(id.length > 0);

    createdTasks.add(id);

    context.after(async () => {
      await cleanupTask(id);
      createdTasks.delete(id);
    });

    assert.equal(fixture.success, true);

    const body = await expectApiError(
      `${TASKS}/${id}`,
      400,
      "VALIDATION_ERROR",
      jsonOptions("PATCH", {}),
    );

    assert.ok(body.error.message.includes("At least one field must be provided"));
  });

  await t.test("Invalid Pagination", async () => {
    const body = await expectApiError(`${TASKS}?page=0&limit=9999`, 400, "VALIDATION_ERROR");

    assert.ok(body.error.message.includes("page"));
    assert.ok(body.error.message.includes("limit"));
  });

  await t.test("Unknown Endpoint", async () => {
    const body = await expectApiError(`${API_PREFIX}/unknown`, 404, "NOT_FOUND");

    assert.equal(body.error.message, "Endpoint not found");
  });

  // ==========================================
  // SYSTEM
  // ==========================================

  await t.test("API Information", async () => {
    const body = await requestJson<{
      name: string;
      version: string;
      status: string;
    }>("/");

    assert.equal(body.name, "TaskFlow API");
    assert.equal(body.version, "0.1.0");
    assert.equal(body.status, "running");
  });

  await t.test("Health Check", async () => {
    const body = await requestJson<{
      status: string;
      services: {
        api: string;
        database: string;
      };
    }>("/health");

    assert.equal(body.status, "healthy");
    assert.equal(body.services.api, "up");
    assert.equal(body.services.database, "up");
  });
});
