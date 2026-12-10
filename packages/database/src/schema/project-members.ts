import { index, pgTable, primaryKey, timestamp, uuid } from "drizzle-orm/pg-core";

import { projectRoleEnum } from "./enums.ts";
import { projects } from "./projects.ts";
import { users } from "./users.ts";

export const projectMembers = pgTable(
  "project_members",
  {
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, {
        onDelete: "cascade",
      }),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, {
        onDelete: "cascade",
      }),

    role: projectRoleEnum("role").default("member").notNull(),

    joinedAt: timestamp("joined_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.projectId, table.userId],
    }),

    index("project_members_user_id_idx").on(table.userId),
  ],
);

export type ProjectMember = typeof projectMembers.$inferSelect;

export type NewProjectMember = typeof projectMembers.$inferInsert;
