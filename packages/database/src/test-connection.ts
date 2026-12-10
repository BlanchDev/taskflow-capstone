import { sql } from "drizzle-orm";
import { db, pool } from "./client.ts";

try {
  const result = await db.execute(sql`
    SELECT
      current_database() AS database,
      current_user AS username,
      NOW() AS timestamp
  `);

  console.log("Database connection successful!");
  console.table(result.rows);
} catch (error) {
  console.error("Database connection failed:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
