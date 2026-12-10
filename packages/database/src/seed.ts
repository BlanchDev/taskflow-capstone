import { eq } from "drizzle-orm";

import { db, pool } from "./client.ts";
import { projectMembers, projects, tasks, users } from "./schema/index.ts";

const PROJECT_ID = "10000000-0000-4000-8000-000000000001";

async function seed() {
  await db.transaction(async (tx) => {
    // 1. Users
    await tx
      .insert(users)
      .values([
        { name: "Emir", email: "seed.owner@example.com" },
        { name: "Ahmet", email: "seed.member@example.com" },
        { name: "Büşra", email: "seed.admin@example.com" },
      ])
      .onConflictDoNothing({ target: users.email });

    const owner = await tx.query.users.findFirst({
      where: eq(users.email, "seed.owner@example.com"),
    });

    const member = await tx.query.users.findFirst({
      where: eq(users.email, "seed.member@example.com"),
    });

    const admin = await tx.query.users.findFirst({
      where: eq(users.email, "seed.admin@example.com"),
    });

    if (!owner || !member || !admin) {
      throw new Error("Seed users could not be found");
    }

    // 2. Projects
    await tx
      .insert(projects)
      .values({
        id: PROJECT_ID,
        name: "TaskFlow Demo",
        description: "Task and project management platform",
        ownerId: owner.id,
      })
      .onConflictDoNothing({ target: projects.id });

    // 3. Project Members
    await tx
      .insert(projectMembers)
      .values([
        {
          projectId: PROJECT_ID,
          userId: owner.id,
          role: "owner",
        },
        {
          projectId: PROJECT_ID,
          userId: member.id,
          role: "member",
        },
        {
          projectId: PROJECT_ID,
          userId: admin.id,
          role: "admin",
        },
      ])
      .onConflictDoNothing({
        target: [projectMembers.projectId, projectMembers.userId],
      });

    // 4. Tasks
    await tx
      .insert(tasks)
      .values([
        {
          id: "20000000-0000-4000-8000-000000000001",
          projectId: PROJECT_ID,
          createdById: owner.id,
          assigneeId: member.id,
          title: "Develop REST API",
          description: "Implement task CRUD endpoints",
          status: "pending",
          priority: "high",
        },
        {
          id: "20000000-0000-4000-8000-000000000002",
          projectId: PROJECT_ID,
          createdById: owner.id,
          assigneeId: admin.id,
          title: "Design dashboard",
          status: "in_progress",
          priority: "medium",
        },
        {
          id: "20000000-0000-4000-8000-000000000003",
          projectId: PROJECT_ID,
          createdById: owner.id,
          assigneeId: owner.id,
          title: "Configure database",
          status: "completed",
          priority: "low",
        },
      ])
      .onConflictDoNothing({ target: tasks.id });
  });
}

try {
  console.log("Seeding database...");

  await seed();

  console.log("Database seeded successfully!");
} catch (error) {
  console.error("Database seeding failed:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
