import type { Request, RequestHandler } from "express";
import type { ZodType } from "zod";

import { AppError } from "../utils/app-error.ts";

type ValidationSource = "body" | "params" | "query";

export type ValidatedHandler<T, P = Request["params"]> = RequestHandler<
  P,
  unknown,
  unknown,
  Request["query"],
  { validated: T }
>;

type ValidationOptions = {
  code?: string;
  message?: string;
};

export const validate = (
  source: ValidationSource,
  schema: ZodType,
  options?: ValidationOptions,
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => {
          return `${issue.path.join(".") || source}: ${issue.message}`;
        })
        .join("; ");

      next(new AppError(options?.message ?? message, 400, options?.code ?? "VALIDATION_ERROR"));

      return;
    }

    res.locals.validated = {
      ...res.locals.validated,
      [source]: result.data,
    };

    next();
  };
};
