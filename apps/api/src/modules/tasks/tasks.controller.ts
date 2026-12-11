import type { Request, RequestHandler } from "express";

import { tasksService } from "./tasks.service.ts";
import type { CreateTaskInput, ListTasksInput, UpdateTaskInput } from "./tasks.validation.ts";

type ValidatedHandler<T, P = Request["params"]> = RequestHandler<
  P,
  unknown,
  unknown,
  Request["query"],
  { validated: T }
>;

export const findAll: ValidatedHandler<{
  query: ListTasksInput;
}> = async (_req, res) => {
  const { query } = res.locals.validated;

  const { data, meta } = await tasksService.findAll(query);

  res.status(200).json({
    success: true,
    data,
    meta,
  });
};

export const findById: RequestHandler<{ id: string }> = async (req, res) => {
  const task = await tasksService.findById(req.params.id);

  res.status(200).json({
    success: true,
    data: task,
  });
};

export const create: ValidatedHandler<{
  body: CreateTaskInput;
}> = async (_req, res) => {
  const { body } = res.locals.validated;

  const task = await tasksService.create(body);

  res.status(201).json({
    success: true,
    data: task,
  });
};

export const update: ValidatedHandler<{ body: UpdateTaskInput }, { id: string }> = async (
  req,
  res,
) => {
  const { body } = res.locals.validated;

  const task = await tasksService.update(req.params.id, body);

  res.status(200).json({
    success: true,
    data: task,
  });
};

export const remove: RequestHandler<{ id: string }> = async (req, res) => {
  await tasksService.remove(req.params.id);

  res.status(204).end();
};

export const getStatistics: RequestHandler = async (_req, res) => {
  const statistics = await tasksService.getStatistics();

  res.status(200).json({
    success: true,
    data: statistics,
  });
};
