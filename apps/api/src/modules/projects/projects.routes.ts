import { Router } from "express";

import { validate } from "../../middlewares/validate.middleware.ts";
import { idParamsSchema } from "../../schemas/common.schema.ts";
import * as projectsController from "./projects.controller.ts";

export const projectsRouter = Router();

const validateProjectId = validate("params", idParamsSchema, {
  code: "INVALID_ID",
  message: "Invalid project ID",
});

projectsRouter.get("/", projectsController.findAll);

projectsRouter.get("/:id/members", validateProjectId, projectsController.findMembers);

projectsRouter.get("/:id", validateProjectId, projectsController.findById);
