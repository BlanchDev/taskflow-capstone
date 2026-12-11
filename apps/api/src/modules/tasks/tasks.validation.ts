import { z } from "zod";

const taskFieldsSchema = z.strictObject({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().nullable().optional(),

  assigneeId: z.uuid().nullable().optional(),

  status: z.enum(["pending", "in_progress", "completed"]),
  priority: z.enum(["low", "medium", "high"]),

  dueDate: z.iso
    .datetime({ offset: true })
    .transform((value) => new Date(value))
    .nullable()
    .optional(),
});

export const createTaskSchema = taskFieldsSchema.extend({
  projectId: z.uuid(),
  createdById: z.uuid(),

  status: taskFieldsSchema.shape.status.default("pending"),
  priority: taskFieldsSchema.shape.priority.default("medium"),
});

export const updateTaskSchema = taskFieldsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const listTasksSchema = z.strictObject({
  status: taskFieldsSchema.shape.status.optional(),
  priority: taskFieldsSchema.shape.priority.optional(),

  search: z.string().trim().min(1).max(200).optional(),

  assigneeId: z.uuid().optional(),
  projectId: z.uuid().optional(),

  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),

  sortBy: z.enum(["createdAt", "updatedAt", "title", "priority"]).default("createdAt"),

  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ListTasksInput = z.infer<typeof listTasksSchema>;
