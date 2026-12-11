import express from "express";

import { errorMiddleware } from "./middlewares/error.middleware.ts";
import { loggerMiddleware } from "./middlewares/logger.middleware.ts";
import { tasksRouter } from "./modules/tasks/tasks.routes.ts";
import { healthRouter } from "./routes/health.routes.ts";
import { AppError } from "./utils/app-error.ts";

export const app = express();

app.disable("x-powered-by");

app.use(loggerMiddleware);
app.use(express.json());

app.get("/", (_req, res) => {
  res.status(200).json({
    name: "TaskFlow API",
    version: "0.1.0",
    status: "running",
  });
});

app.use("/health", healthRouter);

// API Routes
app.use("/api/v1/tasks", tasksRouter);

// Not found handler
app.use((_req, _res, next) => {
  next(new AppError("Endpoint not found", 404, "NOT_FOUND"));
});

// Global error handler
app.use(errorMiddleware);
