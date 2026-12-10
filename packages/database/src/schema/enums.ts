import { pgEnum } from "drizzle-orm/pg-core";

export const projectRoleEnum = pgEnum("project_role", ["owner", "admin", "member"]);

export const taskStatusEnum = pgEnum("task_status", ["pending", "in_progress", "completed"]);

export const taskPriorityEnum = pgEnum("task_priority", ["low", "medium", "high"]);

export type ProjectRole = (typeof projectRoleEnum.enumValues)[number];

export type TaskStatus = (typeof taskStatusEnum.enumValues)[number];

export type TaskPriority = (typeof taskPriorityEnum.enumValues)[number];
