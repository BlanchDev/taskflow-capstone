import { db, tasks } from "@taskflow/database";
import { eq } from "drizzle-orm";

import { AppError } from "../../utils/app-error.ts";
import type { CreateTaskInput, UpdateTaskInput } from "./tasks.validation.ts";

export const tasksService = {
  async findAll() {
    return db.query.tasks.findMany({
      orderBy: (tasks, { desc }) => [desc(tasks.createdAt)],
    });
  },

  async findById(id: string) {
    const task = await db.query.tasks.findFirst({
      where: (tasks, { eq }) => eq(tasks.id, id),
    });

    if (!task) {
      throw new AppError("Task not found", 404, "TASK_NOT_FOUND");
    }

    return task;
  },

  async create(input: CreateTaskInput) {
    return db.transaction(async (tx) => {
      const project = await tx.query.projects.findFirst({
        where: (projects, { eq }) => eq(projects.id, input.projectId),
      });

      if (!project) {
        throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
      }

      const creator = await tx.query.projectMembers.findFirst({
        where: (members, { and, eq }) =>
          and(eq(members.projectId, input.projectId), eq(members.userId, input.createdById)),
      });

      if (!creator) {
        throw new AppError("Task creator must be a project member", 400, "INVALID_CREATOR");
      }

      const { assigneeId } = input;

      if (assigneeId) {
        const assignee = await tx.query.projectMembers.findFirst({
          where: (members, { and, eq }) =>
            and(eq(members.projectId, input.projectId), eq(members.userId, assigneeId)),
        });

        if (!assignee) {
          throw new AppError("Assignee must be a project member", 400, "INVALID_ASSIGNEE");
        }
      }

      const [task] = await tx.insert(tasks).values(input).returning();

      return task;
    });
  },

  async update(id: string, input: UpdateTaskInput) {
    return db.transaction(async (tx) => {
      const existingTask = await tx.query.tasks.findFirst({
        where: (tasks, { eq }) => eq(tasks.id, id),
      });

      if (!existingTask) {
        throw new AppError("Task not found", 404, "TASK_NOT_FOUND");
      }

      const { assigneeId } = input;

      if (assigneeId) {
        const assignee = await tx.query.projectMembers.findFirst({
          where: (members, { and, eq }) =>
            and(eq(members.projectId, existingTask.projectId), eq(members.userId, assigneeId)),
        });

        if (!assignee) {
          throw new AppError("Assignee must be a project member", 400, "INVALID_ASSIGNEE");
        }
      }

      const [updatedTask] = await tx.update(tasks).set(input).where(eq(tasks.id, id)).returning();

      if (!updatedTask) {
        throw new AppError("Task not found", 404, "TASK_NOT_FOUND");
      }

      return updatedTask;
    });
  },

  async remove(id: string) {
    const [deletedTask] = await db.delete(tasks).where(eq(tasks.id, id)).returning({
      id: tasks.id,
    });

    if (!deletedTask) {
      throw new AppError("Task not found", 404, "TASK_NOT_FOUND");
    }
  },
};
