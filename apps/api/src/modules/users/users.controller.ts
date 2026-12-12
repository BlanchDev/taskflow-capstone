import type { CreateUserInput } from "@taskflow/shared";
import type { RequestHandler } from "express";

import type { ValidatedHandler } from "../../middlewares/validate.middleware.ts";
import { usersService } from "./users.service.ts";

export const findAll: RequestHandler = async (_req, res) => {
  const users = await usersService.findAll();

  res.status(200).json({
    success: true,
    data: users,
  });
};

export const findById: RequestHandler<{ id: string }> = async (req, res) => {
  const user = await usersService.findById(req.params.id);

  res.status(200).json({
    success: true,
    data: user,
  });
};

export const create: ValidatedHandler<{ body: CreateUserInput }> = async (_req, res) => {
  const user = await usersService.create(res.locals.validated.body);
  res.status(201).json({ success: true, data: user });
};
