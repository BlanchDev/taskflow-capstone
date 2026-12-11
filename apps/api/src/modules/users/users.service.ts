import { db, users } from "@taskflow/database";
import { asc, eq } from "drizzle-orm";

import { AppError } from "../../utils/app-error.ts";

export const usersService = {
  async findAll() {
    return db
      .select({
        id: users.id,
        name: users.name,
      })
      .from(users)
      .orderBy(asc(users.name), asc(users.id));
  },

  async findById(id: string) {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!user) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    return user;
  },
};
