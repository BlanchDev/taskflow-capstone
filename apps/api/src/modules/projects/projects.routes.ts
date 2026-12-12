import { Router } from "express";
import { z } from "zod";

import { validate } from "../../middlewares/validate.middleware.ts";
import { idParamsSchema } from "../../schemas/common.schema.ts";
import * as projectsController from "./projects.controller.ts";

export const projectsRouter = Router();

const validateProjectId = validate("params", idParamsSchema, {
  code: "INVALID_ID",
  message: "Invalid project ID",
});

projectsRouter.get("/", projectsController.findAll);

projectsRouter.post(
  "/",
  validate(
    "body",
    z.strictObject({
      name: z.string().trim().min(1).max(150),
      description: z.string().trim().max(5000).nullish(),
      ownerId: z.uuid(),
    }),
  ),
  projectsController.create,
);

projectsRouter.get("/:id/members", validateProjectId, projectsController.findMembers);

projectsRouter.post(
  "/:id/members",
  validateProjectId,
  validate("body", z.strictObject({ userId: z.uuid(), role: z.enum(["admin", "member"]) })),
  projectsController.addMember,
);

projectsRouter.get("/:id", validateProjectId, projectsController.findById);
