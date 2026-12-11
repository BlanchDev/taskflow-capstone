import type { ApiErrorResponse } from "@taskflow/shared";

import { ApiError } from "./api-error.ts";

const rawApiBaseUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:3000/api/v1";

let apiBaseUrlEnd = rawApiBaseUrl.length;

while (apiBaseUrlEnd > 0 && rawApiBaseUrl[apiBaseUrlEnd - 1] === "/") {
  apiBaseUrlEnd--;
}

const API_BASE_URL = rawApiBaseUrl.slice(0, apiBaseUrlEnd);

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const result = (await response.json().catch(() => null)) as ApiErrorResponse | null;

    throw new ApiError(
      result?.error?.message || response.statusText || "Request failed",
      response.status,
      result?.error?.code || "API_ERROR",
    );
  }

  return (await response.json()) as T;
}
