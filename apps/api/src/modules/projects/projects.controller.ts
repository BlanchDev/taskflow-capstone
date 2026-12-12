import type { AddProjectMemberInput, CreateProjectInput } from "@taskflow/shared";
import type { RequestHandler } from "express";

import type { ValidatedHandler } from "../../middlewares/validate.middleware.ts";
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

export const create: ValidatedHandler<{ body: CreateProjectInput }> = async (_req, res) => {
  const project = await projectsService.create(res.locals.validated.body);
  res.status(201).json({ success: true, data: project });
};

export const addMember: ValidatedHandler<{ body: AddProjectMemberInput }, { id: string }> = async (
  req,
  res,
) => {
  const member = await projectsService.addMember(req.params.id, res.locals.validated.body);
  res.status(201).json({ success: true, data: member });
};
