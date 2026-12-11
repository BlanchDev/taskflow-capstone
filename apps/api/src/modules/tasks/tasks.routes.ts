import { Router } from "express";

import * as tasksController from "./tasks.controller.ts";
import { validateCreateTask, validateUpdateTask } from "./tasks.validation.ts";

export const tasksRouter = Router();

tasksRouter.get("/", tasksController.findAll);
tasksRouter.get("/statistics", tasksController.getStatistics);
tasksRouter.get("/:id", tasksController.findById);

tasksRouter.post("/", validateCreateTask, tasksController.create);

tasksRouter.patch("/:id", validateUpdateTask, tasksController.update);

tasksRouter.delete("/:id", tasksController.remove);
