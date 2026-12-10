//node --env-file=.env --import tsx packages/database/src/test-relations.ts

import { db, pool } from "./client.ts";

try {
  const result = await db.query.projects.findMany({
    with: {
      owner: true,

      members: {
        with: {
          user: true,
        },
      },

      tasks: {
        with: {
          assignee: true,
          createdBy: true,
        },
      },
    },
  });

  console.dir(result, {
    depth: null,
    colors: true,
  });
} catch (error) {
  console.error("Relational query failed:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
