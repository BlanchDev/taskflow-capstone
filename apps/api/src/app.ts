import express from "express";

import { corsMiddleware } from "./middlewares/cors.middleware.ts";
import { demoWriteGuard } from "./middlewares/demo-write-guard.middleware.ts";
import { errorMiddleware } from "./middlewares/error.middleware.ts";
import { loggerMiddleware } from "./middlewares/logger.middleware.ts";
import { projectsRouter } from "./modules/projects/projects.routes.ts";
import { tasksRouter } from "./modules/tasks/tasks.routes.ts";
import { usersRouter } from "./modules/users/users.routes.ts";
import { healthRouter } from "./routes/health.routes.ts";
import { AppError } from "./utils/app-error.ts";

export const app = express();

app.disable("x-powered-by");

app.use(loggerMiddleware);
app.use(corsMiddleware);

// Public demo protection
app.use("/api/v1", demoWriteGuard);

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
app.use("/api/v1/users", usersRouter);
app.use("/api/v1/projects", projectsRouter);

// Not found handler
app.use((_req, _res, next) => {
  next(new AppError("Endpoint not found", 404, "NOT_FOUND"));
});

// Global error handler
app.use(errorMiddleware);
