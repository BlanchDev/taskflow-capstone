import { Router } from "express";
import { z } from "zod";

import { validate } from "../../middlewares/validate.middleware.ts";
import { idParamsSchema } from "../../schemas/common.schema.ts";
import * as usersController from "./users.controller.ts";

export const usersRouter = Router();

usersRouter.get("/", usersController.findAll);

usersRouter.post(
  "/",
  validate(
    "body",
    z.strictObject({
      name: z.string().trim().min(1).max(100),
      email: z.string().trim().max(255).toLowerCase().pipe(z.email()),
    }),
  ),
  usersController.create,
);

usersRouter.get(
  "/:id",
  validate("params", idParamsSchema, {
    code: "INVALID_ID",
    message: "Invalid user ID",
  }),
  usersController.findById,
);
