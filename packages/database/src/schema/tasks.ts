import { index, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { taskPriorityEnum, taskStatusEnum } from "./enums.ts";
import { projects } from "./projects.ts";
import { users } from "./users.ts";

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, {
        onDelete: "cascade",
      }),

    assigneeId: uuid("assignee_id").references(() => users.id, {
      onDelete: "set null",
    }),

    createdById: uuid("created_by_id")
      .notNull()
      .references(() => users.id, {
        onDelete: "restrict",
      }),

    title: varchar("title", { length: 200 }).notNull(),

    description: text("description"),

    status: taskStatusEnum("status").default("pending").notNull(),

    priority: taskPriorityEnum("priority").default("medium").notNull(),

    dueDate: timestamp("due_date", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("tasks_project_id_idx").on(table.projectId),
    index("tasks_assignee_id_idx").on(table.assigneeId),
    index("tasks_created_by_id_idx").on(table.createdById),
  ],
);

export type Task = typeof tasks.$inferSelect;

export type NewTask = typeof tasks.$inferInsert;
