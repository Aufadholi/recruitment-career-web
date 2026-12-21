import axios, { AxiosError } from "axios";
import type { components } from "./schema";

export type ApiSchemas = components["schemas"];

export const api = axios.create({
  baseURL: "/api/proxy",
  withCredentials: true,
});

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