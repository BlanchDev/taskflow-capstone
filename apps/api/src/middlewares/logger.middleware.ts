import type { RequestHandler } from "express";

export const loggerMiddleware: RequestHandler = (req, res, next) => {
  const startedAt = performance.now();
  const timestamp = new Date().toISOString();

  console.log(`[${timestamp}] --> ${req.method} ${req.path}`);

  res.on("finish", () => {
    const duration = (performance.now() - startedAt).toFixed(2);

    console.log(`[${timestamp}] <-- ${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });

  next();
};
