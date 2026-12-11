import { db } from "@taskflow/database";

import { AppError } from "../../utils/app-error.ts";

export const projectsService = {
  async findAll() {
    return db.query.projects.findMany({
      columns: {
        id: true,
        name: true,
        description: true,
        ownerId: true,
      },
      orderBy: (projects, { asc }) => [asc(projects.name), asc(projects.id)],
    });
  },

  async findById(id: string) {
    const project = await db.query.projects.findFirst({
      where: (projects, { eq }) => eq(projects.id, id),
      with: {
        owner: {
          columns: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!project) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }

    return project;
  },

  async findMembers(id: string) {
    const project = await db.query.projects.findFirst({
      where: (projects, { eq }) => eq(projects.id, id),
      columns: {
        id: true,
      },
      with: {
        members: {
          columns: {
            role: true,
            joinedAt: true,
          },
          with: {
            user: {
              columns: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: (members, { asc }) => [asc(members.joinedAt), asc(members.userId)],
        },
      },
    });

    if (!project) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }

    return project.members;
  },
};
