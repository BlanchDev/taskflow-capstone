import type { RequestHandler } from "express";

export const loggerMiddleware: RequestHandler = (req, res, next) => {
  const startedAt = performance.now();
  const timestamp = new Date().toISOString();
  const method = req.method;
  const path = req.path;

  console.log(`[${timestamp}] --> ${method} ${path}`);

  res.on("finish", () => {
    const duration = (performance.now() - startedAt).toFixed(2);

    console.log(`[${timestamp}] <-- ${method} ${path} ${res.statusCode} ${duration}ms`);
  });

  next();
};
