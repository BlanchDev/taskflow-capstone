import type { ApiErrorResponse } from "@taskflow/shared";
import { toast } from "sonner";

import { ApiError, apiErrorMessage } from "./api-error.ts";

const rawBaseUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:3000/api/v1";

let BASE_URL = rawBaseUrl;

while (BASE_URL.endsWith("/")) {
  BASE_URL = BASE_URL.slice(0, -1);
}

async function executeRequest(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorResponse | null;

    const error = new ApiError(
      body?.error?.message || `Request failed with status ${response.status}`,
      response.status,
      body?.error?.code || "API_ERROR",
    );

    if (error.code === "DEMO_MODE_WRITE_BLOCKED") {
      toast.warning("Demo modu aktif", {
        id: "demo-write-blocked",
        description: apiErrorMessage(error, error.message),
        duration: 6000,
      });
    }

    throw error;
  }

  return response;
}

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await executeRequest(endpoint, options);

  return (await response.json()) as T;
}

export async function apiRequestVoid(endpoint: string, options: RequestInit = {}): Promise<void> {
  const response = await executeRequest(endpoint, options);

  if (response.status !== 204) {
    throw new ApiError("Expected an empty response", response.status, "UNEXPECTED_RESPONSE");
  }
}
