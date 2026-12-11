import { Router } from "express";

import { validate } from "../../middlewares/validate.middleware.ts";
import { idParamsSchema } from "../../schemas/common.schema.ts";

import * as tasksController from "./tasks.controller.ts";
import { createTaskSchema, listTasksSchema, updateTaskSchema } from "./tasks.validation.ts";

export const tasksRouter = Router();

const validateTaskId = validate("params", idParamsSchema, {
  code: "INVALID_ID",
  message: "Invalid task ID",
});

tasksRouter.get("/", validate("query", listTasksSchema), tasksController.findAll);

tasksRouter.get("/statistics", tasksController.getStatistics);

tasksRouter.get("/:id", validateTaskId, tasksController.findById);

tasksRouter.post("/", validate("body", createTaskSchema), tasksController.create);

tasksRouter.patch(
  "/:id",
  validate("body", updateTaskSchema),
  validateTaskId,
  tasksController.update,
);

tasksRouter.delete("/:id", validateTaskId, tasksController.remove);
