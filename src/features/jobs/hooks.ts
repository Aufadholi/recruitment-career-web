"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/axios";
import type {
  PortalApplicationDetail,
  PublicEmploymentTypesResponse,
  PublicJobDetail,
  PublicJobListResponse,
  PublicJobsQuery,
} from "@/lib/api/types";

export const jobKeys = {
  list: (params: PublicJobsQuery) => ["public", "jobs", params] as const,
  detail: (slug: string) => ["public", "jobs", slug] as const,
  employmentTypes: ["public", "employment-types"] as const,
};

export function usePublicJobs(params: PublicJobsQuery) {
  return useQuery({
    queryKey: jobKeys.list(params),
    queryFn: async () => {
      const cleaned = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== "" && v !== undefined)
      );
      const res = await api.get<PublicJobListResponse>("/public/jobs", {
        params: cleaned,
      });
      return res.data;
    },
  });
}

export function usePublicJobDetail(slug: string) {
  return useQuery({
    queryKey: jobKeys.detail(slug),
    enabled: Boolean(slug),
    queryFn: async () => {
      const res = await api.get<PublicJobDetail>(`/public/jobs/${slug}`);
      return res.data;
    },
  });
}

export function usePublicEmploymentTypes() {
  return useQuery({
    queryKey: jobKeys.employmentTypes,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const res = await api.get<PublicEmploymentTypesResponse>(
        "/public/employment-types"
      );
      return res.data.data ?? [];
    },
  });
}

export function useSubmitApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (jobPostingId: string) => {
      const res = await api.post<PortalApplicationDetail>(
        "/portal/applications",
        { job_posting_id: jobPostingId }
      );
      return res.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["portal", "applications"],
      });
    },
  });
}