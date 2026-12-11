import { db, tasks } from "@taskflow/database";
import { and, asc, count, desc, eq, ilike, or, type SQL, sql } from "drizzle-orm";

import { AppError } from "../../utils/app-error.ts";
import type { CreateTaskInput, ListTasksInput, UpdateTaskInput } from "./tasks.validation.ts";

export const tasksService = {
  async findAll(input: ListTasksInput) {
    const { status, priority, search, assigneeId, projectId, page, limit, sortBy, sortOrder } =
      input;

    const filters: SQL[] = [];

    if (status) {
      filters.push(eq(tasks.status, status));
    }

    if (priority) {
      filters.push(eq(tasks.priority, priority));
    }

    if (assigneeId) {
      filters.push(eq(tasks.assigneeId, assigneeId));
    }

    if (projectId) {
      filters.push(eq(tasks.projectId, projectId));
    }

    if (search) {
      const escaped = search.replace(/[\\%_]/g, String.raw`\$&`);
      const pattern = `%${escaped}%`;

      const searchFilter = or(ilike(tasks.title, pattern), ilike(tasks.description, pattern));

      if (searchFilter) {
        filters.push(searchFilter);
      }
    }

    const where = and(...filters);

    const sortColumns = {
      createdAt: tasks.createdAt,
      updatedAt: tasks.updatedAt,
      title: tasks.title,
      priority: tasks.priority,
    };

    const sortColumn = sortColumns[sortBy];
    const order = sortOrder === "asc" ? asc : desc;

    const offset = (page - 1) * limit;

    const [data, totals] = await Promise.all([
      db
        .select()
        .from(tasks)
        .where(where)
        .orderBy(order(sortColumn), order(tasks.id))
        .limit(limit)
        .offset(offset),

      db.select({ total: count() }).from(tasks).where(where),
    ]);

    const total = totals[0]?.total ?? 0;

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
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

  async getStatistics() {
    const [stats] = await db
      .select({
        total: count(),

        pending: sql<number>`
        count(*) filter (where ${tasks.status} = 'pending')
      `.mapWith(Number),

        inProgress: sql<number>`
        count(*) filter (where ${tasks.status} = 'in_progress')
      `.mapWith(Number),

        completed: sql<number>`
        count(*) filter (where ${tasks.status} = 'completed')
      `.mapWith(Number),

        low: sql<number>`
        count(*) filter (where ${tasks.priority} = 'low')
      `.mapWith(Number),

        medium: sql<number>`
        count(*) filter (where ${tasks.priority} = 'medium')
      `.mapWith(Number),

        high: sql<number>`
        count(*) filter (where ${tasks.priority} = 'high')
      `.mapWith(Number),
      })
      .from(tasks);

    if (!stats) {
      throw new AppError("Failed to calculate task statistics", 500, "STATISTICS_ERROR");
    }

    const completionRate =
      stats.total > 0 ? Number(((stats.completed / stats.total) * 100).toFixed(2)) : 0;

    return {
      total: stats.total,
      byStatus: {
        pending: stats.pending,
        inProgress: stats.inProgress,
        completed: stats.completed,
      },
      byPriority: {
        low: stats.low,
        medium: stats.medium,
        high: stats.high,
      },
      completionRate,
    };
  },
};
