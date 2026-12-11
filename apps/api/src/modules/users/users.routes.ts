import { Router } from "express";

import { validate } from "../../middlewares/validate.middleware.ts";
import { idParamsSchema } from "../../schemas/common.schema.ts";
import * as usersController from "./users.controller.ts";

export const usersRouter = Router();

usersRouter.get("/", usersController.findAll);

usersRouter.get(
  "/:id",
  validate("params", idParamsSchema, {
    code: "INVALID_ID",
    message: "Invalid user ID",
  }),
  usersController.findById,
);
