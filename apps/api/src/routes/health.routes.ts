import { pool } from "@taskflow/database";
import { Router } from "express";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      status: "healthy",
      services: {
        api: "up",
        database: "up",
      },
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      status: "unhealthy",
      services: {
        api: "up",
        database: "down",
      },
      timestamp: new Date().toISOString(),
    });
  }
});
