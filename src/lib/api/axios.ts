import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { components } from "./schema";

export type ApiSchemas = components["schemas"];

export const api = axios.create({
  baseURL: "/api/proxy",
  withCredentials: true,
});

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

let refreshPromise: Promise<void> | null = null;

function refreshPortalSession(): Promise<void> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post("/api/portal/auth/refresh", undefined, { withCredentials: true })
      .then(() => undefined)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<HumaErrorBody>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.startsWith("/public/")
    ) {
      originalRequest._retry = true;

      try {
        await refreshPortalSession();
        return api(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

interface HumaErrorDetail {
  location?: string;
  message?: string;
}

interface HumaErrorBody {
  title?: string;
  detail?: string;
  errors?: HumaErrorDetail[];
}

export function extractApiError(err: unknown, fallback = "Terjadi kesalahan"): string {
  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<HumaErrorBody>;
    const data = axiosErr.response?.data;

    if (data?.errors && data.errors.length > 0) {
      const first = data.errors[0];
      if (first?.message) {
        return first.location
          ? `${first.location}: ${first.message}`
          : first.message;
      }
    }
    if (data?.detail) return data.detail;
    if (data?.title) return data.title;
  }

  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}