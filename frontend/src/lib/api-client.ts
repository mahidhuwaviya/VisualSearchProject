import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
const baseURL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

/**
 * Centralized axios instance for the FastAPI backend.
 *
 * - Returns the raw AxiosResponse so callers can inspect response metadata.
 * - Surfaces typed ApiError for every non-2xx response, reading the
 *   FastAPI `{ detail: "…" }` body for human-readable messages so toasts
 *   always show something meaningful and never crash the UI.
 */
export const api: AxiosInstance = axios.create({
  baseURL,
  // Let the browser set the multipart boundary for FormData uploads.
  // Don't lock Content-Type globally.
  timeout: 60_000,
});

// ── Typed error class ─────────────────────────────────────────────────────────
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code:
      | "unauthorized"
      | "forbidden"
      | "not_found"
      | "bad_request"
      | "rate_limited"
      | "payload_too_large"
      | "unsupported_media"
      | "service_unavailable"
      | "unknown",
    public original?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Extract the human-readable `detail` field from a FastAPI error response body. */
function extractDetail(error: AxiosError): string {
  const body = error.response?.data as Record<string, unknown> | undefined;
  if (body && typeof body.detail === "string" && body.detail.trim()) {
    return body.detail;
  }
  return error.message || "An unexpected error occurred.";
}

// ── Response interceptor — normalize errors ───────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    const status = error.response?.status ?? 0;
    const detail = extractDetail(error);

    switch (status) {
      case 401:
        return Promise.reject(
          new ApiError("Unauthorized access.", 401, "unauthorized", error),
        );
      case 403:
        return Promise.reject(
          new ApiError(detail || "You don't have permission to do this.", 403, "forbidden", error),
        );
      case 404:
        return Promise.reject(
          new ApiError(detail || "Resource not found.", 404, "not_found", error),
        );
      case 413:
        return Promise.reject(
          new ApiError("File is too large. Maximum size is 10 MB.", 413, "payload_too_large", error),
        );
      case 415:
        return Promise.reject(
          new ApiError("Unsupported file type. Use JPEG, PNG, or WebP.", 415, "unsupported_media", error),
        );
      case 422:
        return Promise.reject(
          new ApiError(detail || "Invalid request data.", 422, "bad_request", error),
        );
      case 429:
        return Promise.reject(
          new ApiError("Too many requests — slow down and try again.", 429, "rate_limited", error),
        );
      case 503:
        return Promise.reject(
          new ApiError(
            detail || "Service temporarily unavailable. Try again in a minute.",
            503,
            "service_unavailable",
            error,
          ),
        );
      default:
        if (status >= 400 && status < 500) {
          return Promise.reject(new ApiError(detail, status, "bad_request", error));
        }
        return Promise.reject(
          new ApiError(
            detail || "Network error. Check your connection and try again.",
            status,
            "unknown",
            error,
          ),
        );
    }
  },
);

export { baseURL as apiBaseURL };
