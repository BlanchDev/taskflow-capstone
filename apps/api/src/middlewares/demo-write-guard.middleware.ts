import type { NextFunction, Request, Response } from "express";

import { AppError } from "../utils/app-error.ts";

const ALLOWED_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function demoWriteGuard(req: Request, _res: Response, next: NextFunction): void {
  const isDemoMode = process.env.PUBLIC_DEMO_MODE === "true";

  if (isDemoMode && !ALLOWED_METHODS.has(req.method)) {
    next(
      new AppError(
        "Production demo ortamında yazma işlemleri sunumu korumak için devre dışı bırakılmıştır.",
        403,
        "DEMO_MODE_WRITE_BLOCKED",
      ),
    );
    return;
  }

  next();
}
