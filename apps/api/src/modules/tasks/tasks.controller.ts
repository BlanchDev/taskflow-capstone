import type { RequestHandler } from "express";
import { z } from "zod";

import { AppError } from "../../utils/app-error.ts";
import { tasksService } from "./tasks.service.ts";
import type { CreateTaskInput, UpdateTaskInput } from "./tasks.validation.ts";
import { listTasksSchema } from "./tasks.validation.ts";

const validateTaskId = (id: string) => {
  if (!z.uuid().safeParse(id).success) {
    throw new AppError("Invalid task ID", 400, "INVALID_ID");
  }
};

export const findAll: RequestHandler = async (req, res) => {
  const result = listTasksSchema.safeParse(req.query);

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => {
        return `${issue.path.join(".") || "query"}: ${issue.message}`;
      })
      .join("; ");

    throw new AppError(message, 400, "VALIDATION_ERROR");
  }

  const { data, meta } = await tasksService.findAll(result.data);

  res.status(200).json({
    success: true,
    data,
    meta,
  });
};

export const findById: RequestHandler<{ id: string }> = async (req, res) => {
  const { id } = req.params;

  validateTaskId(id);

  const task = await tasksService.findById(id);

  res.status(200).json({
    success: true,
    data: task,
  });
};

export const create: RequestHandler<Record<string, never>, unknown, CreateTaskInput> = async (
  req,
  res,
) => {
  const task = await tasksService.create(req.body);

  res.status(201).json({
    success: true,
    data: task,
  });
};

export const update: RequestHandler<{ id: string }, unknown, UpdateTaskInput> = async (
  req,
  res,
) => {
  const { id } = req.params;

  validateTaskId(id);

  const task = await tasksService.update(id, req.body);

  res.status(200).json({
    success: true,
    data: task,
  });
};

export const remove: RequestHandler<{ id: string }> = async (req, res) => {
  const { id } = req.params;

  validateTaskId(id);

  await tasksService.remove(id);

  res.status(204).end();
};

export const getStatistics: RequestHandler = async (_req, res) => {
  const statistics = await tasksService.getStatistics();

  res.status(200).json({
    success: true,
    data: statistics,
  });
};
