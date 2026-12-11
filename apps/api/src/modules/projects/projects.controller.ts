import type { RequestHandler } from "express";

import { projectsService } from "./projects.service.ts";

export const findAll: RequestHandler = async (_req, res) => {
  const projects = await projectsService.findAll();

  res.status(200).json({
    success: true,
    data: projects,
  });
};

export const findById: RequestHandler<{ id: string }> = async (req, res) => {
  const project = await projectsService.findById(req.params.id);

  res.status(200).json({
    success: true,
    data: project,
  });
};

export const findMembers: RequestHandler<{ id: string }> = async (req, res) => {
  const members = await projectsService.findMembers(req.params.id);

  res.status(200).json({
    success: true,
    data: members,
  });
};
