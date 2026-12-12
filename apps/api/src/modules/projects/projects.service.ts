import { db, projectMembers, projects, users } from "@taskflow/database";
import type { AddProjectMemberInput, CreateProjectInput } from "@taskflow/shared";
import { eq } from "drizzle-orm";

import { AppError } from "../../utils/app-error.ts";

export const projectsService = {
  async create(input: CreateProjectInput) {
    return db.transaction(async (tx) => {
      const [owner] = await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, input.ownerId));
      if (!owner) throw new AppError("User not found", 404, "USER_NOT_FOUND");

      const [project] = await tx
        .insert(projects)
        .values({
          name: input.name,
          description: input.description || null,
          ownerId: owner.id,
        })
        .returning({
          id: projects.id,
          name: projects.name,
          description: projects.description,
          ownerId: projects.ownerId,
        });
      if (!project) throw new AppError("Project creation failed", 500, "PROJECT_CREATE_FAILED");

      await tx
        .insert(projectMembers)
        .values({ projectId: project.id, userId: owner.id, role: "owner" });
      return project;
    });
  },

  async addMember(projectId: string, input: AddProjectMemberInput) {
    return db.transaction(async (tx) => {
      const [project] = await tx
        .select({ id: projects.id, ownerId: projects.ownerId })
        .from(projects)
        .where(eq(projects.id, projectId));
      if (!project) throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");

      const [user] = await tx
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(eq(users.id, input.userId));
      if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");

      const [member] = await tx
        .insert(projectMembers)
        .values({
          projectId: project.id,
          userId: user.id,
          role: project.ownerId === user.id ? "owner" : input.role,
        })
        .onConflictDoNothing()
        .returning({ role: projectMembers.role, joinedAt: projectMembers.joinedAt });
      if (!member) throw new AppError("User is already a project member", 409, "MEMBER_EXISTS");

      return { ...member, user };
    });
  },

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
